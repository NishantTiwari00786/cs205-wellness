import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useEntries } from '../context/HealthDataContext'
import { formatDate } from '../utils/helpers'

function WeeklyGraph() {
  const moodEntries = useEntries('mood')

  const weeklyData = useMemo(() => {
    const days = []
    const today = new Date()

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today)
      date.setDate(date.getDate() - i)
      const dateStr = formatDate(date)
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })

      const dayMoods = moodEntries.filter((entry) => formatDate(entry.timestamp) === dateStr)
      days.push({
        day: dayName,
        // No entries means no bar, not a mood of 0.
        averageMood: dayMoods.length
          ? Number((dayMoods.reduce((sum, entry) => sum + entry.value, 0) / dayMoods.length).toFixed(2))
          : null,
      })
    }

    return days
  }, [moodEntries])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Last 7 Days – Average Mood</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip />
          <Bar dataKey="averageMood" fill="#6366f1" name="Average Mood (1–5)" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default WeeklyGraph
