import { useEffect, useState } from 'react'
import { Clock, FileText, Home, Layers, RefreshCw, RotateCcw } from 'lucide-react'
import HomePage from './components/Home/HomePage'
import { useReportState } from './hooks/useReportState'
import { ReportData } from './types'
import ControlPanel from './components/ControlPanel/ControlPanel'
import TranscriptView from './components/Transcript/TranscriptView'
import LogConsole from './components/LogConsole/LogConsole'

function Header({
  onResetDecorators,
  onGoHome,
}: {
  onResetDecorators: () => void
  onGoHome: () => void
}) {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-screen-xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
            <img
              src="/images/decornoteImg.jpeg"
              alt="Logo DecorNotes"
              className="absolute inset-0 h-full w-full max-w-none scale-[2.7] object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500">
              UIDT · Génie Logiciel · Architecture Logicielle
            </p>
            <h1 className="font-sans text-xl font-bold tracking-tight text-slate-900">
              Portail de consultation des relevés
            </h1>
            <p className="text-sm text-slate-600">
              Exécution et composition dynamique des décorateurs sur le service de notes.
            </p>
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-4">
          <button
            type="button"
            onClick={onResetDecorators}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <RotateCcw aria-hidden="true" className="h-4 w-4" />
            Réinitialiser
          </button>
                    <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          >
            <Home aria-hidden="true" className="h-4 w-4" />
            Accueil
          </button>
        </div>
      </div>
    </header>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Barre de métriques d'exécution
// ─────────────────────────────────────────────────────────────────────────────

function MetricsBar({ data }: { data: ReportData }) {
  const { executionTimeMs, cacheHit, decoratorChain } = data
  const timeInSeconds = (executionTimeMs / 1000).toFixed(3)
  const isFast = cacheHit === true
  const isSlow = !isFast && executionTimeMs >= 1000
  const timeColor = isFast
    ? 'text-emerald-600'
    : isSlow
      ? 'text-red-600'
      : 'text-slate-900'

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm px-5 py-3.5 flex items-center gap-6">
      {/* Temps d'exécution */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <Clock className={`h-4 w-4 ${isFast ? 'text-emerald-600' : isSlow ? 'text-red-600' : 'text-slate-400'}`} />
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Temps</span>
        <span className={`font-mono text-sm font-semibold ${timeColor}`}>
          {timeInSeconds} s
        </span>
      </div>

      {/* Diviseur vertical */}
      <div className="h-4 w-px bg-slate-200 flex-shrink-0" />

      {/* Chaîne des décorateurs traversés */}
      <div className="flex items-center gap-2 min-w-0">
        <Layers className="h-4 w-4 text-slate-400 flex-shrink-0" />
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide flex-shrink-0">
          Couches
        </span>
        <div className="flex items-center gap-1 overflow-x-auto">
          {decoratorChain.map((name, i) => (
            <span key={name} className="flex items-center gap-1">
              {i > 0 && <span className="text-slate-300 font-mono text-xs">→</span>}
              <span
                className={`font-mono text-xs font-medium whitespace-nowrap ${
                  'text-slate-600'
                }`}
              >
                {name}
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// État vide — avant la première requête
// ─────────────────────────────────────────────────────────────────────────────

function EmptyState({
  isLoading,
  isLoadingStudents,
  error,
  onRetry,
}: {
  isLoading: boolean
  isLoadingStudents: boolean
  error: string | null
  onRetry?: () => void
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col items-center justify-center py-20 text-center">
      {error ? (
        <>
          <FileText className="h-10 w-10 text-red-300 mb-4" />
          <p role="alert" className="text-sm font-medium text-red-700">{error}</p>
          <p className="text-xs text-slate-400 mt-1">
            Vérifiez que le backend PHP et la base SQLite sont disponibles.
          </p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={isLoadingStudents}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${isLoadingStudents ? 'animate-spin' : ''}`} />
              Réessayer la connexion
            </button>
          )}
        </>
      ) : isLoadingStudents ? (
        <>
          <div className="relative mb-5">
            <div className="h-10 w-10 rounded-full border-2 border-slate-100 border-t-indigo-500 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-600">Chargement des étudiants…</p>
          <p className="text-xs text-slate-400 mt-1">Lecture depuis la base de données</p>
        </>
      ) : isLoading ? (
        <>
          <div className="relative mb-5">
            <div className="h-10 w-10 rounded-full border-2 border-slate-100 border-t-indigo-500 animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-600">Exécution de la pile en cours…</p>
          <p className="text-xs text-slate-400 mt-1">Les décorateurs traitent la requête</p>
        </>
      ) : (
        <>
          <FileText className="h-10 w-10 text-slate-200 mb-4" />
          <p className="text-sm font-medium text-slate-500">Aucun relevé chargé</p>
          <p className="text-xs text-slate-400 mt-1">
            Sélectionnez un étudiant et lancez la consultation
          </p>
        </>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// App — composant racine
// ─────────────────────────────────────────────────────────────────────────────

const DEMO_ROUTE = '/demo-decorateurs'
type AppRoute = 'home' | 'demo'

function getRouteFromPathname(pathname: string): AppRoute {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  return normalizedPath === DEMO_ROUTE ? 'demo' : 'home'
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    getRouteFromPathname(window.location.pathname)
  )

  useEffect(() => {
    const handlePopState = () => setRoute(getRouteFromPathname(window.location.pathname))
    window.addEventListener('popstate', handlePopState)

    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = (pathname: string) => {
    if (window.location.pathname !== pathname) {
      window.history.pushState({}, '', pathname)
    }

    setRoute(getRouteFromPathname(pathname))
    window.scrollTo(0, 0)
  }

  if (route === 'home') {
    return <HomePage onStart={() => navigate(DEMO_ROUTE)} />
  }

  return <DemoPage onGoHome={() => navigate('/')} />
}

function DemoPage({ onGoHome }: { onGoHome: () => void }) {
  const {
    students,
    selectedStudentId,
    handleStudentChange,
    decorators,
    toggleDecorator,
    resetDecorators,
    reportData,
    isLoading,
    isLoadingStudents,
    error,
    retryLoadStudents,
    handleSubmit,
  } = useReportState()

  /**
   * Les logs sont gérés localement dans App pour permettre le bouton "Effacer"
   * sans toucher aux données canoniques du reportData.
   */
  const [clearedLogs, setClearedLogs] = useState(false)

  // Réinitialise l'état "effacé" lors d'une nouvelle requête
  const handleSubmitWithReset = async () => {
    setClearedLogs(false)
    await handleSubmit()
  }

  const visibleLogs = reportData?.logs
    ? clearedLogs
      ? []
      : reportData.logs
    : undefined

  return (
    <div className="min-h-screen bg-slate-50 font-sans">

      <Header onResetDecorators={resetDecorators} onGoHome={onGoHome} />


      {/* ── Grille principale — 35 % / 65 % ─────────────────────────────── */}
      <main className="max-w-screen-xl mx-auto px-4 sm:px-8 py-6 grid grid-cols-1 lg:grid-cols-[7fr_13fr] gap-6 items-start">
        {/* Colonne gauche — Configuration */}
        <ControlPanel
          students={students}
          selectedStudentId={selectedStudentId}
          onStudentChange={handleStudentChange}
          decorators={decorators}
          onDecoratorToggle={toggleDecorator}
          onSubmit={handleSubmitWithReset}
          isLoading={isLoading}
          isLoadingStudents={isLoadingStudents}
        />

        {/* Colonne droite — Résultats */}
        <div className="space-y-4">
          {reportData && !isLoading ? (
            <>
              <MetricsBar data={reportData} />
              <TranscriptView data={reportData} />
              {visibleLogs && (
                <LogConsole
                  logs={visibleLogs}
                  onClear={() => setClearedLogs(true)}
                />
              )}
            </>
          ) : (
            <EmptyState
              isLoading={isLoading}
              isLoadingStudents={isLoadingStudents}
              error={error}
              onRetry={students.length === 0 ? retryLoadStudents : undefined}
            />
          )}
        </div>
      </main>
    </div>
  )
}
