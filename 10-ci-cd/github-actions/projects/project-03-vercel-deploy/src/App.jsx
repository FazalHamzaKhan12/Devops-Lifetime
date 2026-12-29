import { useEffect, useRef, useState } from 'react'
import './App.css'

const PIPELINE_STAGES = [
  {
    id: 'setup',
    name: 'Setup Node 24',
    command: 'npm ci',
    duration: '8s',
    description: 'Checks out the repository and installs locked dependencies cleanly.',
  },
  {
    id: 'lint',
    name: 'ESLint Check',
    command: 'npm run lint',
    duration: '4s',
    description: 'Catches React Hooks issues, unused variables, and style regressions.',
  },
  {
    id: 'test',
    name: 'Vitest Suite',
    command: 'npm run test',
    duration: '3s',
    description: 'Runs unit and component tests in a fast jsdom environment.',
  },
  {
    id: 'build',
    name: 'Vite Build',
    command: 'npm run build',
    duration: '6s',
    description: 'Bundles and optimizes production assets into the dist/ directory.',
  },
  {
    id: 'artifact',
    name: 'Upload Artifact',
    command: 'actions/upload-artifact@v4',
    duration: '2s',
    description: 'Archives the react-build bundle for download or deployment.',
  },
]

const FEATURES = [
  {
    title: 'React 19 + Vite 8',
    description: 'Instant hot module replacement in dev and lean optimized bundles for production.',
    icon: '⚡',
  },
  {
    title: 'Automated Linting',
    description: 'Every push and pull request is verified with ESLint before code is merged.',
    icon: '✓',
  },
  {
    title: 'Component Testing',
    description: 'Vitest and React Testing Library verify UI behavior right inside CI.',
    icon: '🧪',
  },
  {
    title: 'Build Artifacts',
    description: 'Clean dist/ outputs packaged automatically with configurable retention.',
    icon: '📦',
  },
]

const INITIAL_CHECKLIST = [
  { id: 'c1', label: 'ESLint rules pass cleanly', done: true },
  { id: 'c2', label: 'Vitest component tests pass', done: true },
  { id: 'c3', label: 'Production bundle builds to dist/', done: true },
  { id: 'c4', label: 'GitHub Actions workflow verified on main', done: false },
]

function App() {
  const [theme, setTheme] = useState('dark')
  const [selectedStageId, setSelectedStageId] = useState(PIPELINE_STAGES[0].id)
  const [stageStatus, setStageStatus] = useState(() =>
    Object.fromEntries(PIPELINE_STAGES.map((stage) => [stage.id, 'idle'])),
  )
  const [isRunning, setIsRunning] = useState(false)
  const [runCount, setRunCount] = useState(0)
  const [checklist, setChecklist] = useState(INITIAL_CHECKLIST)
  const timersRef = useRef([])

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timerId) => clearTimeout(timerId))
    }
  }, [])

  const clearTimers = () => {
    timersRef.current.forEach((timerId) => clearTimeout(timerId))
    timersRef.current = []
  }

  const handleRunPipeline = () => {
    clearTimers()
    setIsRunning(true)
    setStageStatus(Object.fromEntries(PIPELINE_STAGES.map((stage) => [stage.id, 'idle'])))

    PIPELINE_STAGES.forEach((stage, index) => {
      const startTimer = setTimeout(() => {
        setSelectedStageId(stage.id)
        setStageStatus((prev) => ({ ...prev, [stage.id]: 'running' }))
      }, index * 450)

      const finishTimer = setTimeout(() => {
        setStageStatus((prev) => ({ ...prev, [stage.id]: 'passed' }))
        if (index === PIPELINE_STAGES.length - 1) {
          setIsRunning(false)
          setRunCount((count) => count + 1)
        }
      }, index * 450 + 360)

      timersRef.current.push(startTimer, finishTimer)
    })
  }

  const handleToggleChecklist = (id) => {
    setChecklist((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)),
    )
  }

  const passedCount = Object.values(stageStatus).filter((status) => status === 'passed').length
  const progressPercent = Math.round((passedCount / PIPELINE_STAGES.length) * 100)
  const selectedStage =
    PIPELINE_STAGES.find((stage) => stage.id === selectedStageId) ?? PIPELINE_STAGES[0]

  const completedChecks = checklist.filter((item) => item.done).length
  const readinessPercent = Math.round((completedChecks / checklist.length) * 100)

  return (
    <div className="app-shell" data-theme={theme}>
      <div className="ambient-bg" aria-hidden="true" />

      <header className="navbar">
        <div className="container navbar-inner">
          <a href="#top" className="brand">
            <span className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>Code Step By Step</span>
          </a>

          <div className="nav-actions">
            <span className="status-pill">
              <span className="status-dot" aria-hidden="true" />
              CI/CD Ready
            </span>
            <button
              type="button"
              className="theme-btn"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle color theme"
            >
              <span>{theme === 'dark' ? '☀' : '☾'}</span>
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="container">
        <section className="hero">
          <div className="hero-eyebrow">
            <span>Stage Step By Step</span> • React + GitHub Actions
          </div>

          <h1 className="hero-title">
            Ship React apps with <span className="gradient-text">Code Step By Step</span>
          </h1>

          <p className="hero-subtitle">
            A clean, modern frontend dashboard showcasing your lint, test, build, and artifact
            workflow—zero backend required.
          </p>

          <div className="hero-cta">
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleRunPipeline}
              disabled={isRunning}
            >
              {isRunning ? 'Running Pipeline...' : 'Simulate Pipeline'}
            </button>
            <a href="#pipeline" className="btn btn-secondary">
              Inspect Stages
            </a>
          </div>

          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-label">Workflow Stages</span>
              <span className="metric-value">{PIPELINE_STAGES.length}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Pipeline Progress</span>
              <span className="metric-value">{progressPercent}%</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Simulated Runs</span>
              <span className="metric-value">{runCount}</span>
            </div>
            <div className="metric-card">
              <span className="metric-label">Release Readiness</span>
              <span className="metric-value">{readinessPercent}%</span>
            </div>
          </div>
        </section>

        <section id="pipeline" className="section">
          <div className="section-header">
            <div>
              <h2 className="section-title">Interactive Workflow Pipeline</h2>
              <p className="section-desc">
                Click any stage to inspect its command, or run a live simulation.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleRunPipeline}
              disabled={isRunning}
            >
              {isRunning ? 'Executing...' : 'Run Again'}
            </button>
          </div>

          <div className="pipeline-panel">
            <div className="progress-track" role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${progressPercent}%` }} />
            </div>

            <div className="stages-grid">
              {PIPELINE_STAGES.map((stage, index) => {
                const status = stageStatus[stage.id]
                const isSelected = stage.id === selectedStageId
                return (
                  <button
                    key={stage.id}
                    type="button"
                    className={`stage-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => setSelectedStageId(stage.id)}
                  >
                    <div className="stage-top">
                      <span className="stage-index">0{index + 1}</span>
                      <span className={`stage-badge ${status}`}>{status}</span>
                    </div>
                    <span className="stage-name">{stage.name}</span>
                    <span className="stage-duration">~{stage.duration}</span>
                  </button>
                )
              })}
            </div>

            <div className="stage-inspector">
              <div className="inspector-meta">
                <span className="inspector-title">{selectedStage.name}</span>
                <span className="inspector-desc">{selectedStage.description}</span>
              </div>
              <code className="command-chip">$ {selectedStage.command}</code>
            </div>
          </div>
        </section>

        <section className="section lower-grid">
          <div className="features-grid">
            {FEATURES.map((feature) => (
              <article key={feature.title} className="feature-card">
                <div className="feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>

          <aside className="checklist-card">
            <div className="checklist-head">
              <h3>Pre-Deploy Checklist</h3>
              <span className="readiness-badge">
                {completedChecks}/{checklist.length} done
              </span>
            </div>

            <ul className="checklist-list">
              {checklist.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`checklist-item ${item.done ? 'done' : ''}`}
                    onClick={() => handleToggleChecklist(item.id)}
                    aria-pressed={item.done}
                  >
                    <span className="check-box" aria-hidden="true">
                      ✓
                    </span>
                    <span className="check-label">{item.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        </section>

        <footer className="footer">
          <span>Built with React 19 + Vite • Frontend Only</span>
          <div className="footer-tags">
            <span className="footer-tag">React 19</span>
            <span className="footer-tag">Vite 8</span>
            <span className="footer-tag">Vitest</span>
            <span className="footer-tag">GitHub Actions</span>
          </div>
        </footer>
      </main>
    </div>
  )
}

export default App
