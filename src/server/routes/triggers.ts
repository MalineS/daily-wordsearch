import { Hono } from 'hono';
import type { OnAppInstallRequest, TriggerResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost, createDailyPost } from '../core/post';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  try {
    const post = await createPost();
    const input = await c.req.json<OnAppInstallRequest>();

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Post created in subreddit ${context.subredditName} with id ${post.id} (trigger: ${input.type})`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: 'Failed to create post',
      },
      400
    );
  }
});

triggers.post('/on-app-changed', async (c) => {
  return c.json<TriggerResponse>({ status: 'success', message: 'ok' }, 200);
});

triggers.post('/daily-post', async (c) => {
  try {
    const post = await createDailyPost();
    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Daily post created with id ${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating daily post: ${error}`);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: 'Failed to create daily post',
      },
      400
    );
  }
});