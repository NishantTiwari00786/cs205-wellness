import { useMemo } from 'react'
import { useHealthData } from '../context/HealthDataContext'
import { TRACKERS } from '../config/trackers'
import { formatNumber, average } from '../utils/helpers'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

function WeeklyReport() {
  const { entries } = useHealthData()

  const rows = useMemo(() => {
    const now = Date.now()
    const valuesFor = (type, weeksAgo) =>
      entries
        .filter((entry) => {
          const age = now - Date.parse(entry.timestamp)
          return entry.type === type && age >= weeksAgo * WEEK_MS && age < (weeksAgo + 1) * WEEK_MS
        })
        .map((entry) => entry.value)

    return Object.keys(TRACKERS).map((type) => {
      const [current, previous] = [0, 1].map((weeksAgo) => {
        const values = valuesFor(type, weeksAgo)
        // Daily trackers and mood are averaged; event trackers like medication are totaled.
        if (type !== 'mood' && !TRACKERS[type].daily) return values.reduce((sum, v) => sum + v, 0)
        return values.length ? average(values) : null
      })
      return { type, current, previous }
    })
  }, [entries])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Weekly Report Card</h3>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
            <th className="py-2 font-medium">Tracker</th>
            <th className="py-2 font-medium text-right">Last 7 days</th>
            <th className="py-2 font-medium text-right">7 days before</th>
            <th className="py-2 font-medium text-right">Change</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ type, current, previous }) => {
            // Round to the precision shown, so a tiny change reads as 0 instead of "▲ +0".
            const change =
              current === null || previous === null
                ? null
                : Number((current - previous).toFixed(Math.abs(current) >= 100 ? 0 : 1)) || 0
            return (
              <tr key={type} className="border-b border-gray-100 dark:border-gray-700 last:border-b-0">
                <td className="py-2 text-gray-800 dark:text-gray-100">
                  {TRACKERS[type].reportLabel ?? TRACKERS[type].label}
                </td>
                <td className="py-2 text-right font-medium text-gray-800 dark:text-gray-100">
                  {current === null ? '—' : formatNumber(current)}
                </td>
                <td className="py-2 text-right text-gray-600 dark:text-gray-300">{previous === null ? '—' : formatNumber(previous)}</td>
                <td
                  className={`py-2 text-right font-medium ${
                    !change ? 'text-gray-500 dark:text-gray-400' : change > 0 ? 'text-green-600 dark:text-green-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {change === null ? '—' : `${change > 0 ? '▲ +' : change < 0 ? '▼ ' : ''}${formatNumber(change)}`}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">Green means more than the week before. For every tracker here, more is better.</p>
    </div>
  )
}

export default WeeklyReport
