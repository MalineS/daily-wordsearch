import './index.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { context, requestExpandedMode } from '@devvit/web/client';

const FONT_DISPLAY = { fontFamily: "'Fraunces', serif" };

export const Splash = () => {
  const username = context.username ?? 'Hunter';

  return (
    <div
      className="flex flex-col justify-center items-center min-h-screen gap-6 px-6 select-none"
      style={{
        backgroundImage: `linear-gradient(rgba(20,21,43,0.72), rgba(20,21,43,0.72)), url('/splash-bg.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      {/* Logo area */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-5xl">🔍</span>
        <h1
          className="text-4xl font-bold text-[#F2EFE6] tracking-tight"
          style={FONT_DISPLAY}
        >
          Daily WordSearch
        </h1>
      </div>

      {/* Welcome message */}
      <div className="flex flex-col items-center gap-1">
        <p className="text-[#D7DAEF] text-base">
          Welcome back,{' '}
          <span className="text-[#E8B563] font-semibold">u/{username}</span>
        </p>
        <p className="text-[#5C6086] text-sm text-center">
          A new puzzle drops every day.{'\n'}How fast can you solve it?
        </p>
      </div>

      {/* Decorative divider */}
      <div className="w-16 h-[2px] bg-[#232552] rounded-full" />

      {/* Play button */}
      <button
        onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        className="bg-[#E8B563] text-[#14152B] font-bold text-lg px-10 py-3 rounded-full transition-all active:scale-95"
        style={FONT_DISPLAY}
      >
        Play Today's Puzzle
      </button>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
