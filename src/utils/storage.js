import { TRACKERS } from '../config/trackers'

const STORAGE_KEY = 'healthTrackingData'
const MAX_NOTE_LENGTH = 140

// Accepts the current format ({ version: 2, entries }) or the original mood-only
// format ({ moodEntries }). Returns the valid entries and how many were skipped,
// or null if the data is in neither format.
export function parseData(data) {
  let raw = data?.entries
  if (!Array.isArray(raw) && Array.isArray(data?.moodEntries)) {
    raw = data.moodEntries.map((e) => ({
      id: e?.id,
      type: 'mood',
      value: e?.mood,
      timestamp: e?.timestamp,
      note: e?.note,
    }))
  }
  if (!Array.isArray(raw)) return null

  const entries = raw.filter((e) => {
    const tracker = TRACKERS[e?.type]
    return (
      tracker &&
      Number.isFinite(e.id) &&
      Number.isFinite(e.value) &&
      e.value >= tracker.min &&
      e.value <= tracker.max &&
      !Number.isNaN(Date.parse(e.timestamp)) &&
      (e.note === undefined || (typeof e.note === 'string' && e.note.length <= MAX_NOTE_LENGTH))
    )
  })
  return { entries, skipped: raw.length - entries.length }
}

export function loadEntries() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? parseData(JSON.parse(stored))?.entries ?? [] : []
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return []
  }
}

export function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, entries }))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}