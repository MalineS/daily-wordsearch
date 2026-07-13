import { reddit, redis } from '@devvit/web/server';
import { getTodayDateString, buildTodaysPuzzle } from './puzzle';

export const createPost = async () => {
  return await reddit.submitCustomPost({
    title: 'daily-wordsearch',
  });
};

export const createDailyPost = async () => {
  const dateStr = getTodayDateString();

  // Prevent duplicate posts on the same day
  const alreadyPostedKey = `daily-post-created:${dateStr}`;
  const alreadyPosted = await redis.get(alreadyPostedKey);
  if (alreadyPosted) {
    throw new Error(`Daily post already created for ${dateStr}`);
  }

  const puzzle = buildTodaysPuzzle(dateStr);
  const post = await reddit.submitCustomPost({
    title: `🔍 Daily WordSearch — ${puzzle.theme} — ${dateStr}`,
  });

  // Mark today as posted
  await redis.set(alreadyPostedKey, post.id);

  return post;
};
