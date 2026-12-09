import { useState } from 'react'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { formatDate, formatTime } from '../utils/helpers'

const MOOD_LABELS = {
  1: 'Very Low',
  2: 'Low',
  3: 'Neutral',
  4: 'Good',
  5: 'Excellent',
}

function MoodTracker() {
  const { addEntry, deleteEntry } = useHealthData()
  const moodEntries = useEntries('mood')
  const [selectedMood, setSelectedMood] = useState(null)
  const [note, setNote] = useState('')

  const handleSubmit = () => {
    if (!selectedMood) return

    addEntry({
      id: Date.now(),
      type: 'mood',
      value: selectedMood,
      timestamp: new Date().toISOString(),
      note: note.trim(),
    })
    setSelectedMood(null)
    setNote('')
  }

  const newestFirst = [...moodEntries].sort((a, b) => b.timestamp.localeCompare(a.timestamp))
  const latestEntry = newestFirst[0]

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-4">
        Mood Tracker
      </h2>
      <p className="text-gray-600 dark:text-gray-300 mb-4">
        Select how you&apos;re feeling and then submit. Date and time are recorded automatically.
      </p>

      <div className="flex justify-between mb-6 space-x-2">
        {[1, 2, 3, 4, 5].map((mood) => (
          <button
            key={mood}
            onClick={() => setSelectedMood(mood)}
            className={`flex-1 py-3 rounded-lg font-semibold border transition-colors ${
              selectedMood === mood
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-gray-50 dark:bg-gray-700/50 text-gray-800 dark:text-gray-100 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600'
            }`}
          >
            <div className="text-lg">{mood}</div>
            <div
              className={`text-xs mt-1 ${
                selectedMood === mood ? 'text-white' : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {MOOD_LABELS[mood]}
            </div>
          </button>
        ))}
      </div>

      <input
        type="text"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={140}
        placeholder="Add a note (optional): what's on your mind?"
        className="w-full mb-4 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
      />

      <button
        onClick={handleSubmit}
        disabled={!selectedMood}
        className={`w-full mb-6 py-2 px-4 rounded-lg font-medium transition-colors ${
          selectedMood
            ? 'bg-indigo-600 text-white hover:bg-indigo-700'
            : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
        }`}
      >
        Save how I feel
      </button>

      {latestEntry && (
        <div className="mb-6 p-4 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">Last recorded mood:</p>
          <p className="text-lg font-semibold text-indigo-700 dark:text-indigo-300">
            {latestEntry.value} – {MOOD_LABELS[latestEntry.value]}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatDate(latestEntry.timestamp)} at {formatTime(latestEntry.timestamp)}
          </p>
        </div>
      )}

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {newestFirst.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-4">
            No moods logged yet. Choose how you feel to get started.
          </p>
        ) : (
          newestFirst.map((entry) => (
            <div
              key={entry.id}
              className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div>
                <span className="font-medium text-gray-800 dark:text-gray-100">
                  {entry.value} – {MOOD_LABELS[entry.value]}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">
                  • {formatDate(entry.timestamp)} at {formatTime(entry.timestamp)}
                </span>
                {entry.note && <p className="text-sm text-gray-600 dark:text-gray-300 italic mt-1">{entry.note}</p>}
              </div>
              <button
                onClick={() => {
                  if (window.confirm('Delete this mood entry?')) {
                    deleteEntry(entry.id)
                  }
                }}
                className="text-red-500 hover:text-red-700 font-medium text-sm px-2 py-1 rounded-sm hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                title="Delete this entry"
              >
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default MoodTracker
