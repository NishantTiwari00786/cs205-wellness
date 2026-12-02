import { useMemo } from 'react'
import { useHealthData } from '../context/HealthDataContext'

const WEEKS = 13
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MOOD_COLORS = ['bg-red-400', 'bg-orange-300', 'bg-yellow-200', 'bg-lime-400', 'bg-green-600']

const dayKey = (date) =>
  date.toLocaleDateString('en-US', { month: 'numeric', day: 'numeric', year: 'numeric' })

function MoodInsights() {
  const { moodEntries } = useHealthData()

  const { weeks, streak, monthAvg, bestDay, worstDay } = useMemo(() => {
    const moodsByDay = {}
    for (const entry of moodEntries) {
      (moodsByDay[dayKey(new Date(entry.timestamp))] ??= []).push(entry.mood)
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    // Grid ends with the current week; each column is Sunday through Saturday.
    const start = new Date(today)
    start.setDate(today.getDate() - today.getDay() - (WEEKS - 1) * 7)
    const weeks = []
    for (let w = 0; w < WEEKS; w++) {
      const week = []
      for (let d = 0; d < 7; d++) {
        const date = new Date(start)
        date.setDate(start.getDate() + w * 7 + d)
        const moods = moodsByDay[dayKey(date)]
        const avg = moods && moods.reduce((a, b) => a + b, 0) / moods.length
        let color = 'bg-gray-100'
        if (date > today) color = 'invisible'
        else if (avg) color = MOOD_COLORS[Math.round(avg) - 1]
        week.push({ date, avg, color })
      }
      weeks.push(week)
    }

    // Streak: consecutive logged days ending today, or yesterday if today isn't logged yet.
    let streak = 0
    const cursor = new Date(today)
    if (!moodsByDay[dayKey(cursor)]) cursor.setDate(cursor.getDate() - 1)
    while (moodsByDay[dayKey(cursor)]) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }

    const monthAgo = new Date(today)
    monthAgo.setDate(today.getDate() - 29)
    const recent = moodEntries.filter((e) => new Date(e.timestamp) >= monthAgo)
    const monthAvg = recent.length
      ? recent.reduce((sum, e) => sum + e.mood, 0) / recent.length
      : null

    const byWeekday = Array.from({ length: 7 }, () => [])
    for (const entry of moodEntries) {
      byWeekday[new Date(entry.timestamp).getDay()].push(entry.mood)
    }
    const weekdayAvgs = byWeekday
      .map((moods, day) => ({ day, avg: moods.reduce((a, b) => a + b, 0) / moods.length }))
      .filter((d) => !Number.isNaN(d.avg))
      .sort((a, b) => b.avg - a.avg)

    return {
      weeks,
      streak,
      monthAvg,
      bestDay: weekdayAvgs[0],
      worstDay: weekdayAvgs.length > 1 ? weekdayAvgs[weekdayAvgs.length - 1] : null,
    }
  }, [moodEntries])

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 lg:col-span-2">
      <h2 className="text-2xl font-semibold text-gray-800 mb-4">Mood Insights</h2>

      <div className="flex flex-col md:flex-row gap-8">
        <div className="grid grid-cols-2 gap-4 md:w-1/2 content-start">
          <Stat label="Current streak" value={`${streak} day${streak === 1 ? '' : 's'}`} />
          <Stat label="30-day average" value={monthAvg ? monthAvg.toFixed(1) : '—'} />
          <Stat label="Happiest day" value={bestDay ? DAY_NAMES[bestDay.day] : '—'} />
          <Stat label="Toughest day" value={worstDay ? DAY_NAMES[worstDay.day] : '—'} />
        </div>

        <div>
          <div className="flex gap-1 overflow-x-auto">
            <div className="flex flex-col gap-1 mr-1 text-xs text-gray-500">
              {DAY_NAMES.map((name) => (
                <div key={name} className="h-6 leading-6">{name.slice(0, 3)}</div>
              ))}
            </div>
            {weeks.map((week, w) => (
              <div key={w} className="flex flex-col gap-1">
                {week.map(({ date, avg, color }) => (
                  <div
                    key={date.toISOString()}
                    className={`w-6 h-6 rounded-sm ${color}`}
                    title={`${date.toDateString()}: ${avg ? `average mood ${avg.toFixed(1)}` : 'no entries'}`}
                  />
                ))}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-1 mt-3 text-xs text-gray-500">
            <span className="mr-1">Low</span>
            {MOOD_COLORS.map((color) => (
              <div key={color} className={`w-3 h-3 rounded-sm ${color}`} />
            ))}
            <span className="ml-1">High</span>
            <span className="ml-4 w-3 h-3 rounded-sm bg-gray-100" />
            <span>No entries</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="bg-indigo-50 rounded-lg p-3">
      <p className="text-xs text-gray-600">{label}</p>
      <p className="text-xl font-semibold text-indigo-700">{value}</p>
    </div>
  )
}

export default MoodInsights