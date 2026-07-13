import './index.css';
 
import { StrictMode, useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import type {
  PuzzleResponse,
  ProgressResponse,
  StreakResponse,
  LeaderboardResponse,
  FastestTodayResponse,
  ThemeOptionsResponse,
  VoteResponse,
} from '../shared/api';
import { PhaserTimer, type PhaserTimerHandle } from './PhaserTimer';
 
type Cell = [number, number];
type Screen = 'home' | 'game' | 'scoreboard';
type ScoreboardTab = 'fastest' | 'streaks' | 'achievements';
 
const FONT_DISPLAY = { fontFamily: "'Fraunces', serif" };
const FONT_MONO = { fontFamily: "'JetBrains Mono', monospace" };
const FOUND_GLOW = '0 0 10px 2px rgba(232,181,99,0.55)';
 
const THEME_BACKGROUNDS: Record<string, string> = {
  Animals: '#1A1B33',
  Movies: '#161830',
  Food: '#1E1A30',
  Space: '#11142E',
  Sports: '#181B36',
  Music: '#1C1830',
  Ocean: '#121C33',
  Technology: '#15172E',
};
 
const THEME_BACKGROUND_IMAGES: Record<string, string> = {
  Sports: '/sports-bg.jpg',
  Movies: '/movies-bg.jpg',
  Technology: '/technology-bg.jpg',
  Ocean: '/ocean-bg.jpg',
  Food:'/food-bg.jpg',
  Space:'/space-bg.jpg',
  Animals:'/animals-bg.jpg',
  Music:'/music-bg.jpg'
};
 
const THEME_EMOJIS: Record<string, string> = {
  Animals: '🐾',
  Movies: '🎬',
  Food: '🍕',
  Space: '🚀',
  Sports: '🏆',
  Music: '🎵',
  Ocean: '🌊',
  Technology: '💻',
};
 
const DEFAULT_BACKGROUND = '#14152B';
 
function getBackgroundStyle(theme: string) {
  const image = THEME_BACKGROUND_IMAGES[theme];
  const color = THEME_BACKGROUNDS[theme] ?? DEFAULT_BACKGROUND;
  if (image) {
    return {
      backgroundImage: `linear-gradient(rgba(20,21,43,0.78), rgba(20,21,43,0.78)), url('${image}')`,
      backgroundSize: 'cover',
      backgroundPosition: 'center center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'scroll',
      minHeight: '100vh',
      width: '100%',
    };
  }
  return { background: color, minHeight: '100vh', width: '100%' };
}
 
function cellKey(cell: Cell) {
  return `${cell[0]},${cell[1]}`;
}
 
function getLineCells(start: Cell, end: Cell): Cell[] | null {
  const dRow = end[0] - start[0];
  const dCol = end[1] - start[1];
  const isStraight = dRow === 0 || dCol === 0 || Math.abs(dRow) === Math.abs(dCol);
  if (!isStraight) return null;
  const steps = Math.max(Math.abs(dRow), Math.abs(dCol));
  const stepRow = dRow === 0 ? 0 : dRow / Math.abs(dRow);
  const stepCol = dCol === 0 ? 0 : dCol / Math.abs(dCol);
  const cells: Cell[] = [];
  for (let i = 0; i <= steps; i++) {
    cells.push([start[0] + stepRow * i, start[1] + stepCol * i]);
  }
  return cells;
}
 
function getAchievements(
  streak: number | null,
  fastestTime: number | null,
  totalSolves: number
): { emoji: string; title: string; description: string; unlocked: boolean }[] {
  return [
    {
      emoji: '🎯',
      title: 'First Hunt',
      description: 'Complete your first puzzle',
      unlocked: totalSolves >= 1,
    },
    {
      emoji: '🔥',
      title: 'On Fire',
      description: '3-day streak',
      unlocked: (streak ?? 0) >= 3,
    },
    {
      emoji: '⚡',
      title: 'Speed Finder',
      description: 'Solve in under 60 seconds',
      unlocked: fastestTime !== null && fastestTime < 60,
    },
    {
      emoji: '🏅',
      title: 'Dedicated Hunter',
      description: '7-day streak',
      unlocked: (streak ?? 0) >= 7,
    },
    {
      emoji: '💨',
      title: 'Lightning',
      description: 'Solve in under 30 seconds',
      unlocked: fastestTime !== null && fastestTime < 30,
    },
    {
      emoji: '📅',
      title: 'Word Veteran',
      description: '14-day streak',
      unlocked: (streak ?? 0) >= 14,
    },
  ];
}
 
export const App = () => {
  const [screen, setScreen] = useState<Screen>('home');
  const [grid, setGrid] = useState<string[][] | null>(null);
  const [theme, setTheme] = useState<string>('');
  const [words, setWords] = useState<{ word: string; found: boolean }[]>([]);
  const [loading, setLoading] = useState(true);
 
  const [dragStart, setDragStart] = useState<Cell | null>(null);
  const [dragCurrent, setDragCurrent] = useState<Cell | null>(null);
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const gridRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<PhaserTimerHandle>(null);
 
  const [streak, setStreak] = useState<number | null>(null);
  const [longestStreak, setLongestStreak] = useState<number | null>(null);
  const [wrongShake, setWrongShake] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [lastFinishTime, setLastFinishTime] = useState<number | null>(null);
  const [personalBest, setPersonalBest] = useState<number | null>(null);
 
  const [leaderboard, setLeaderboard] = useState<{ username: string; streak: number }[]>([]);
  const [fastestToday, setFastestToday] = useState<{ username: string; seconds: number }[]>([]);
  const [themeOptions, setThemeOptions] = useState<string[]>([]);
  const [votedFor, setVotedFor] = useState<string | null>(null);
  const [scoreboardTab, setScoreboardTab] = useState<ScoreboardTab>('fastest');
 
  function locateWordCells(grid: string[][], word: string): Cell[] {
    const size = grid.length;
    const directions: [number, number][] = [
      [0, 1], [1, 0], [1, 1], [1, -1],
      [0, -1], [-1, 0], [-1, -1], [-1, 1],
    ];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        for (const [dr, dc] of directions) {
          let matches = true;
          const cells: Cell[] = [];
          for (let i = 0; i < word.length; i++) {
            const rr = r + dr * i;
            const cc = c + dc * i;
            if (rr < 0 || rr >= size || cc < 0 || cc >= size || grid[rr]?.[cc] !== word[i]) {
              matches = false;
              break;
            }
            cells.push([rr, cc]);
          }
          if (matches) return cells;
        }
      }
    }
    return [];
  }
 
  function refreshExtras() {
    fetch('/api/leaderboard')
      .then((res) => res.json())
      .then((data: LeaderboardResponse) => setLeaderboard(data.entries))
      .catch(console.error);
 
    fetch('/api/fastest-today')
      .then((res) => res.json())
      .then((data: FastestTodayResponse) => setFastestToday(data.entries))
      .catch(console.error);
 
    fetch('/api/theme-options')
      .then((res) => res.json())
      .then((data: ThemeOptionsResponse) => {
        setThemeOptions(data.options);
        setVotedFor(data.votedFor);
      })
      .catch(console.error);
  }
 
  useEffect(() => {
    fetch('/api/puzzle')
      .then((res) => res.json())
      .then((puzzleData: PuzzleResponse) => {
        setGrid(puzzleData.grid);
        setTheme(puzzleData.theme);
 
        return fetch('/api/progress')
          .then((res) => res.json())
          .then((progressData: ProgressResponse) => {
            const found = new Set(progressData.foundWords);
            setWords(puzzleData.words.map((w) => ({ word: w, found: found.has(w) })));
 
            const allFoundCells = new Set<string>();
            for (const w of progressData.foundWords) {
              const cells = locateWordCells(puzzleData.grid, w);
              cells.forEach((cell) => allFoundCells.add(cellKey(cell)));
            }
            setFoundCells(allFoundCells);
 
            const alreadyDoneToday =
              puzzleData.words.length > 0 && puzzleData.words.every((w) => found.has(w));
 
            if (alreadyDoneToday) {
              refreshExtras();
              return fetch('/api/complete-puzzle', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
              })
                .then((res) => res.json())
                .then((streakData: StreakResponse) => {
                  setStreak(streakData.currentStreak);
                  setLongestStreak(streakData.longestStreak);
                });
            }
          });
      })
      .catch(console.error)
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const allFound = words.length > 0 && words.every((w) => w.found);
  const foundCount = words.filter((w) => w.found).length;
  const progressPercent = words.length > 0 ? (foundCount / words.length) * 100 : 0;
 
  const activeLine = dragStart && dragCurrent ? getLineCells(dragStart, dragCurrent) : null;
  const activeLineKeys = new Set(activeLine?.map(cellKey) ?? []);
 
  function triggerWrongShake() {
    timerRef.current?.shakeWrong();
    setWrongShake(true);
    setTimeout(() => setWrongShake(false), 400);
  }
 
  function finishSelection() {
    if (activeLine && grid) {
      const selectedWord = activeLine.map(([r, c]) => grid[r]?.[c] ?? '').join('');
      const reversed = selectedWord.split('').reverse().join('');
 
      const match = words.find(
        (w) => !w.found && (w.word === selectedWord || w.word === reversed)
      );
 
      if (match) {
        setFoundCells((prevCells) => {
          const next = new Set(prevCells);
          activeLine.forEach((cell) => next.add(cellKey(cell)));
          return next;
        });
 <div className="flex flex-col gap-3 w-full max-w-xs"></div>
        // Get screen positions of found cells
        const cellEls = activeLine.map(([r, c]) =>
          document.querySelector(`[data-row="${r}"][data-col="${c}"]`)
        );
        const positions = cellEls
          .filter((el): el is Element => el !== null)
          .map((el) => {
            const rect = el.getBoundingClientRect();
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
          });

        timerRef.current?.celebrateWordFound(theme, positions);
 
        fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ word: match.word }),
        }).catch(console.error);
 
        const updated = words.map((w) =>
          w.word === match.word ? { ...w, found: true } : w
        );
        setWords(updated);
 
        if (updated.every((w) => w.found)) {
          timerRef.current?.revealFinishTime();
          timerRef.current?.launchConfetti();
          const elapsed = timerRef.current?.getElapsedSeconds() ?? null;
          setLastFinishTime(elapsed);
          if (elapsed !== null && (personalBest === null || elapsed < personalBest)) {
            setPersonalBest(elapsed);
          }
 
          fetch('/api/complete-puzzle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(elapsed !== null ? { finishTimeSeconds: elapsed } : {}),
          })
            .then((res) => res.json())
            .then((streakData: StreakResponse) => {
              setStreak(streakData.currentStreak);
              setLongestStreak(streakData.longestStreak);
              refreshExtras();
              setShowCelebration(true);
            })
            .catch(console.error);
        }
      } else if (activeLine.length > 1) {
        triggerWrongShake();
      }
    }
    setDragStart(null);
    setDragCurrent(null);
  }

function shareResults() {
    const timeStr = lastFinishTime !== null
      ? `✅ Time: ${lastFinishTime.toFixed(1)}s`
      : '';
    const streakStr = streak !== null
      ? `✅ ${streak}-day streak 🔥`
      : '';
    const rank = fastestToday.findIndex(
      (e) => Math.abs(e.seconds - (lastFinishTime ?? -1)) < 0.1
    ) + 1;
    const rankStr = rank > 0
      ? `✅ Rank #${rank} today 🏆`
      : `✅ Rank #1 today 🏆`;

    const text = [
      `🔍 Daily WordSearch — ${theme} ${themeEmoji}`,
      ``,
      timeStr,
      streakStr,
      rankStr,
      ``,
      `Can you beat my time?`,
    ]
      .filter((line) => line !== undefined)
      .join('\n');

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(() => {
        setShareCopied(true);
        setTimeout(() => setShareCopied(false), 3000);
      });
    }
  }
 
  function castVote(themeName: string) {
    fetch('/api/vote-theme', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme: themeName }),
    })
      .then((res) => res.json())
      .then((data: VoteResponse) => {
        if (data.success) setVotedFor(data.votedFor);
      })
      .catch(console.error);
  }
 
  function cellFromPoint(x: number, y: number): Cell | null {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!el) return null;
    const r = el.getAttribute('data-row');
    const c = el.getAttribute('data-col');
    if (r === null || c === null) return null;
    return [parseInt(r), parseInt(c)];
  }
 
  const bgStyle = getBackgroundStyle(theme);
  const themeEmoji = THEME_EMOJIS[theme] ?? '🔍';
  const achievements = getAchievements(streak, personalBest, allFound ? 1 : 0);
 
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: DEFAULT_BACKGROUND }}>
        <div className="flex flex-col items-center gap-3">
          <span className="text-4xl animate-pulse">🔍</span>
          <p className="text-[#8B8FA8] text-base" style={FONT_DISPLAY}>
            Loading today's puzzle…
          </p>
        </div>
      </div>
    );
  }
 
  if (!grid) {
    return (
      <div className="flex items-center justify-center min-h-screen" style={{ background: DEFAULT_BACKGROUND }}>
        <p className="text-rose-400 text-lg">Couldn't load today's puzzle. Try refreshing.</p>
      </div>
    );
  }
 
  const gridSize = grid.length;
 
  return (
    <div className="min-h-screen transition-all duration-500" style={bgStyle}>
 
      {/* CELEBRATION OVERLAY */}
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4">
          <div className="bg-[#1B1D3D] rounded-2xl p-6 max-w-xs w-full text-center flex flex-col gap-3 border border-[#232552]">
            <span className="text-6xl">🏆</span>
            <h2 className="text-2xl font-bold text-[#F2EFE6]" style={FONT_DISPLAY}>
              Puzzle Complete!
            </h2>
            <p className="text-[#8B8FA8] text-sm">Theme: <span className="text-[#E8B563]">{theme}</span></p>
 
            {lastFinishTime !== null && (
              <div className="bg-[#232552] rounded-lg py-2 px-4">
                <p className="text-[#5FD0C0] text-xl font-bold" style={FONT_MONO}>
                  {lastFinishTime.toFixed(1)}s
                </p>
                <p className="text-[#5C6086] text-xs">your time</p>
              </div>
            )}
 
            {streak !== null && (
              <p className="text-[#E8B563] font-semibold text-sm">
                🔥 {streak}-day streak
                {longestStreak !== null && longestStreak > streak ? ` · best ${longestStreak}` : ''}
              </p>
            )}
 
<button
              onClick={shareResults}
              className="bg-[#232552] text-[#D7DAEF] font-medium py-2.5 rounded-lg border border-[#E8B563]"
            >
              {shareCopied ? '✅ Copied to clipboard!' : '📋 Copy & Share Results'}
            </button>

            <button
              onClick={() => {
                setShowCelebration(false);
                setScreen('scoreboard');
                setScoreboardTab('fastest');
              }}
              className="bg-[#E8B563] text-[#14152B] font-bold py-2.5 rounded-lg mt-1"
              style={FONT_DISPLAY}
            >
              View Scoreboard
            </button>
            <button
              onClick={() => {
                setShowCelebration(false);
                setScreen('home');
              }}
              className="text-[#8B8FA8] text-sm underline"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
 
      {/* HOME SCREEN */}
          {screen === 'home' && (
        <div className="flex flex-col items-center justify-center min-h-screen gap-6 px-6 py-10 select-none relative">

          {/* How to Play button */}
          <button
            onClick={() => setShowHowToPlay(true)}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#1B1D3D] border border-[#232552] text-[#8B8FA8] text-sm font-bold hover:bg-[#232552] transition-colors"
          >
            ?
          </button>

          {/* How to Play modal */}
          {showHowToPlay && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4"
              onClick={() => setShowHowToPlay(false)}
            >
              <div
                className="bg-[#1B1D3D] rounded-2xl p-6 max-w-xs w-full border border-[#232552] flex flex-col gap-4"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-[#F2EFE6]" style={FONT_DISPLAY}>
                    How to Play
                  </h2>
                  <button
                    onClick={() => setShowHowToPlay(false)}
                    className="text-[#8B8FA8] text-lg leading-none"
                  >
                    ✕
                  </button>
                </div>

<ul className="flex flex-col gap-2">
                  {[
                    'A new themed puzzle drops every day',
                    'Drag across letters to select a word',
                    'Find all 8 hidden words to complete the puzzle',
                    'Words can go in any direction - forwards, backwards, or diagonal',
                    'Your finish time is tracked - fastest solver wins the day',
                    'Solve daily to build your streak',
                    'Vote for tomorrow\'s theme after solving',
                  ].map((rule) => (
                    <li key={rule} className="flex items-start gap-2">
                      <span className="text-[#E8B563] flex-shrink-0 mt-0.5">•</span>
                      <p className="text-[#D7DAEF] text-sm leading-snug">{rule}</p>
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setShowHowToPlay(false)}
                  className="bg-[#E8B563] text-[#14152B] font-bold py-2 rounded-lg mt-1"
                  style={FONT_DISPLAY}
                >
                  Got it!
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-4xl font-bold text-[#F2EFE6]" style={FONT_DISPLAY}>
              Daily WordSearch
            </h1>
            <div className="flex items-center gap-2 bg-[#1B1D3D] px-3 py-1 rounded-full mt-1">
              <span className="text-[#E8B563] text-xs font-medium" style={FONT_MONO}>
                Today: {theme} 
              </span>
            </div>
          </div>
 
          {streak !== null && streak > 0 && (
            <p className="text-[#E8B563] font-semibold text-sm">
              ⚡ {streak}-day streak · best {longestStreak ?? streak}
            </p>
          )}
 
          {allFound && (
            <div className="bg-[#1B1D3D] border border-[#232552] rounded-lg px-4 py-2">
              <p className="text-[#5FD0C0] text-sm text-center">
                ✓ Solved today
                {lastFinishTime !== null ? ` in ${lastFinishTime.toFixed(1)}s` : ''}
              </p>
            </div>
          )}
 
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              onClick={() => setScreen('game')}
              className="bg-[#E8B563] text-[#14152B] font-bold text-lg py-3.5 rounded-xl w-full active:scale-95 transition-transform"
              style={{ ...FONT_DISPLAY, boxShadow: '0 0 20px 4px rgba(232,181,99,0.5), 0 0 40px 8px rgba(232,181,99,0.2)' }}
            >
              {allFound ? 'View Today\'s Puzzle' : 'Play Today\'s Puzzle'}
            </button>
            <button
              onClick={() => {
                setScreen('scoreboard');
                refreshExtras();
              }}
              className="bg-[#1B1D3D] text-[#D7DAEF] font-medium text-base py-3 rounded-xl w-full border border-[#232552] active:scale-95 transition-transform"
              style={{ boxShadow: '0 0 15px 3px rgba(95,208,192,0.3), 0 0 30px 6px rgba(95,208,192,0.1)' }}
            >
              🏆 Scoreboard
            </button>
          </div>
        </div>
      )}
 

      {/* GAME SCREEN */}
      {screen === 'game' && (
        <div
          className="flex flex-col items-center gap-4 py-6 px-4 pb-6 select-none min-h-screen"
          onMouseUp={finishSelection}
          onTouchEnd={finishSelection}
        >
          {/* Header */}
          <div className="flex items-center w-full max-w-sm">
            <button
              onClick={() => setScreen('home')}
              className="text-[#8B8FA8] text-sm mr-auto"
            >
              ← Home
            </button>
            <p className="text-[#E8B563] text-sm font-medium" style={FONT_MONO}>
              {theme} {themeEmoji}
            </p>
          </div>
 
          {streak !== null && (
            <p className="text-[#E8B563] text-xs font-semibold">
              🔥 {streak}-day streak
            </p>
          )}
 
          {/* Progress bar */}
          <div className="w-full max-w-sm">
            <div className="flex justify-between text-xs text-[#8B8FA8] mb-1">
              <span>Progress</span>
              <span style={FONT_MONO}>{foundCount} / {words.length}</span>
            </div>
            <div className="w-full h-2.5 bg-[#1B1D3D] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#E8B563] transition-all duration-300 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
 
          <PhaserTimer ref={timerRef} />

 
          {allFound && (
            <p className="text-sm font-medium text-[#5FD0C0]">Solved today ✓</p>
          )}
 
          {/* Grid */}
          <div
            ref={gridRef}
            className={`grid gap-[3px] touch-none p-2 bg-[#1B1D3D] rounded-xl ${wrongShake ? 'shake-effect' : ''}`}
            style={{ gridTemplateColumns: `repeat(${gridSize}, 2.4rem)` }}
            onTouchMove={(e) => {
              if (!dragStart) return;
              const touch = e.touches[0];
              const cell = touch ? cellFromPoint(touch.clientX, touch.clientY) : null;
              if (cell) setDragCurrent(cell);
            }}
          >
            {grid.map((row, r) =>
              row.map((letter, c) => {
                const key = cellKey([r, c]);
                const isFound = foundCells.has(key);
                const isActive = activeLineKeys.has(key);
                return (
                  <div
                    key={key}
                    data-row={r}
                    data-col={c}
                    onMouseDown={() => { setDragStart([r, c]); setDragCurrent([r, c]); }}
                    onMouseEnter={() => { if (dragStart) setDragCurrent([r, c]); }}
                    onTouchStart={() => { setDragStart([r, c]); setDragCurrent([r, c]); }}
                    style={{ ...FONT_MONO, boxShadow: isFound ? FOUND_GLOW : undefined }}
                    className={`flex items-center justify-center w-9 h-9 rounded-md font-bold text-base cursor-pointer transition-colors
                      ${isFound ? 'bg-[#E8B563] text-[#14152B]' : ''}
                      ${!isFound && isActive ? 'bg-[#5FD0C0] text-[#14152B]' : ''}
                      ${!isFound && !isActive ? 'bg-[#232552] text-[#D7DAEF]' : ''}
                    `}
                  >
                    {letter}
                  </div>
                );
              })
            )}
          </div>
 
          {/* Word list */}
          <div className="flex flex-wrap justify-center gap-2 mt-1 max-w-sm">
            {words.map((w) => (
              <span
                key={w.word}
                style={{
                  ...FONT_MONO,
                  textDecorationColor: '#E8B563',
                  textDecorationThickness: w.found ? '2px' : undefined,
                }}
                className={`px-3 py-1 rounded-md text-sm bg-[#1B1D3D] ${
                  w.found ? 'text-[#E8B563] line-through' : 'text-[#8B8FA8]'
                }`}
              >
                {w.word}
              </span>
            ))}
          </div>
        </div>
      )}
 
      {/* SCOREBOARD SCREEN */}
      {screen === 'scoreboard' && (
        <div className="flex flex-col items-center gap-4 py-6 px-4 min-h-screen">
          {/* Header */}
          <div className="flex items-center w-full max-w-sm">
            <button
              onClick={() => setScreen('home')}
              className="text-[#8B8FA8] text-sm mr-auto"
            >
              ← Home
            </button>
            <h1 className="text-xl font-bold text-[#F2EFE6]" style={FONT_DISPLAY}>
              Scoreboard
            </h1>
            <div className="ml-auto w-12" />
          </div>
 
          <div className="w-full max-w-sm">
            {/* Tabs */}
            <div className="flex gap-1 mb-3">
              {(['fastest', 'streaks', 'achievements'] as ScoreboardTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setScoreboardTab(tab)}
                  className={`flex-1 text-xs py-2 rounded-md transition-colors capitalize ${
                    scoreboardTab === tab
                      ? 'bg-[#E8B563] text-[#14152B] font-bold'
                      : 'bg-[#1B1D3D] text-[#8B8FA8]'
                  }`}
                >
                  {tab === 'fastest' && '⚡ Fastest'}
                  {tab === 'streaks' && '🔥 Streaks'}
                  {tab === 'achievements' && '🏅 Badges'}
                </button>
              ))}
            </div>
 
            <div className="bg-[#1B1D3D] rounded-xl p-3 flex flex-col gap-2">
              {/* Fastest Today */}
              {scoreboardTab === 'fastest' && (
                <>
                  <p className="text-[#8B8FA8] text-xs text-center mb-1">Today's fastest solvers</p>
                  {fastestToday.length === 0 && (
                    <p className="text-[#5C6086] text-sm text-center py-3">No times yet — be the first!</p>
                  )}
                  {fastestToday.map((entry, i) => (
                    <div
                      key={entry.username}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#232552]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[#E8B563] font-bold text-sm" style={FONT_MONO}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                        <span className="text-[#D7DAEF] text-sm">{entry.username}</span>
                      </div>
                      <span className="text-[#5FD0C0] font-bold text-sm" style={FONT_MONO}>
                        {entry.seconds.toFixed(1)}s
                      </span>
                    </div>
                  ))}
                </>
              )}
 
              {/* Streaks */}
              {scoreboardTab === 'streaks' && (
                <>
                  <p className="text-[#8B8FA8] text-xs text-center mb-1">Longest active streaks</p>
                  {leaderboard.length === 0 && (
                    <p className="text-[#5C6086] text-sm text-center py-3">No streaks yet — be the first!</p>
                  )}
                  {leaderboard.map((entry, i) => (
                    <div
                      key={entry.username}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#232552]"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[#E8B563] font-bold text-sm" style={FONT_MONO}>
                          {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                        </span>
                        <span className="text-[#D7DAEF] text-sm">{entry.username}</span>
                      </div>
                      <span className="text-[#E8B563] font-bold text-sm" style={FONT_MONO}>
                        {entry.streak}🔥
                      </span>
                    </div>
                  ))}
                </>
              )}
 
              {/* Achievements */}
              {scoreboardTab === 'achievements' && (
                <>
                  <p className="text-[#8B8FA8] text-xs text-center mb-1">Your badges</p>
                  {achievements.map((a) => (
                    <div
                      key={a.title}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg ${
                        a.unlocked ? 'bg-[#232552]' : 'bg-[#1a1c38] opacity-50'
                      }`}
                    >
                      
                      <div className="flex flex-col">
                        <span className={`text-sm font-semibold ${a.unlocked ? 'text-[#F2EFE6]' : 'text-[#5C6086]'}`}>
                          {a.title}
                        </span>
                        <span className="text-xs text-[#5C6086]">{a.description}</span>
                      </div>
                      {a.unlocked && <span className="ml-auto text-[#5FD0C0] text-xs">✓</span>}
                    </div>
                  ))}
                </>
              )}
            </div>
 
            {/* Vote section */}
            {themeOptions.length > 0 && (
              <div className="mt-4 bg-[#1B1D3D] rounded-xl p-3">
                <p className="text-[#8B8FA8] text-xs text-center mb-2">
                  🗳️ Vote for tomorrow's theme
                </p>
                {votedFor ? (
                  <p className="text-[#5FD0C0] text-sm text-center">You voted for {votedFor} ✓</p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {themeOptions.map((option) => (
                      <button
                        key={option}
                        onClick={() => castVote(option)}
                        className="bg-[#232552] hover:bg-[#E8B563] hover:text-[#14152B] text-[#D7DAEF] text-sm py-2 rounded-lg transition-colors"
                      >
                        {THEME_EMOJIS[option] ?? '🔍'} {option}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
 
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
 
 





