import { useMemo, useState } from 'react'
import { useHealthData, useEntries } from '../context/HealthDataContext'
import { formatDate } from '../utils/helpers'

const ADHERENCE_DAYS = 30
const DAY_MS = 24 * 60 * 60 * 1000

function MedicationTracker() {
  const { medications, addMedication, removeMedication, addEntry, deleteEntry } = useHealthData()
  const doses = useEntries('medication')
  const [name, setName] = useState('')
  const [dose, setDose] = useState('')

  const rows = useMemo(() => {
    const today = formatDate(new Date())
    return medications.map((med) => {
      const medDoses = doses.filter((d) => d.medicationId === med.id)
      const takenDays = new Set(medDoses.map((d) => formatDate(d.timestamp)))

      // Adherence over the last 30 days, or since the medication was added if that's more recent.
      const added = new Date(med.addedAt)
      added.setHours(0, 0, 0, 0)
      const daysTracked = Math.min(ADHERENCE_DAYS, Math.floor((Date.now() - added) / DAY_MS) + 1)
      let taken = 0
      for (let i = 0; i < daysTracked; i++) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        if (takenDays.has(formatDate(date))) taken++
      }

      return {
        ...med,
        todayDose: medDoses.find((d) => formatDate(d.timestamp) === today),
        taken,
        daysTracked,
      }
    })
  }, [medications, doses])

  const handleAdd = (e) => {
    e.preventDefault()
    addMedication(name.trim(), dose.trim())
    setName('')
    setDose('')
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-1">Medications &amp; Vitamins</h2>
      <p className="text-gray-600 dark:text-gray-300 mb-4">Check off what you&apos;ve taken today.</p>

      {rows.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-center py-4">Add a medication or vitamin below to start tracking it.</p>
      ) : (
        <ul className="space-y-2 mb-6">
          {rows.map((med) => (
            <li key={med.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <input
                type="checkbox"
                id={`med-${med.id}`}
                checked={Boolean(med.todayDose)}
                onChange={() =>
                  med.todayDose
                    ? deleteEntry(med.todayDose.id)
                    : addEntry({
                        id: Date.now(),
                        type: 'medication',
                        value: 1,
                        medicationId: med.id,
                        timestamp: new Date().toISOString(),
                      })
                }
                className="w-5 h-5 accent-indigo-600"
              />
              <label htmlFor={`med-${med.id}`} className="flex-1 cursor-pointer">
                <span className="font-medium text-gray-800 dark:text-gray-100">{med.name}</span>
                {med.dose && <span className="text-gray-500 dark:text-gray-400 text-sm ml-2">{med.dose}</span>}
                <span className="block text-xs text-gray-500 dark:text-gray-400">
                  Taken {med.taken} of the last {med.daysTracked} day{med.daysTracked === 1 ? '' : 's'} (
                  {Math.round((med.taken / med.daysTracked) * 100)}%)
                </span>
              </label>
              <button
                onClick={() => {
                  if (window.confirm(`Remove ${med.name}? This also deletes its history.`)) {
                    removeMedication(med.id)
                  }
                }}
                className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded-sm hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={50}
          placeholder="Name (e.g. Vitamin D)"
          aria-label="Medication name"
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <input
          type="text"
          value={dose}
          onChange={(e) => setDose(e.target.value)}
          maxLength={30}
          placeholder="Dose (optional)"
          aria-label="Dose"
          className="sm:w-36 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className="px-6 py-2 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          Add
        </button>
      </form>
    </div>
  )
}

export default MedicationTracker
