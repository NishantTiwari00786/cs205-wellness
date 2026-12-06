import { useMemo } from 'react'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { formatDate, formatTime } from '../utils/helpers'

function HistoryView() {
  const { deleteEntry } = useHealthData()
  const moodEntries = useEntries('mood')

  // Newest first; object keys keep insertion order, so the date groups stay newest first too.
  const groupedByDate = useMemo(() => {
    const grouped = {}
    for (const entry of [...moodEntries].sort((a, b) => b.timestamp.localeCompare(a.timestamp))) {
      (grouped[formatDate(entry.timestamp)] ??= []).push(entry)
    }
    return grouped
  }, [moodEntries])

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-6">Mood History</h2>

      {moodEntries.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          No history yet. Start logging your mood to see it here.
        </p>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByDate).map(([date, entries]) => (
            <div key={date} className="border-b border-gray-200 pb-4 last:border-b-0">
              <h3 className="text-lg font-semibold text-gray-700 mb-3">{date}</h3>
              <div className="space-y-2">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <span className="font-medium text-gray-800">Mood: {entry.value}</span>
                      <span className="text-gray-500 text-sm ml-2">• {formatTime(entry.timestamp)}</span>
                      {entry.note && <p className="text-sm text-gray-600 italic mt-1">{entry.note}</p>}
                    </div>
                    <button
                      onClick={() => {
                        if (window.confirm('Delete this mood entry?')) {
                          deleteEntry(entry.id)
                        }
                      }}
                      className="text-red-500 hover:text-red-700 font-medium text-sm ml-4 px-2 py-1 rounded-sm hover:bg-red-50 transition-colors"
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