export type InitResponse = {
  type: 'init';
  postId: string;
  count: number;
  username: string;
};

export type IncrementResponse = {
  type: 'increment';
  postId: string;
  count: number;
};

export type DecrementResponse = {
  type: 'decrement';
  postId: string;
  count: number;
};

export type PuzzleResponse = {
  type: 'puzzle';
  date: string;
  theme: string;
  grid: string[][];
  words: string[];
};

export type ProgressResponse = {
  type: 'progress';
  foundWords: string[];
};

export type SaveProgressResponse = {
  type: 'save-progress';
  foundWords: string[];
};

export type StreakResponse = {
  type: 'streak';
  currentStreak: number;
  longestStreak: number;
};

export type LeaderboardResponse = {
  type: 'leaderboard';
  entries: { username: string; streak: number }[];
};

export type FastestTodayResponse = {
  type: 'fastest-today';
  entries: { username: string; seconds: number }[];
};

export type ThemeOptionsResponse = {
  type: 'theme-options';
  options: string[];
  alreadyVoted: boolean;
  votedFor: string | null;
};

export type VoteResponse = {
  type: 'vote';
  success: boolean;
  votedFor: string;
};