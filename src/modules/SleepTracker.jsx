import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { TRACKERS } from '../config/trackers'
import { formatDate } from '../utils/helpers'

const { min, max } = TRACKERS.sleep

function SleepTracker() {
  const { addEntry, deleteEntry } = useHealthData()
  const sleepEntries = useEntries('sleep')
  const [hours, setHours] = useState('')

  const today = formatDate(new Date())
  const todayEntry = sleepEntries.find((entry) => formatDate(entry.timestamp) === today)
  const isValid = hours !== '' && Number(hours) >= min && Number(hours) <= max

  const handleSave = () => {
    // One night per day: logging again replaces today's entry.
    if (todayEntry) deleteEntry(todayEntry.id)
    addEntry({ id: Date.now(), type: 'sleep', value: Number(hours), timestamp: new Date().toISOString() })
    setHours('')
  }

  const { nights, average } = useMemo(() => {
    const hoursByDay = {}
    for (const entry of sleepEntries) hoursByDay[formatDate(entry.timestamp)] = entry.value

    const nights = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      nights.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: hoursByDay[formatDate(date)] ?? null,
      })
    }
    const logged = nights.filter((n) => n.hours !== null)
    const average = logged.length ? logged.reduce((sum, n) => sum + n.hours, 0) / logged.length : null
    return { nights, average }
  }, [sleepEntries])

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Sleep Tracker</h2>
      <p className="text-gray-600 mb-4">How many hours did you sleep last night?</p>

      <div className="flex gap-2 mb-2">
        <input
          type="number"
          value={hours}
          onChange={(e) => setHours(e.target.value)}
          min={min}
          max={max}
          step="0.5"
          placeholder="e.g. 7.5"
          aria-label="Hours slept"
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          onClick={handleSave}
          disabled={!isValid}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            isValid ? 'bg-indigo-600 text-white hover:bg-indigo-700' : 'bg-gray-200 text-gray-500 cursor-not-allowed'
          }`}
        >
          Save sleep
        </button>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        {todayEntry
          ? `Logged today: ${todayEntry.value} hours. Saving again replaces it.`
          : 'Not logged yet today.'}
      </p>

      <div className="flex justify-between items-baseline mb-2">
        <h3 className="text-lg font-medium text-gray-700">Last 7 nights</h3>
        <span className="text-sm text-gray-600">
          Average: {average ? `${average.toFixed(1)} hours` : '—'}
        </span>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={nights}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis domain={[0, 12]} ticks={[0, 3, 6, 9, 12]} />
          <Tooltip />
          <ReferenceLine y={7} stroke="#10b981" strokeDasharray="4 4" label={{ value: '7h', position: 'right', fill: '#10b981' }} />
          <Bar dataKey="hours" fill="#818cf8" name="Hours slept" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default SleepTracker
