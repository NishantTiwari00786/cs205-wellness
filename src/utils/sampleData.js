const DAYS = 90
const WEEKDAY_EFFECT = [0.6, -0.6, -0.2, 0, 0.1, 0.4, 0.8] // Sunday through Saturday
const NOTES = {
  1: ['Rough day, barely slept', 'Everything went wrong today'],
  2: ['Midterm stress', 'Long day at work', 'Skipped the gym, feeling sluggish'],
  3: ['Normal day', 'Lots of meetings', 'Tired but okay'],
  4: ['Good workout this morning', 'Productive study session', 'Caught up with friends'],
  5: ['Great day with family', 'Aced my exam!', 'Weekend hike'],
}

const randomNormal = (mean, sd) =>
  mean + sd * Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random())
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const pick = (items) => items[Math.floor(Math.random() * items.length)]

// 90 days of realistic data ending today: weekday effects, occasional missed days,
// and mood that rises with sleep, so every chart and insight has something to show.
export function generateSampleData() {
  const now = new Date()
  const entries = []
  let id = now.getTime()

  for (let daysAgo = DAYS - 1; daysAgo >= 0; daysAgo--) {
    if (daysAgo > 14 && Math.random() < 0.1) continue

    const day = new Date(now)
    day.setDate(now.getDate() - daysAgo)
    const at = (hour) => {
      const time = new Date(day)
      time.setHours(hour, Math.floor(Math.random() * 60), 0, 0)
      return time
    }

    const sleep = clamp(Math.round(randomNormal(7, 1.1) * 2) / 2, 4, 10)
    const woke = at(7 + Math.floor(Math.random() * 2))
    if (woke <= now) entries.push({ id: id++, type: 'sleep', value: sleep, timestamp: woke.toISOString() })

    const expectedMood = 3.4 + WEEKDAY_EFFECT[day.getDay()] + 0.4 * (sleep - 7)
    const checkIns = 1 + Math.floor(Math.random() * 3)
    for (let i = 0; i < checkIns; i++) {
      const time = at(9 + Math.floor(Math.random() * 13))
      if (time > now) continue
      const mood = clamp(Math.round(randomNormal(expectedMood, 0.7)), 1, 5)
      const entry = { id: id++, type: 'mood', value: mood, timestamp: time.toISOString() }
      if (Math.random() < 0.3) entry.note = pick(NOTES[mood])
      entries.push(entry)
    }
  }
  return entries
}
