import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useEntries } from '../context/HealthDataContext'
import { formatDate, formatTime } from '../utils/helpers'

function DailyGraph() {
  const moodEntries = useEntries('mood')
  const todayStr = formatDate(new Date())

  const dailyData = useMemo(() => {
    return moodEntries
      .filter((entry) => formatDate(entry.timestamp) === todayStr)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((entry) => ({ time: formatTime(entry.timestamp), mood: entry.value }))
  }, [moodEntries, todayStr])

  const hasTodayData = dailyData.length > 0

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">Today&apos;s Mood</h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{todayStr}</p>
      {!hasTodayData && (
        <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-800 rounded-lg">
          <p className="text-sm text-yellow-700 dark:text-yellow-300">
            No moods logged for today yet. Record how you feel to see it here.
          </p>
        </div>
      )}
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={dailyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="time" />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip />
          <Line type="monotone" dataKey="mood" stroke="#6366f1" strokeWidth={2} name="Mood (1–5)" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default DailyGraph
