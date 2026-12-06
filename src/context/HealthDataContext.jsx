import { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react'
import { loadEntries, saveEntries, parseData } from '../utils/storage'
import { createFile, openFile, writeFile, readFile } from '../utils/fileOperations'
import { generateSampleData } from '../utils/sampleData'

const HealthDataContext = createContext()

export function HealthDataProvider({ children }) {
  const [entries, setEntries] = useState(loadEntries)
  const [fileHandle, setFileHandle] = useState(null)
  const [fileStatus, setFileStatus] = useState('none') // 'none', 'saving', 'saved', 'error'
  const fileHandleRef = useRef(null)

  // Auto-save to localStorage and file when data changes
  useEffect(() => {
    saveEntries(entries)
    saveToFile()
  }, [entries])

  async function saveToFile() {
    const handle = fileHandleRef.current
    if (!handle) return

    setFileStatus('saving')
    const success = await writeFile(handle, {
      version: 2,
      entries,
      lastSaved: new Date().toISOString()
    })

    if (success) {
      setFileStatus('saved')
      setTimeout(() => setFileStatus('none'), 2000)
    } else {
      setFileStatus('error')
      setTimeout(() => setFileStatus('none'), 3000)
    }
  }

  async function setupFileHandle() {
    const handle = await createFile()
    if (handle) {
      fileHandleRef.current = handle
      setFileHandle(handle)
      await saveToFile()
      return true
    }
    return false
  }

  async function loadFromFile() {
    const handle = await openFile()
    if (handle) {
      fileHandleRef.current = handle
      setFileHandle(handle)

      const result = parseData(await readFile(handle))
      if (result) {
        setEntries(result.entries)
        return true
      }
    }
    return false
  }

  // Functional updates read the latest state, so rapid successive calls never lose entries.
  const addEntry = (entry) => {
    setEntries((prev) => [...prev, entry])
  }

  const deleteEntry = (id) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const clearEntries = () => {
    setEntries([])
  }
  
  const loadSampleData = () => {
    setEntries(generateSampleData())
  }

  const exportData = () => {
    return JSON.stringify({ version: 2, entries, exportedAt: new Date().toISOString() }, null, 2)
  }

  const importData = (jsonString) => {
    try {
      const result = parseData(JSON.parse(jsonString))
      if (result) setEntries(result.entries)
      return result
    } catch {
      return null
    }
  }

  return (
    <HealthDataContext.Provider
      value={{
        entries,
        addEntry,
        deleteEntry,
        clearEntries,
        loadSampleData,
        exportData,
        importData,
        setupFileHandle,
        loadFromFile,
        fileHandle,
        fileStatus,
      }}
    >
      {children}
    </HealthDataContext.Provider>
  )
}

export function useHealthData() {
  const context = useContext(HealthDataContext)
  if (!context) {
    throw new Error('useHealthData must be used within HealthDataProvider')
  }
  return context
}

export function useEntries(type) {
  const { entries } = useHealthData()
  return useMemo(() => entries.filter((entry) => entry.type === type), [entries, type])
}