import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useEntries } from '../context/HealthDataContext'
import { formatDate } from '../utils/helpers'

const DAYS = 30
const WINDOW = 7

function MoodTrend() {
  const moodEntries = useEntries('mood')

  const data = useMemo(() => {
    const moodsByDay = {}
    for (const entry of moodEntries) {
      (moodsByDay[formatDate(entry.timestamp)] ??= []).push(entry.value)
    }

    const days = []
    for (let i = DAYS + WINDOW - 2; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const moods = moodsByDay[formatDate(date)]
      days.push({
        label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        daily: moods ? moods.reduce((a, b) => a + b, 0) / moods.length : null,
      })
    }

    // Rolling average over the previous 7 days, skipping days with no entries.
    return days.slice(WINDOW - 1).map((day, i) => {
      const logged = days.slice(i, i + WINDOW).filter((d) => d.daily !== null)
      return {
        ...day,
        rolling: logged.length ? logged.reduce((sum, d) => sum + d.daily, 0) / logged.length : null,
      }
    })
  }, [moodEntries])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">30-Day Mood Trend</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" interval={6} />
          <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip formatter={(value) => value.toFixed(1)} />
          <Legend />
          <Line dataKey="daily" name="Daily average" stroke="#a5b4fc" strokeWidth={2} dot={{ r: 3 }} />
          <Line dataKey="rolling" name="7-day average" stroke="#4f46e5" strokeWidth={3} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default MoodTrend
