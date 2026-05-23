
import { Link } from 'react-router-dom'

function App() {
  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">React Mini Apps</h1>
          <p className="max-w-2xl text-slate-300">Pick an app to open.</p>
        </header>

        <main className="mt-10 grid gap-6 sm:grid-cols-2">
          <Link
            to="/stopwatch-timer"
            className="group rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition hover:border-slate-700 hover:bg-slate-900/60"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Stopwatch + Timer</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Start/pause/reset, custom timer input, clear time display.
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition group-hover:border-slate-600">
                Open
              </span>
            </div>
          </Link>

          <Link
            to="/tic-tac-toe"
            className="group rounded-2xl border border-slate-800 bg-slate-900/40 p-6 transition hover:border-slate-700 hover:bg-slate-900/60"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold">Tic Tac Toe</h2>
                <p className="mt-2 text-sm text-slate-300">3×3 board, turns, win/draw detection, reset.</p>
              </div>
              <span className="shrink-0 rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300 transition group-hover:border-slate-600">
                Play
              </span>
            </div>
          </Link>
        </main>

        <footer className="mt-10 text-xs text-slate-500">Built with React + Vite + Tailwind.</footer>
      </div>
    </div>
  )
}

export default App
