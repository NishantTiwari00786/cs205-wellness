const DAYS = 90
const WEEKDAY_EFFECT = [0.6, -0.6, -0.2, 0, 0.1, 0.4, 0.8] // Sunday through Saturday
const NOTES = {
  1: ['Rough day, barely slept', 'Everything went wrong today'],
  2: ['Midterm stress', 'Long day at work', 'Skipped the gym, feeling sluggish'],
  3: ['Normal day', 'Lots of meetings', 'Tired but okay'],
  4: ['Good workout this morning', 'Productive study session', 'Caught up with friends'],
  5: ['Great day with family', 'Aced my exam!', 'Weekend hike'],
}
const MEDICATIONS = [
  { name: 'Vitamin D', dose: '1000 IU', takenRate: 0.85 },
  { name: 'Multivitamin', dose: '1 tablet', takenRate: 0.7 },
]

const randomNormal = (mean, sd) =>
  mean + sd * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const pick = (items) => items[Math.floor(Math.random() * items.length)]

// 90 days of realistic data for every tracker, ending today. Weekday effects, missed days,
// and mood that rises with sleep, water and steps give every chart and insight something to show.
export function generateSampleData() {
  const now = new Date()
  let id = now.getTime()
  const entries = []
  const start = new Date(now)
  start.setDate(now.getDate() - DAYS + 1)
  const medications = MEDICATIONS.map(({ name, dose }) => ({ id: id++, name, dose, addedAt: start.toISOString() }))
  let previousSteps = 7500

  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo--) {
    if (daysAgo > 14 && Math.random() < 0.1) continue

    const day = new Date(now)
    day.setDate(now.getDate() - daysAgo)
    const at = (hour) => {
      const time = new Date(day)
      time.setHours(hour, Math.floor(Math.random() * 60), 0, 0)
      return time
    }
    const add = (entry, time) => {
      if (time <= now) entries.push({ id: id++, ...entry, timestamp: time.toISOString() })
    }

    const sleep = clamp(Math.round(randomNormal(7, 1.1) * 2) / 2, 4, 10)
    const water = clamp(Math.round(randomNormal(7, 2)), 2, 12)
    const steps = clamp(Math.round(randomNormal(7500, 2500) / 10) * 10, 1500, 16000)
    add({ type: 'sleep', value: sleep }, at(7))
    add({ type: 'water', value: water }, at(21))
    add({ type: 'steps', value: steps }, at(21))
    medications.forEach((med, i) => {
      if (Math.random() < MEDICATIONS[i].takenRate) add({ type: 'medication', value: 1, medicationId: med.id }, at(8))
    })
    const meditated = Math.random() < 0.4
    if (meditated) add({ type: 'mindfulness', value: pick([1, 2, 3, 5]) }, at(20))

    // Activity lifts mood on the same day and, a little, the next day.
    const expectedMood =
      3.4 +
      WEEKDAY_EFFECT[day.getDay()] +
      0.4 * (sleep - 7) +
      0.05 * (water - 7) +
      0.00008 * (steps - 7500) +
      0.00006 * (previousSteps - 7500) +
      (meditated ? 0.15 : 0)
    previousSteps = steps
    const checkIns = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < checkIns; i++) {
      const mood = clamp(Math.round(randomNormal(expectedMood, 0.7)), 1, 5)
      const entry = { type: 'mood', value: mood }
      if (Math.random() < 0.3) entry.note = pick(NOTES[mood])
      add(entry, at(9 + Math.floor(Math.random() * 13)))
    }
  }
  return { entries, medications }
}
