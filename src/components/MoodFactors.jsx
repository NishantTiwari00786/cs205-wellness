import { useMemo, useState } from 'react'
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useHealthData } from '../context/HealthDataContext'
import { TRACKERS } from '../config/trackers'
import { formatDate, formatNumber, average } from '../utils/helpers'

const MIN_DAYS = 7
const FACTORS = Object.keys(TRACKERS).filter((type) => TRACKERS[type].daily)

function MoodFactors() {
  const { entries } = useHealthData()
  const [nextDay, setNextDay] = useState(false)
  const [selected, setSelected] = useState(null)

  const factors = useMemo(() => {
    const moodsByDay = {}
    for (const entry of entries) {
      if (entry.type === 'mood') (moodsByDay[formatDate(entry.timestamp)] ??= []).push(entry.value)
    }

    // Pair each day's value with that day's average mood, or the next day's.
    return FACTORS.map((type) => {
      const points = []
      for (const entry of entries) {
        if (entry.type !== type) continue
        const moodDay = new Date(entry.timestamp)
        moodDay.setDate(moodDay.getDate() + (nextDay ? 1 : 0))
        const moods = moodsByDay[formatDate(moodDay)]
        if (moods) points.push({ x: entry.value, y: average(moods) })
      }

      // Pearson correlation coefficient: -1 to 1, further from 0 means a stronger link.
      let r = null
      if (points.length >= MIN_DAYS) {
        const meanX = average(points.map((p) => p.x))
        const meanY = average(points.map((p) => p.y))
        let sxy = 0
        let sxx = 0
        let syy = 0
        for (const p of points) {
          sxy += (p.x - meanX) * (p.y - meanY)
          sxx += (p.x - meanX) ** 2
          syy += (p.y - meanY) ** 2
        }
        if (sxx && syy) r = sxy / Math.sqrt(sxx * syy)
      }

      let summary = null
      if (r !== null) {
        const size = Math.abs(r)
        const strength = size < 0.1 ? 'no clear link' : size < 0.3 ? 'weak' : size < 0.5 ? 'moderate' : 'strong'
        summary = size < 0.1 ? strength : `${strength} ${r > 0 ? 'positive' : 'negative'}`
      }

      const { goal } = TRACKERS[type]
      return {
        type,
        points,
        r,
        summary,
        metGoal: points.filter((p) => p.x >= goal).map((p) => p.y),
        missedGoal: points.filter((p) => p.x < goal).map((p) => p.y),
      }
    }).sort((a, b) => Math.abs(b.r ?? 0) - Math.abs(a.r ?? 0))
  }, [entries, nextDay])

  const ranked = factors.filter((f) => f.r !== null)
  const detail = factors.find((f) => f.type === selected) ?? ranked[0]
  const when = nextDay ? 'the next day' : 'that day'

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 lg:col-span-2">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
        <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100">What Affects Your Mood Most?</h2>
        <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1 text-sm" role="group" aria-label="Compare with">
          {[false, true].map((option) => (
            <button
              key={String(option)}
              onClick={() => setNextDay(option)}
              aria-pressed={nextDay === option}
              className={`px-3 py-1 rounded-md ${nextDay === option ? 'bg-white dark:bg-gray-800 shadow text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300'}`}
            >
              {option ? 'Next-day mood' : 'Same-day mood'}
            </button>
          ))}
        </div>
      </div>

      {ranked.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-300">
          Log at least {MIN_DAYS} days of mood alongside sleep, water or steps to see what affects your mood.
        </p>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-700 dark:text-gray-200 mb-3">
              <strong>{TRACKERS[ranked[0].type].label}</strong> has the strongest link with your mood {when}.
              Click a factor for details.
            </p>
            <ul className="space-y-2">
              {factors.map(({ type, r, points, summary }) => (
                <li key={type}>
                  <button
                    onClick={() => setSelected(type)}
                    disabled={r === null}
                    className={`w-full text-left p-3 rounded-lg border ${
                      detail?.type === type ? 'border-indigo-400 bg-indigo-50 dark:bg-indigo-950/40' : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
                    } disabled:opacity-50 disabled:cursor-default`}
                  >
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-800 dark:text-gray-100">{TRACKERS[type].label}</span>
                      <span className="text-gray-600 dark:text-gray-300">
                        {r === null ? `${points.length} of ${MIN_DAYS} days needed` : `r = ${r.toFixed(2)} · ${summary}`}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${r < 0 ? 'bg-rose-400' : 'bg-indigo-500'}`}
                        style={{ width: `${Math.abs(r ?? 0) * 100}%` }}
                      />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              r ranges from −1 to 1; further from 0 means a stronger link. Correlation isn&apos;t causation: a
              stressful week can affect sleep and mood at the same time.
            </p>
          </div>

          {detail?.r !== null && detail && (
            <div>
              <div className="grid grid-cols-2 gap-3 mb-3">
                {[
                  [`Reached ${formatNumber(TRACKERS[detail.type].goal)} ${TRACKERS[detail.type].unit}`, detail.metGoal],
                  ['Below goal', detail.missedGoal],
                ].map(([label, moods]) => (
                  <div key={label} className="bg-indigo-50 dark:bg-indigo-950/40 rounded-lg p-3">
                    <p className="text-xs text-gray-600 dark:text-gray-300">{label}</p>
                    <p className="text-xl font-semibold text-indigo-700 dark:text-indigo-300">
                      {moods.length ? `${average(moods).toFixed(1)} mood` : '—'}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{moods.length} days</p>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name={TRACKERS[detail.type].label}
                    domain={['auto', 'auto']}
                    tickFormatter={formatNumber}
                  />
                  <YAxis type="number" dataKey="y" name="Mood" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
                  <Tooltip formatter={(value) => formatNumber(Number(value))} />
                  <Scatter data={detail.points} fill={TRACKERS[detail.type].color} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default MoodFactors
