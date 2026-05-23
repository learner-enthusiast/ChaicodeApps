import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

function clampInt(value: number, min: number, max: number) {
  if (Number.isNaN(value)) return min
  return Math.min(max, Math.max(min, Math.trunc(value)))
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function formatStopwatch(ms: number) {
  const totalCentiseconds = Math.floor(ms / 10)
  const cs = totalCentiseconds % 100
  const totalSeconds = Math.floor(totalCentiseconds / 100)
  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const hours = Math.floor(totalMinutes / 60)

  const hh = hours > 0 ? `${pad2(hours)}:` : ''
  return `${hh}${pad2(minutes)}:${pad2(seconds)}.${pad2(cs)}`
}

function formatTimer(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000)
  const seconds = totalSeconds % 60
  const totalMinutes = Math.floor(totalSeconds / 60)
  const minutes = totalMinutes % 60
  const hours = Math.floor(totalMinutes / 60)
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`
}

export default function StopwatchTimerPage() {
  // Stopwatch
  const [stopwatchRunning, setStopwatchRunning] = useState(false)
  const [stopwatchMs, setStopwatchMs] = useState(0)
  const stopwatchStartRef = useRef<number | null>(null)
  const stopwatchBaseRef = useRef(0)

  useEffect(() => {
    if (!stopwatchRunning) return
    if (stopwatchStartRef.current === null) stopwatchStartRef.current = Date.now()

    const id = window.setInterval(() => {
      const start = stopwatchStartRef.current
      if (start === null) return
      const next = stopwatchBaseRef.current + (Date.now() - start)
      setStopwatchMs(next)
    }, 25)

    return () => window.clearInterval(id)
  }, [stopwatchRunning])

  function startStopwatch() {
    if (stopwatchRunning) return
    stopwatchStartRef.current = Date.now()
    setStopwatchRunning(true)
  }

  function pauseStopwatch() {
    if (!stopwatchRunning) return
    const start = stopwatchStartRef.current
    if (start !== null) {
      stopwatchBaseRef.current = stopwatchBaseRef.current + (Date.now() - start)
      setStopwatchMs(stopwatchBaseRef.current)
    }
    stopwatchStartRef.current = null
    setStopwatchRunning(false)
  }

  function resetStopwatch() {
    stopwatchStartRef.current = null
    stopwatchBaseRef.current = 0
    setStopwatchMs(0)
    setStopwatchRunning(false)
  }

  // Timer
  const [timerRunning, setTimerRunning] = useState(false)
  const [timerTotalMs, setTimerTotalMs] = useState(5 * 60 * 1000)
  const [timerRemainingMs, setTimerRemainingMs] = useState(5 * 60 * 1000)

  const timerStartRef = useRef<number | null>(null)
  const timerRemainingAtStartRef = useRef<number>(5 * 60 * 1000)

  const [inputHours, setInputHours] = useState(0)
  const [inputMinutes, setInputMinutes] = useState(5)
  const [inputSeconds, setInputSeconds] = useState(0)

  const computedInputMs = useMemo(() => {
    const h = clampInt(inputHours, 0, 99)
    const m = clampInt(inputMinutes, 0, 59)
    const s = clampInt(inputSeconds, 0, 59)
    return (h * 3600 + m * 60 + s) * 1000
  }, [inputHours, inputMinutes, inputSeconds])

  useEffect(() => {
    if (!timerRunning) return
    if (timerStartRef.current === null) timerStartRef.current = Date.now()

    const id = window.setInterval(() => {
      const start = timerStartRef.current
      if (start === null) return

      const elapsed = Date.now() - start
      const next = Math.max(0, timerRemainingAtStartRef.current - elapsed)
      setTimerRemainingMs(next)

      if (next === 0) {
        timerStartRef.current = null
        setTimerRunning(false)
      }
    }, 100)

    return () => window.clearInterval(id)
  }, [timerRunning])

  function applyTimerInput() {
    const nextTotal = computedInputMs
    setTimerRunning(false)
    timerStartRef.current = null
    timerRemainingAtStartRef.current = nextTotal
    setTimerTotalMs(nextTotal)
    setTimerRemainingMs(nextTotal)
  }

  function startTimer() {
    if (timerRunning) return
    const startRemaining = timerRemainingMs > 0 ? timerRemainingMs : timerTotalMs
    timerRemainingAtStartRef.current = startRemaining
    timerStartRef.current = Date.now()
    setTimerRemainingMs(startRemaining)
    setTimerRunning(true)
  }

  function pauseTimer() {
    if (!timerRunning) return
    const start = timerStartRef.current
    if (start !== null) {
      const elapsed = Date.now() - start
      const next = Math.max(0, timerRemainingAtStartRef.current - elapsed)
      setTimerRemainingMs(next)
    }
    timerStartRef.current = null
    setTimerRunning(false)
  }

  function resetTimer() {
    setTimerRunning(false)
    timerStartRef.current = null
    timerRemainingAtStartRef.current = timerTotalMs
    setTimerRemainingMs(timerTotalMs)
  }

  const timerProgress = timerTotalMs <= 0 ? 0 : (timerTotalMs - timerRemainingMs) / timerTotalMs
  const timerPercent = Math.round(clampInt(timerProgress * 100, 0, 100))

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Stopwatch + Timer</h1>
            <p className="mt-1 text-sm text-slate-300">Clean controls, accurate time handling, responsive layout.</p>
          </div>
          <Link to="/" className="rounded-lg border border-slate-800 px-3 py-2 text-sm text-slate-200 hover:border-slate-700 hover:bg-slate-900/40">
            ← Home
          </Link>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {/* Stopwatch */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Stopwatch</h2>
              <span className={`rounded-full border px-3 py-1 text-xs ${stopwatchRunning ? 'border-emerald-700/60 text-emerald-200' : 'border-slate-700 text-slate-300'}`}>
                {stopwatchRunning ? 'Running' : 'Paused'}
              </span>
            </div>

            <div className="mt-6 rounded-xl bg-slate-950/60 p-5 text-center">
              <div className="font-mono text-4xl tracking-tight sm:text-5xl">{formatStopwatch(stopwatchMs)}</div>
              <div className="mt-2 text-xs text-slate-400">Format: (HH:)MM:SS.CS</div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={startStopwatch}
                disabled={stopwatchRunning}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Start
              </button>
              <button
                type="button"
                onClick={pauseStopwatch}
                disabled={!stopwatchRunning}
                className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Pause
              </button>
              <button
                type="button"
                onClick={resetStopwatch}
                className="rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-900/70"
              >
                Reset
              </button>
            </div>
          </section>

          {/* Timer */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Timer</h2>
              <span className={`rounded-full border px-3 py-1 text-xs ${timerRunning ? 'border-emerald-700/60 text-emerald-200' : 'border-slate-700 text-slate-300'}`}>
                {timerRunning ? 'Running' : 'Paused'}
              </span>
            </div>

            <div className="mt-6 rounded-xl bg-slate-950/60 p-5 text-center">
              <div className="font-mono text-4xl tracking-tight sm:text-5xl">{formatTimer(timerRemainingMs)}</div>
              <div className="mt-2 flex items-center justify-center gap-3 text-xs text-slate-400">
                <span>{timerPercent}%</span>
                <span aria-hidden="true">•</span>
                <span>Total: {formatTimer(timerTotalMs)}</span>
              </div>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="h-full bg-emerald-500" style={{ width: `${timerPercent}%` }} />
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              <div className="grid grid-cols-3 gap-3">
                <label className="grid gap-1">
                  <span className="text-xs text-slate-300">Hours</span>
                  <input
                    inputMode="numeric"
                    type="number"
                    min={0}
                    max={99}
                    value={inputHours}
                    disabled={timerRunning}
                    onChange={(e) => setInputHours(clampInt(Number(e.target.value), 0, 99))}
                    className="h-10 rounded-lg border border-slate-700 bg-slate-950/40 px-3 text-sm text-slate-100 outline-none focus:border-slate-500 disabled:opacity-60"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-slate-300">Minutes</span>
                  <input
                    inputMode="numeric"
                    type="number"
                    min={0}
                    max={59}
                    value={inputMinutes}
                    disabled={timerRunning}
                    onChange={(e) => setInputMinutes(clampInt(Number(e.target.value), 0, 59))}
                    className="h-10 rounded-lg border border-slate-700 bg-slate-950/40 px-3 text-sm text-slate-100 outline-none focus:border-slate-500 disabled:opacity-60"
                  />
                </label>
                <label className="grid gap-1">
                  <span className="text-xs text-slate-300">Seconds</span>
                  <input
                    inputMode="numeric"
                    type="number"
                    min={0}
                    max={59}
                    value={inputSeconds}
                    disabled={timerRunning}
                    onChange={(e) => setInputSeconds(clampInt(Number(e.target.value), 0, 59))}
                    className="h-10 rounded-lg border border-slate-700 bg-slate-950/40 px-3 text-sm text-slate-100 outline-none focus:border-slate-500 disabled:opacity-60"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={applyTimerInput}
                  disabled={timerRunning || computedInputMs <= 0}
                  className="rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-900/70 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Apply time
                </button>
                <div className="text-xs text-slate-400">Input: {formatTimer(computedInputMs)}</div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  type="button"
                  onClick={startTimer}
                  disabled={timerRunning || timerTotalMs <= 0}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Start
                </button>
                <button
                  type="button"
                  onClick={pauseTimer}
                  disabled={!timerRunning}
                  className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Pause
                </button>
                <button
                  type="button"
                  onClick={resetTimer}
                  className="rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-900/70"
                >
                  Reset
                </button>
              </div>

              {timerRemainingMs === 0 && !timerRunning ? (
                <div className="rounded-lg border border-emerald-800/40 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-200">
                  Time’s up.
                </div>
              ) : null}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
