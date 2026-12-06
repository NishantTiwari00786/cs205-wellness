import { useMemo } from 'react'
import { useEntries } from '../context/HealthDataContext'
import { average } from '../utils/helpers'

const MIN_MENTIONS = 3
const SHOWN = 3
const IGNORED_WORDS = new Set(['the', 'and', 'but', 'with', 'for', 'was', 'had', 'day', 'today', 'very', 'really', 'got', 'just', 'lots', 'much', 'many', 'bit', 'felt', 'feeling', 'pretty', 'kind', 'too', 'out', 'this'])

function NotesInsights() {
  const moodEntries = useEntries('mood')

  const { overall, better, worse } = useMemo(() => {
    const moodsByWord = {}
    for (const entry of moodEntries) {
      if (!entry.note) continue
      // Count each word once per note.
      for (const word of new Set(entry.note.toLowerCase().match(/[a-z']+/g))) {
        if (word.length >= 3 && !IGNORED_WORDS.has(word)) (moodsByWord[word] ??= []).push(entry.value)
      }
    }

    const overall = moodEntries.length ? average(moodEntries.map((e) => e.value)) : null
    const words = Object.entries(moodsByWord)
      .filter(([, moods]) => moods.length >= MIN_MENTIONS)
      .map(([word, moods]) => ({ word, avg: average(moods), count: moods.length }))
      .sort((a, b) => b.avg - a.avg)

    return {
      overall,
      better: words.filter((w) => w.avg > overall).slice(0, SHOWN),
      worse: words.filter((w) => w.avg < overall).slice(-SHOWN).reverse(),
    }
  }, [moodEntries])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-2">What Your Notes Say</h3>
      {better.length === 0 && worse.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-300">
          Add notes when you log your mood. Once a word appears in {MIN_MENTIONS} notes, you&apos;ll see whether it
          comes up on better or tougher days.
        </p>
      ) : (
        <>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            Your average mood is {overall.toFixed(1)}. Words from your notes on days above and below that:
          </p>
          <div className="grid grid-cols-2 gap-4">
            {[
              ['Better days', better, 'bg-green-50 dark:bg-green-950/40 text-green-800 dark:text-green-300'],
              ['Tougher days', worse, 'bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'],
            ].map(([title, words, colors]) => (
              <div key={title}>
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">{title}</h4>
                <ul className="space-y-2">
                  {words.map(({ word, avg, count }) => (
                    <li key={word} className={`rounded-lg px-3 py-2 ${colors}`}>
                      <span className="font-medium">&ldquo;{word}&rdquo;</span>
                      <span className="block text-xs opacity-80">
                        {avg.toFixed(1)} average mood · {count} notes
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default NotesInsights
