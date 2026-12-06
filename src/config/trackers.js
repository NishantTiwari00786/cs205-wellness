// Every tracked metric. "daily" trackers hold one total per day (logging again replaces it);
// the rest record separate events.
export const TRACKERS = {
  mood: { label: 'Mood', unit: '', min: 1, max: 5, step: 1 },
  sleep: {
    label: 'Sleep', unit: 'hours', unitOne: 'hour', min: 0, max: 24, step: 0.5, goal: 7, daily: true,
    input: 'number', prompt: 'How many hours did you sleep last night?', color: '#818cf8',
  },
  water: {
    label: 'Water', unit: 'glasses', unitOne: 'glass', min: 0, max: 30, step: 1, goal: 8, daily: true,
    input: 'counter', prompt: 'How many glasses of water have you had today?', color: '#38bdf8',
  },
  steps: {
    label: 'Steps', unit: 'steps', unitOne: 'step', min: 0, max: 100000, step: 1, goal: 8000, daily: true,
    input: 'number', prompt: 'How many steps did you take today?', color: '#34d399',
  },
  medication: { label: 'Medication', unit: '', min: 1, max: 1, step: 1, reportLabel: 'Medication doses' },
  mindfulness: { label: 'Mindfulness', unit: 'minutes', unitOne: 'minute', min: 1, max: 60, step: 1, reportLabel: 'Mindfulness minutes' },
}

export const isValidValue = (type, value) => {
  const tracker = TRACKERS[type]
  return (
    Boolean(tracker) &&
    Number.isFinite(value) &&
    value >= tracker.min &&
    value <= tracker.max &&
    Number.isInteger(value / tracker.step)
  )
}
