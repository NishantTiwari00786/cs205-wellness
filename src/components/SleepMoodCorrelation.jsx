import { useMemo } from 'react'
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useEntries } from '../context/HealthDataContext'
import { formatDate } from '../utils/helpers'

const MIN_DAYS = 7
const GOOD_SLEEP = 7

const average = (values) => values.reduce((a, b) => a + b, 0) / values.length

function SleepMoodCorrelation() {
  const moodEntries = useEntries('mood')
  const sleepEntries = useEntries('sleep')

  const { points, r, rested, short } = useMemo(() => {
    const moodsByDay = {}
    for (const entry of moodEntries) {
      (moodsByDay[formatDate(entry.timestamp)] ??= []).push(entry.value)
    }

    // Pair each night's sleep with the average mood of the day you woke up.
    const points = sleepEntries
      .filter((entry) => moodsByDay[formatDate(entry.timestamp)])
      .map((entry) => ({ sleep: entry.value, mood: average(moodsByDay[formatDate(entry.timestamp)]) }))

    // Pearson correlation coefficient.
    const meanSleep = average(points.map((p) => p.sleep))
    const meanMood = average(points.map((p) => p.mood))
    let sxy = 0
    let sxx = 0
    let syy = 0
    for (const p of points) {
      sxy += (p.sleep - meanSleep) * (p.mood - meanMood)
      sxx += (p.sleep - meanSleep) ** 2
      syy += (p.mood - meanMood) ** 2
    }

    const moodsWhen = (test) => points.filter(test).map((p) => p.mood)
    return {
      points,
      r: sxx && syy ? sxy / Math.sqrt(sxx * syy) : null,
      rested: moodsWhen((p) => p.sleep >= GOOD_SLEEP),
      short: moodsWhen((p) => p.sleep < GOOD_SLEEP),
    }
  }, [moodEntries, sleepEntries])

  if (points.length < MIN_DAYS || r === null) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">Sleep vs. Mood</h3>
        <p className="text-gray-600">
          Log sleep and mood on at least {MIN_DAYS} days to see how they relate. So far: {points.length}.
        </p>
      </div>
    )
  }

  const size = Math.abs(r)
  const strength = size < 0.1 ? 'no clear' : size < 0.3 ? 'a weak' : size < 0.5 ? 'a moderate' : 'a strong'
  const direction = size < 0.1 ? '' : r > 0 ? ' positive' : ' negative'

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 mb-2">Sleep vs. Mood</h3>
      <p className="text-gray-700 mb-4">
        Across {points.length} days, there&apos;s {strength}{direction} relationship between how long you
        sleep and your mood that day (r = {r.toFixed(2)}).
      </p>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-indigo-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">After {GOOD_SLEEP}+ hours</p>
          <p className="text-xl font-semibold text-indigo-700">
            {rested.length ? `${average(rested).toFixed(1)} mood` : '—'}
          </p>
          <p className="text-xs text-gray-500">{rested.length} days</p>
        </div>
        <div className="bg-indigo-50 rounded-lg p-3">
          <p className="text-xs text-gray-600">Under {GOOD_SLEEP} hours</p>
          <p className="text-xl font-semibold text-indigo-700">
            {short.length ? `${average(short).toFixed(1)} mood` : '—'}
          </p>
          <p className="text-xs text-gray-500">{short.length} days</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <ScatterChart>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="sleep"
            name="Sleep"
            unit="h"
            domain={[(lowest) => Math.floor(lowest) - 1, (highest) => Math.ceil(highest) + 1]}
            allowDecimals={false}
          />
          <YAxis type="number" dataKey="mood" name="Mood" domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} />
          <Tooltip formatter={(value) => Number(value).toFixed(1)} />
          <Scatter data={points} fill="#6366f1" />
        </ScatterChart>
      </ResponsiveContainer>

      <p className="text-xs text-gray-500 mt-2">
        Correlation isn&apos;t causation: a stressful week can cause both short sleep and a low mood.
      </p>
    </div>
  )
}

export default SleepMoodCorrelation
