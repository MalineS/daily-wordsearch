import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import {
  buildTodaysPuzzle,
  getTodayDateString,
  getYesterdayDateString,
  getTomorrowDateString,
  getDailyThemeOptions,
  type PuzzleData,
} from '../core/puzzle';
import type {
  DecrementResponse,
  IncrementResponse,
  InitResponse,
  PuzzleResponse,
  ProgressResponse,
  SaveProgressResponse,
  StreakResponse,
  LeaderboardResponse,
  ThemeOptionsResponse,
  VoteResponse,
  FastestTodayResponse,
} from '../../shared/api';
 
type ErrorResponse = {
  status: 'error';
  message: string;
};
 
export const api = new Hono();
 
api.get('/init', async (c) => {
  const { postId } = context;
 
  if (!postId) {
    return c.json<ErrorResponse>(
      { status: 'error', message: 'postId is required but missing from context' },
      400
    );
  }
 
  try {
    const [count, username] = await Promise.all([
      redis.get('count'),
      reddit.getCurrentUsername(),
    ]);
 
    return c.json<InitResponse>({
      type: 'init',
      postId,
      count: count ? parseInt(count) : 0,
      username: username ?? 'anonymous',
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return c.json<ErrorResponse>({ status: 'error', message: msg }, 400);
  }
});
 
api.post('/increment', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  const count = await redis.incrBy('count', 1);
  return c.json<IncrementResponse>({ count, postId, type: 'increment' });
});
 
api.post('/decrement', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId is required' }, 400);
  }
  const count = await redis.incrBy('count', -1);
  return c.json<DecrementResponse>({ count, postId, type: 'decrement' });
});
 
api.get('/puzzle', async (c) => {
  const dateStr = getTodayDateString();
  const cacheKey = `puzzle:${dateStr}`;
 
  const cached = await redis.get(cacheKey);
  let puzzle: PuzzleData;
 
  if (cached) {
    puzzle = JSON.parse(cached) as PuzzleData;
  } else {
    const winningThemeKey = `winning-theme:${dateStr}`;
    const winningTheme = await redis.get(winningThemeKey);
 
    if (!winningTheme) {
      const votesRaw = await redis.get(`votes:${dateStr}`);
      if (votesRaw) {
        const votes = JSON.parse(votesRaw) as Record<string, number>;
        const entries = Object.entries(votes);
        if (entries.length > 0) {
          entries.sort((a, b) => b[1] - a[1]);
          const winner = entries[0];
          if (winner) {
            await redis.set(winningThemeKey, winner[0]);
          }
        }
      }
    }
 
    const theme = await redis.get(winningThemeKey);
    puzzle = buildTodaysPuzzle(dateStr, theme ?? undefined);
    await redis.set(cacheKey, JSON.stringify(puzzle));
  }
 
  return c.json<PuzzleResponse>({ type: 'puzzle', ...puzzle });
});
 
api.get('/progress', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const dateStr = getTodayDateString();
  const stored = await redis.get(`progress:${dateStr}:${username}`);
  const foundWords: string[] = stored ? (JSON.parse(stored) as string[]) : [];
  return c.json<ProgressResponse>({ type: 'progress', foundWords });
});
 
api.post('/progress', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const dateStr = getTodayDateString();
  const key = `progress:${dateStr}:${username}`;
  const body = await c.req.json<{ word: string }>();
  const stored = await redis.get(key);
  const foundWords: string[] = stored ? (JSON.parse(stored) as string[]) : [];
  if (!foundWords.includes(body.word)) {
    foundWords.push(body.word);
    await redis.set(key, JSON.stringify(foundWords));
  }
  return c.json<SaveProgressResponse>({ type: 'save-progress', foundWords });
});
 
api.post('/complete-puzzle', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const dateStr = getTodayDateString();
  const yesterdayStr = getYesterdayDateString(dateStr);
 
  const body = await c.req.json<{ finishTimeSeconds?: number }>().catch(() => ({} as { finishTimeSeconds?: number }));
  const finishTimeSeconds = typeof body.finishTimeSeconds === 'number' ? body.finishTimeSeconds : undefined;
 
  const streakKey = `streak:${username}`;
  const lastCompletedKey = `last-completed:${username}`;
  const lastCompleted = await redis.get(lastCompletedKey);
  const storedStreak = await redis.get(streakKey);
  let currentStreak = storedStreak ? parseInt(storedStreak) : 0;
 
  if (lastCompleted !== dateStr) {
    currentStreak = lastCompleted === yesterdayStr ? currentStreak + 1 : 1;
    await redis.set(streakKey, currentStreak.toString());
    await redis.set(lastCompletedKey, dateStr);
  }
 
  const longestKey = `longest-streak:${username}`;
  const storedLongest = await redis.get(longestKey);
  const longestStreak = Math.max(storedLongest ? parseInt(storedLongest) : 0, currentStreak);
  await redis.set(longestKey, longestStreak.toString());
 
  const leaderboardRaw = await redis.get('leaderboard');
  const leaderboardList: { username: string; streak: number }[] = leaderboardRaw
    ? (JSON.parse(leaderboardRaw) as { username: string; streak: number }[])
    : [];
 
  const existingIndex = leaderboardList.findIndex((e) => e.username === username);
  if (existingIndex >= 0) {
    const entry = leaderboardList[existingIndex];
    if (entry) entry.streak = currentStreak;
  } else {
    leaderboardList.push({ username, streak: currentStreak });
  }
  await redis.set('leaderboard', JSON.stringify(leaderboardList));
 
  if (finishTimeSeconds !== undefined) {
    const fastestKey = `fastest:${dateStr}`;
    const fastestRaw = await redis.get(fastestKey);
    const fastestList: { username: string; seconds: number }[] = fastestRaw
      ? (JSON.parse(fastestRaw) as { username: string; seconds: number }[])
      : [];
 
    const currentFastest = fastestList.length > 0
      ? Math.min(...fastestList.map((e) => e.seconds))
      : Infinity;
 
    const isNewFastest = finishTimeSeconds < currentFastest;
 
    const existingFastestIndex = fastestList.findIndex((e) => e.username === username);
    if (existingFastestIndex >= 0) {
      const entry = fastestList[existingFastestIndex];
      if (entry && finishTimeSeconds < entry.seconds) {
        entry.seconds = finishTimeSeconds;
      }
    } else {
      fastestList.push({ username, seconds: finishTimeSeconds });
    }
    await redis.set(fastestKey, JSON.stringify(fastestList));
 
    if (isNewFastest) {
      try {
        const { postId } = context;
        if (postId) {
          await reddit.submitComment({
            id: postId,
            text: `🏆 New fastest time! **u/${username}** just solved today's puzzle in **${finishTimeSeconds.toFixed(1)}s** — can you beat it?`,
          });
        }
      } catch (err) {
        console.error('Failed to post shoutout comment:', err);
      }
    }
  }
 
  return c.json<StreakResponse>({ type: 'streak', currentStreak, longestStreak });
});
 
api.get('/leaderboard', async (c) => {
  const raw = await redis.get('leaderboard');
  const list: { username: string; streak: number }[] = raw
    ? (JSON.parse(raw) as { username: string; streak: number }[])
    : [];
  const sorted = [...list].sort((a, b) => b.streak - a.streak).slice(0, 10);
  return c.json<LeaderboardResponse>({ type: 'leaderboard', entries: sorted });
});
 
api.get('/fastest-today', async (c) => {
  const dateStr = getTodayDateString();
  const raw = await redis.get(`fastest:${dateStr}`);
  const list: { username: string; seconds: number }[] = raw
    ? (JSON.parse(raw) as { username: string; seconds: number }[])
    : [];
  const sorted = [...list].sort((a, b) => a.seconds - b.seconds).slice(0, 10);
  return c.json<FastestTodayResponse>({ type: 'fastest-today', entries: sorted });
});
 
api.get('/theme-options', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const dateStr = getTodayDateString();
  const tomorrowStr = getTomorrowDateString(dateStr);
  const options = getDailyThemeOptions(tomorrowStr);
  const votedFor = await redis.get(`voted:${tomorrowStr}:${username}`);
  return c.json<ThemeOptionsResponse>({
    type: 'theme-options',
    options,
    alreadyVoted: !!votedFor,
    votedFor: votedFor ?? null,
  });
});
 
api.post('/vote-theme', async (c) => {
  const username = (await reddit.getCurrentUsername()) ?? 'anonymous';
  const dateStr = getTodayDateString();
  const tomorrowStr = getTomorrowDateString(dateStr);
  const validOptions = getDailyThemeOptions(tomorrowStr);
  const body = await c.req.json<{ theme: string }>();
 
  if (!validOptions.includes(body.theme)) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Invalid theme' }, 400);
  }
 
  const votedKey = `voted:${tomorrowStr}:${username}`;
  const alreadyVoted = await redis.get(votedKey);
 
  if (!alreadyVoted) {
    const votesKey = `votes:${tomorrowStr}`;
    const votesRaw = await redis.get(votesKey);
    const votes: Record<string, number> = votesRaw
      ? (JSON.parse(votesRaw) as Record<string, number>)
      : {};
    votes[body.theme] = (votes[body.theme] ?? 0) + 1;
    await redis.set(votesKey, JSON.stringify(votes));
    await redis.set(votedKey, body.theme);
  }
 
  return c.json<VoteResponse>({ type: 'vote', success: true, votedFor: body.theme });
});
 