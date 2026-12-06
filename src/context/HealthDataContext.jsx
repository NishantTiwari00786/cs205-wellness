import { createContext, useContext, useState, useEffect, useRef, useMemo } from 'react'
import { loadData, saveData, parseData } from '../utils/storage'
import { createFile, openFile, writeFile, readFile } from '../utils/fileOperations'
import { generateSampleData } from '../utils/sampleData'
import { formatDate } from '../utils/helpers'

const HealthDataContext = createContext()

export function HealthDataProvider({ children }) {
  const [initialData] = useState(loadData)
  const [entries, setEntries] = useState(initialData.entries)
  const [medications, setMedications] = useState(initialData.medications)
  const [fileHandle, setFileHandle] = useState(null)
  const [fileStatus, setFileStatus] = useState('none') // 'none', 'saving', 'saved', 'error'
  const fileHandleRef = useRef(null)

  // Auto-save to localStorage and file when data changes
  useEffect(() => {
    saveData(entries, medications)
    saveToFile()
  }, [entries, medications])

  async function saveToFile() {
    const handle = fileHandleRef.current
    if (!handle) return

    setFileStatus('saving')
    const success = await writeFile(handle, {
      version: 2,
      entries,
      medications,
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

  const replaceAllData = (data) => {
    setEntries(data.entries)
    setMedications(data.medications)
  }

  async function loadFromFile() {
    const handle = await openFile()
    if (handle) {
      fileHandleRef.current = handle
      setFileHandle(handle)

      const result = parseData(await readFile(handle))
      if (result) {
        replaceAllData(result)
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

  // For trackers that hold one total per day: replaces today's entry if there is one.
  const setDailyValue = (type, value) => {
    const today = formatDate(new Date())
    setEntries((prev) => [
      ...prev.filter((entry) => entry.type !== type || formatDate(entry.timestamp) !== today),
      { id: Date.now(), type, value, timestamp: new Date().toISOString() },
    ])
  }

  const addMedication = (name, dose) => {
    setMedications((prev) => [...prev, { id: Date.now(), name, dose, addedAt: new Date().toISOString() }])
  }

  const removeMedication = (id) => {
    setMedications((prev) => prev.filter((med) => med.id !== id))
    setEntries((prev) => prev.filter((entry) => entry.medicationId !== id))
  }

  const clearAllData = () => {
    replaceAllData({ entries: [], medications: [] })
  }

  const loadSampleData = () => {
    replaceAllData(generateSampleData())
  }

  const exportData = () => {
    return JSON.stringify(
      { version: 2, entries, medications, exportedAt: new Date().toISOString() },
      null,
      2
    )
  }

  const importData = (jsonString) => {
    try {
      const result = parseData(JSON.parse(jsonString))
      if (result) replaceAllData(result)
      return result
    } catch {
      return null
    }
  }

  return (
    <HealthDataContext.Provider
      value={{
        entries,
        medications,
        addEntry,
        deleteEntry,
        setDailyValue,
        addMedication,
        removeMedication,
        clearAllData,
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
