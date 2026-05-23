import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

type Player = 'X' | 'O'

type Cell = Player | null

const WINNING_LINES: ReadonlyArray<ReadonlyArray<number>> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

function getWinner(board: Cell[]) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line
    const v = board[a]
    if (v && v === board[b] && v === board[c]) {
      return { winner: v, line }
    }
  }
  return { winner: null as Player | null, line: null as ReadonlyArray<number> | null }
}

export default function TicTacToePage() {
  const [board, setBoard] = useState<Cell[]>(Array.from({ length: 9 }, () => null))
  const [currentPlayer, setCurrentPlayer] = useState<Player>('X')

  const result = useMemo(() => {
    const { winner, line } = getWinner(board)
    const isDraw = !winner && board.every((c) => c !== null)
    return { winner, line, isDraw }
  }, [board])

  function handleMove(index: number) {
    if (board[index] !== null) return
    if (result.winner || result.isDraw) return

    setBoard((prev) => {
      const next = prev.slice()
      next[index] = currentPlayer
      return next
    })

    setCurrentPlayer((p) => (p === 'X' ? 'O' : 'X'))
  }

  function resetGame() {
    setBoard(Array.from({ length: 9 }, () => null))
    setCurrentPlayer('X')
  }

  const status = result.winner
    ? `Winner: ${result.winner}`
    : result.isDraw
      ? 'Draw'
      : `Turn: ${currentPlayer}`

  return (
    <div className="min-h-full bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <header className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Tic Tac Toe</h1>
            <p className="mt-1 text-sm text-slate-300">Two-player turns, winner/draw detection, reset.</p>
          </div>
          <Link to="/" className="rounded-lg border border-slate-800 px-3 py-2 text-sm text-slate-200 hover:border-slate-700 hover:bg-slate-900/40">
            ← Home
          </Link>
        </header>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div
                  className={`h-2.5 w-2.5 rounded-full ${
                    result.winner
                      ? 'bg-emerald-500'
                      : result.isDraw
                        ? 'bg-amber-400'
                        : currentPlayer === 'X'
                          ? 'bg-sky-400'
                          : 'bg-fuchsia-400'
                  }`}
                />
                <div className="text-sm font-semibold">{status}</div>
              </div>
              <button
                type="button"
                onClick={resetGame}
                className="rounded-lg border border-slate-700 bg-slate-900/40 px-4 py-2 text-sm font-semibold text-slate-200 hover:border-slate-600 hover:bg-slate-900/70"
              >
                Reset
              </button>
            </div>

            <div className="mt-6 mx-auto w-full max-w-sm">
              <div className="grid grid-cols-3 gap-3">
                {board.map((cell, i) => {
                  const isWinning = result.line ? result.line.includes(i) : false
                  const isDisabled = cell !== null || !!result.winner || result.isDraw

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleMove(i)}
                      disabled={isDisabled}
                      className={`aspect-square rounded-xl border text-4xl font-bold tracking-tight transition sm:text-5xl ${
                        isWinning
                          ? 'border-emerald-600 bg-emerald-950/30 text-emerald-200'
                          : 'border-slate-700 bg-slate-950/40 text-slate-100 hover:border-slate-500'
                      } disabled:cursor-not-allowed disabled:opacity-80`}
                      aria-label={`Cell ${i + 1}`}
                    >
                      {cell ?? ''}
                    </button>
                  )
                })}
              </div>
            </div>
          </section>

          <aside className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
            <h2 className="text-lg font-semibold">How to play</h2>
            <div className="mt-3 space-y-2 text-sm text-slate-300">
              <p>Players alternate placing X and O.</p>
              <p>First to get three in a row wins.</p>
              <p>If the board fills with no winner, it’s a draw.</p>
            </div>

            <div className="mt-6 rounded-xl bg-slate-950/40 p-4">
              <div className="text-xs text-slate-400">Current player</div>
              <div className="mt-1 flex items-center gap-2">
                <div className={`h-2.5 w-2.5 rounded-full ${currentPlayer === 'X' ? 'bg-sky-400' : 'bg-fuchsia-400'}`} />
                <div className="text-sm font-semibold">{currentPlayer}</div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
