import { useEffect, useMemo, useState } from 'react'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { formatDate } from '../utils/helpers'

const PHASE_SECONDS = 4
const PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold']
const SESSION_MINUTES = [1, 2, 3, 5]

// Guided box breathing. A finished session is logged as mindfulness minutes.
function BreathingExercise() {
  const { addEntry } = useHealthData()
  const sessions = useEntries('mindfulness')
  const [minutes, setMinutes] = useState(2)
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!running) return
    const startedAt = Date.now()
    const totalSeconds = minutes * 60
    // Measure from the start time rather than counting ticks, so the timer can't drift.
    const timer = setInterval(() => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000)
      if (seconds < totalSeconds) {
        setElapsed(seconds)
        return
      }
      clearInterval(timer)
      setRunning(false)
      setElapsed(0)
      addEntry({ id: Date.now(), type: 'mindfulness', value: minutes, timestamp: new Date().toISOString() })
      setMessage(`Nice work: ${minutes} minute${minutes === 1 ? '' : 's'} logged.`)
    }, 250)
    return () => clearInterval(timer)
  }, [running])

  const todayMinutes = useMemo(() => {
    const today = formatDate(new Date())
    return sessions.filter((s) => formatDate(s.timestamp) === today).reduce((sum, s) => sum + s.value, 0)
  }, [sessions])

  const phase = Math.floor(elapsed / PHASE_SECONDS) % PHASES.length
  const expanded = running && phase < 2
  const remaining = minutes * 60 - elapsed

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-1">Breathing Exercise</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-4">
        Box breathing: in for 4, hold for 4, out for 4, hold for 4. Today: {todayMinutes} minute
        {todayMinutes === 1 ? '' : 's'}.
      </p>

      <div className="flex justify-center items-center h-56">
        <div
          className="w-48 h-48 rounded-full bg-sky-200 dark:bg-sky-900 flex items-center justify-center transition-transform ease-in-out motion-reduce:transition-none"
          style={{ transform: `scale(${expanded ? 1 : 0.6})`, transitionDuration: `${PHASE_SECONDS}s` }}
        >
          <div className="text-center" aria-live="polite">
            <p className="text-lg font-semibold text-sky-900 dark:text-sky-100">{running ? PHASES[phase] : 'Ready'}</p>
            {running && (
              <p className="text-3xl font-light text-sky-800 dark:text-sky-200">{PHASE_SECONDS - (elapsed % PHASE_SECONDS)}</p>
            )}
          </div>
        </div>
      </div>

      {running ? (
        <div className="text-center">
          <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')} left
          </p>
          <button
            onClick={() => {
              setRunning(false)
              setElapsed(0)
              setMessage('Session stopped. Finish a full session to log it.')
            }}
            className="px-6 py-2 rounded-lg font-medium bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500"
          >
            Stop
          </button>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <div className="flex rounded-lg bg-gray-100 dark:bg-gray-700 p-1 text-sm" role="group" aria-label="Session length">
            {SESSION_MINUTES.map((option) => (
              <button
                key={option}
                onClick={() => setMinutes(option)}
                aria-pressed={minutes === option}
                className={`px-3 py-1 rounded-md ${minutes === option ? 'bg-white dark:bg-gray-800 shadow text-indigo-700 dark:text-indigo-300' : 'text-gray-600 dark:text-gray-300'}`}
              >
                {option} min
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setMessage('')
              setRunning(true)
            }}
            className="px-6 py-2 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Start
          </button>
        </div>
      )}

      {message && <p className="text-sm text-center text-gray-600 dark:text-gray-300 mt-3">{message}</p>}
    </div>
  )
}

export default BreathingExercise
