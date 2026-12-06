import { useMemo, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer } from 'recharts'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { TRACKERS, isValidValue } from '../config/trackers'
import { formatDate, formatNumber } from '../utils/helpers'

// One card for any tracker that holds a single total per day (sleep, water, steps).
function DailyTracker({ type }) {
  const { label, unit, min, max, step, goal, input, prompt, color } = TRACKERS[type]
  const { setDailyValue } = useHealthData()
  const entries = useEntries(type)
  const [draft, setDraft] = useState('')

  const { today, days, average, streak } = useMemo(() => {
    const valueByDay = {}
    for (const entry of entries) valueByDay[formatDate(entry.timestamp)] = entry.value

    const days = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      days.push({
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        value: valueByDay[formatDate(date)] ?? null,
      })
    }
    const logged = days.filter((d) => d.value !== null)
    const average = logged.length ? logged.reduce((sum, d) => sum + d.value, 0) / logged.length : null

    // Goal streak: consecutive days at or above the goal, ending today, or yesterday if today isn't there yet.
    const metGoal = (date) => valueByDay[formatDate(date)] >= goal
    let streak = 0
    const cursor = new Date()
    if (!metGoal(cursor)) cursor.setDate(cursor.getDate() - 1)
    while (metGoal(cursor)) {
      streak++
      cursor.setDate(cursor.getDate() - 1)
    }

    return { today: valueByDay[formatDate(new Date())] ?? null, days, average, streak }
  }, [entries, goal])

  const current = today ?? 0
  const draftIsValid = draft !== '' && isValidValue(type, Number(draft))

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-1">{label}</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-4">{prompt}</p>

      {input === 'counter' ? (
        <div className="flex items-center justify-center gap-6 mb-4">
          <button
            onClick={() => setDailyValue(type, current - step)}
            disabled={current <= min}
            aria-label={`Remove one from ${label.toLowerCase()}`}
            className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 text-2xl font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40"
          >
            −
          </button>
          <span className="text-4xl font-semibold text-gray-800 dark:text-gray-100 w-16 text-center">{current}</span>
          <button
            onClick={() => setDailyValue(type, current + step)}
            disabled={current >= max}
            aria-label={`Add one to ${label.toLowerCase()}`}
            className="w-12 h-12 rounded-full bg-indigo-600 text-2xl font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
          >
            +
          </button>
        </div>
      ) : (
        <div className="flex gap-2 mb-4">
          <input
            type="number"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            min={min}
            max={max}
            step={step}
            placeholder={`${label} (${unit})`}
            aria-label={prompt}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
          <button
            onClick={() => {
              setDailyValue(type, Number(draft))
              setDraft('')
            }}
            disabled={!draftIsValid}
            className="px-6 py-2 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      )}

      <div className="mb-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-2 rounded-full transition-all"
          style={{ width: `${Math.min(100, (current / goal) * 100)}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
        Today: {formatNumber(current)} / {formatNumber(goal)} {unit}
        {current >= goal && <span className="text-green-600 dark:text-green-400 font-medium"> · Goal met</span>}
        {input !== 'counter' && today !== null && ' · Saving again replaces today'}
      </p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-indigo-50 dark:bg-indigo-950/40 rounded-lg p-3">
          <p className="text-xs text-gray-600 dark:text-gray-300">7-day average</p>
          <p className="text-xl font-semibold text-indigo-700 dark:text-indigo-300">{average === null ? '—' : formatNumber(average)}</p>
        </div>
        <div className="bg-indigo-50 dark:bg-indigo-950/40 rounded-lg p-3">
          <p className="text-xs text-gray-600 dark:text-gray-300">Goal streak</p>
          <p className="text-xl font-semibold text-indigo-700 dark:text-indigo-300">
            {streak} day{streak === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={days}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip formatter={(value) => [`${formatNumber(value)} ${unit}`, label]} />
          <ReferenceLine y={goal} stroke="#10b981" strokeDasharray="4 4" />
          <Bar dataKey="value" fill={color} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default DailyTracker
