import { useState, useRef, useEffect } from 'react'
import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { useHealthData } from '../context/HealthDataContext'

// Only Chromium desktop browsers can keep a file open and write to it. Safari, Firefox and the phone apps can't.
const CAN_AUTO_SAVE = 'showSaveFilePicker' in window

function FileManager() {
  const { exportData, importData, clearAllData, loadSampleData, setupFileHandle, loadFromFile, fileHandle, fileStatus } = useHealthData()
  const [importText, setImportText] = useState('')
  const [importError, setImportError] = useState('')
  const [importSuccess, setImportSuccess] = useState('')
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (fileStatus === 'saved') {
      setTimeout(() => setImportSuccess(''), 2000)
    }
  }, [fileStatus])

  const handleExport = async () => {
    const data = exportData()
    const fileName = `health-tracking-data-${new Date().toISOString().split('T')[0]}.json`

    // The phone apps have no download manager, so save the file and open the share sheet instead
    // (Save to Files, AirDrop, email). Closing the sheet without picking anything isn't an error.
    if (Capacitor.isNativePlatform()) {
      try {
        const { uri } = await Filesystem.writeFile({ path: fileName, data, directory: Directory.Cache, encoding: Encoding.UTF8 })
        await Share.share({ title: 'Wellness Tracker data', files: [uri] })
      } catch (error) {
        if (error.message !== 'Share canceled') setImportError('Could not export your data. Please try again.')
      }
      return
    }

    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const content = event.target.result
        setImportText(content)
        handleImport(content)
      }
      reader.readAsText(file)
    }
    e.target.value = ''
  }

  const handleImport = (jsonString = importText) => {
    setImportError('')
    setImportSuccess('')

    if (!jsonString.trim()) {
      setImportError('Please provide JSON data')
      return
    }

    const result = importData(jsonString)
    if (!result) {
      setImportError('Invalid data format. Please check your JSON structure.')
    } else if (result.entries.length === 0 && result.skipped > 0) {
      setImportError(`No valid entries found (${result.skipped} rejected).`)
    } else {
      const skipped = result.skipped ? ` (${result.skipped} invalid entries skipped)` : ''
      const count = result.entries.length
      setImportSuccess(`Imported ${count} ${count === 1 ? 'entry' : 'entries'}${skipped}.`)
      setImportText('')
      setTimeout(() => setImportSuccess(''), 4000)
    }
  }

  const handleLoadSample = () => {
    if (window.confirm('Replace all your data with 90 days of sample data?')) {
      loadSampleData()
      setImportSuccess('Loaded 90 days of sample data for every tracker.')
      setTimeout(() => setImportSuccess(''), 3000)
    }
  }

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      clearAllData()
      setImportText('')
      setImportSuccess('All data cleared.')
      setTimeout(() => setImportSuccess(''), 3000)
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
        Data Management
      </h2>

      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Auto-Save Status</h3>
          {CAN_AUTO_SAVE ? (
            <>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                Data is automatically saved to a file whenever you make changes.
              </p>
              {fileHandle ? (
                <div className="mb-3 p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    <strong>Auto-save enabled:</strong> {fileHandle.name || 'File selected'}
                  </p>
                  {fileStatus === 'saving' && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">Saving...</p>
                  )}
                  {fileStatus === 'saved' && (
                    <p className="text-xs text-green-600 dark:text-green-400 mt-1">Saved successfully!</p>
                  )}
                  {fileStatus === 'error' && (
                    <p className="text-xs text-red-600 dark:text-red-400 mt-1">Error saving to file</p>
                  )}
                </div>
              ) : (
                <div className="mb-3 p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    Your data is saved to browser storage. Click "Set Up File Now" to also keep a copy in a file on your computer.
                  </p>
                </div>
              )}
              <div className="flex gap-2">
                <button
                  onClick={async () => {
                    if (await setupFileHandle()) {
                      setImportSuccess('File set up. Changes now save to it automatically.')
                      setTimeout(() => setImportSuccess(''), 3000)
                    }
                  }}
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  {fileHandle ? 'Change File Location' : 'Set Up File Now'}
                </button>
                <button
                  onClick={async () => {
                    if (await loadFromFile()) {
                      setImportSuccess('Data loaded from file.')
                      setTimeout(() => setImportSuccess(''), 3000)
                    }
                  }}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  Load from File
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Your data is saved on this device. Automatic file backup needs Chrome or Edge on a computer, so use
              Manual Export below to keep a copy.
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Try It with Sample Data</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            Fill the app with 90 days of generated data for every tracker, ending today. This replaces your current data.
          </p>
          <button
            onClick={handleLoadSample}
            className="w-full bg-amber-500 text-white py-2 px-4 rounded-lg hover:bg-amber-600 transition-colors font-medium"
          >
            Load Sample Data
          </button>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Manual Export</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            Save your data as a JSON file you can back up, move to another device or edit directly
          </p>
          <button
            onClick={handleExport}
            className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Export to JSON File
          </button>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Import Data</h3>
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            Load data from a JSON file or paste JSON directly
          </p>
          
          <div className="mb-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors font-medium mb-2"
            >
              Select JSON File
            </button>
          </div>

          <div className="mb-3">
            <label htmlFor="importText" className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
              Or paste JSON data here:
            </label>
            <textarea
              id="importText"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder='{"version": 2, "entries": [...] }'
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-mono text-sm"
              rows="8"
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => handleImport()}
              className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              Import Data
            </button>
            <button
              onClick={handleClear}
              className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors font-medium"
            >
              Clear All Data
            </button>
          </div>

          {importError && (
            <div className="mt-2 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-600 dark:text-red-400">{importError}</p>
            </div>
          )}

          {importSuccess && (
            <div className="mt-2 p-3 bg-green-50 dark:bg-green-950/40 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-400">{importSuccess}</p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
          <h3 className="text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Data Format</h3>
          <p className="text-xs text-gray-600 dark:text-gray-300 mb-2">
            Your JSON file should follow this structure:
          </p>
          <pre className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-sm text-xs overflow-x-auto">
{`{
  "version": 2,
  "entries": [
    { "id": 1, "type": "mood", "value": 4, "timestamp": "2026-01-15T12:00:00.000Z", "note": "optional" },
    { "id": 2, "type": "sleep", "value": 7.5, "timestamp": "2026-01-15T07:30:00.000Z" },
    { "id": 3, "type": "medication", "value": 1, "medicationId": 10, "timestamp": "2026-01-15T08:00:00.000Z" }
  ],
  "medications": [
    { "id": 10, "name": "Vitamin D", "dose": "1000 IU", "addedAt": "2026-01-01T00:00:00.000Z" }
  ]
}`}
          </pre>
        </div>
      </div>
    </div>
  )
}

export default FileManager
