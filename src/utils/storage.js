import { isValidValue } from '../config/trackers'

const STORAGE_KEY = 'healthTrackingData'
const MAX_NOTE_LENGTH = 140
const MAX_NAME_LENGTH = 50
const MAX_DOSE_LENGTH = 30

const isValidDate = (value) => !Number.isNaN(Date.parse(value))
const isShortString = (value, maxLength) => typeof value === 'string' && value.length <= maxLength

// Accepts the current format ({ version: 2, entries, medications }) or the original
// mood-only format ({ moodEntries }). Returns the valid data and how many items were
// skipped, or null if the data is in neither format.
export function parseData(data) {
  let rawEntries = data?.entries
  if (!Array.isArray(rawEntries) && Array.isArray(data?.moodEntries)) {
    rawEntries = data.moodEntries.map((e) => ({
      id: e?.id,
      type: 'mood',
      value: e?.mood,
      timestamp: e?.timestamp,
      note: e?.note,
    }))
  }
  if (!Array.isArray(rawEntries)) return null
  const rawMedications = Array.isArray(data?.medications) ? data.medications : []

  const medications = rawMedications.filter(
    (m) =>
      Number.isFinite(m?.id) &&
      isShortString(m.name, MAX_NAME_LENGTH) &&
      m.name.trim() !== '' &&
      isShortString(m.dose, MAX_DOSE_LENGTH) &&
      isValidDate(m.addedAt)
  )
  const medicationIds = new Set(medications.map((m) => m.id))

  const entries = rawEntries.filter(
    (e) =>
      Number.isFinite(e?.id) &&
      isValidValue(e.type, e.value) &&
      isValidDate(e.timestamp) &&
      (e.note === undefined || isShortString(e.note, MAX_NOTE_LENGTH)) &&
      (e.type !== 'medication' || medicationIds.has(e.medicationId))
  )

  const total = rawEntries.length + rawMedications.length
  return { entries, medications, skipped: total - entries.length - medications.length }
}

export function loadData() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const result = stored && parseData(JSON.parse(stored))
    if (result) return { entries: result.entries, medications: result.medications }
  } catch (error) {
    console.error('Error loading from localStorage:', error)
  }
  return { entries: [], medications: [] }
}

export function saveData(entries, medications) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, entries, medications }))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}
