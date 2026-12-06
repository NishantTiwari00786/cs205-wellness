import { useMemo } from 'react'
import { useHealthData } from '../context/HealthDataContext'
import { TRACKERS } from '../config/trackers'
import { formatDate, formatTime } from '../utils/helpers'

function HistoryView() {
  const { entries, medications, deleteEntry } = useHealthData()

  // Newest first; object keys keep insertion order, so the date groups stay newest first too.
  const groupedByDate = useMemo(() => {
    const grouped = {}
    for (const entry of [...entries].sort((a, b) => b.timestamp.localeCompare(a.timestamp))) {
      (grouped[formatDate(entry.timestamp)] ??= []).push(entry)
    }
    return grouped
  }, [entries])

  const medicationNames = Object.fromEntries(
    medications.map((med) => [med.id, med.dose ? `${med.name} (${med.dose})` : med.name])
  )

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-6">History</h2>

      {entries.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-8">
          No history yet. Log something on the Today tab to see it here.
        </p>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([date, dayEntries]) => (
            <div key={date} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
              <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-3">{date}</h3>
              <div className="space-y-2">
                {dayEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-gray-800 dark:text-gray-100">
                        {entry.type === 'medication'
                          ? `Took ${medicationNames[entry.medicationId]}`
                          : `${TRACKERS[entry.type].label}: ${entry.value.toLocaleString()} ${
                              entry.value === 1 ? TRACKERS[entry.type].unitOne ?? '' : TRACKERS[entry.type].unit
                            }`.trim()}
                      </span>
                      <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">• {formatTime(entry.timestamp)}</span>
                      {entry.note && <p className="text-sm text-gray-600 dark:text-gray-300 italic mt-1">{entry.note}</p>}
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this entry?')) {
                          deleteEntry(entry.id)
                        }
                      }}
                      className="text-red-500 hover:text-red-700 font-medium text-sm ml-4 px-2 py-1 rounded-sm hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                      title="Delete this entry"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default HistoryView
