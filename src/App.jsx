import { useState } from 'react'
import { HealthDataProvider } from './context/HealthDataContext'
import MoodTracker from './modules/MoodTracker'
import DailyTracker from './modules/DailyTracker'
import MedicationTracker from './modules/MedicationTracker'
import BreathingExercise from './modules/BreathingExercise'
import DailyGraph from './components/DailyGraph'
import WeeklyGraph from './components/WeeklyGraph'
import HistoryView from './components/HistoryView'
import FileManager from './components/FileManager'
import MoodInsights from './components/MoodInsights'
import MoodTrend from './components/MoodTrend'
import MoodFactors from './components/MoodFactors'
import NotesInsights from './components/NotesInsights'
import WeeklyReport from './components/WeeklyReport'
import ThemeToggle from './components/ThemeToggle'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'insights', label: 'Insights' },
  { id: 'history', label: 'History' },
  { id: 'data', label: 'Data' },
]

function App() {
  const [activeTab, setActiveTab] = useState('today')

  return (
    <HealthDataProvider>
      <div className="min-h-screen pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] bg-linear-to-br from-blue-50 dark:from-gray-900 to-indigo-100 dark:to-gray-950">
        {/* On phones, a see-through bar behind the clock and battery, so content scrolling under them stays readable.
            In a normal browser the safe-area inset is 0, so the bar has no height. */}
        <div className="fixed inset-x-0 top-0 z-10 h-[env(safe-area-inset-top)] bg-blue-50/80 dark:bg-gray-900/80 backdrop-blur" />
        <div className="container mx-auto px-4 py-8 max-w-7xl">
          <header className="mb-8 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-100 mb-2">Wellness Tracker</h1>
              <p className="text-gray-600 dark:text-gray-300">
                Track your mood, sleep, water, steps and medications, and see what affects how you feel.
              </p>
            </div>
            <ThemeToggle />
          </header>

          <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
            <nav className="flex space-x-8">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={activeTab === tab.id ? 'page' : undefined}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {activeTab === 'today' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MoodTracker />
              <DailyGraph />
              <DailyTracker type="sleep" />
              <DailyTracker type="water" />
              <DailyTracker type="steps" />
              <MedicationTracker />
              <BreathingExercise />
            </div>
          )}

          {activeTab === 'insights' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <MoodInsights />
              <MoodFactors />
              <WeeklyReport />
              <NotesInsights />
              <MoodTrend />
              <WeeklyGraph />
            </div>
          )}

          {activeTab === 'history' && <HistoryView />}

          {activeTab === 'data' && <FileManager />}
        </div>
      </div>
    </HealthDataProvider>
  )
}

export default App
