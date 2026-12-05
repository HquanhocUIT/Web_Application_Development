import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import test from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import Profile from '../models/Profile.js';
import Swipe from '../models/Swipe.js';

test('API routes validate swipe input and read, record, and undo history through models', async (context) => {
  const profiles = [
    { _id: 'profile-1', slug: 'maya', name: 'Maya', order: 0 },
    { _id: 'profile-2', slug: 'leo', name: 'Leo', order: 1 },
  ];
  const records = [];
  let nextId = 1;
  const originalProfileFind = Profile.find;
  const originalProfileFindOne = Profile.findOne;
  const originalSwipeCreate = Swipe.create;
  const originalSwipeFind = Swipe.find;
  const originalSwipeFindOne = Swipe.findOne;
  const originalSwipeDeleteOne = Swipe.deleteOne;

  Profile.find = () => ({ lean: async () => profiles });
  Profile.findOne = (filter) => ({
    select: () => ({ lean: async () => profiles.find((profile) => profile.slug === filter.slug) ?? null }),
  });
  Swipe.create = async ({ profile, action }) => {
    const record = {
      _id: `swipe-${nextId++}`,
      profile: profiles.find((item) => item._id === profile),
      action,
      createdAt: new Date(),
    };
    records.push(record);
    return { id: record._id, action: record.action, createdAt: record.createdAt };
  };
  Swipe.find = () => ({
    sort: () => ({
      populate: () => ({
        lean: async () => [...records].sort((a, b) => a.createdAt - b.createdAt),
      }),
    }),
  });
  Swipe.findOne = () => ({
    sort: async () => [...records].sort((a, b) => b.createdAt - a.createdAt)[0] ?? null,
  });
  Swipe.deleteOne = async ({ _id }) => {
    const index = records.findIndex((record) => record._id === _id);
    if (index >= 0) records.splice(index, 1);
  };

  context.after(() => {
    Profile.find = originalProfileFind;
    Profile.findOne = originalProfileFindOne;
    Swipe.create = originalSwipeCreate;
    Swipe.find = originalSwipeFind;
    Swipe.findOne = originalSwipeFindOne;
    Swipe.deleteOne = originalSwipeDeleteOne;
  });

  const server = createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  context.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}/api`;

  const profileResponse = await fetch(`${baseUrl}/profiles`);
  assert.equal(profileResponse.status, 200);
  assert.deepEqual((await profileResponse.json()).profiles.map((profile) => profile.slug), ['maya', 'leo']);

  const invalidResponse = await fetch(`${baseUrl}/swipe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId: 'maya', action: 'MAYBE' }),
  });
  assert.equal(invalidResponse.status, 400);

  const unknownProfileResponse = await fetch(`${baseUrl}/swipe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId: 'not-in-deck', action: 'LIKE' }),
  });
  assert.equal(unknownProfileResponse.status, 404);

  const swipeResponse = await fetch(`${baseUrl}/swipe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ profileId: 'maya', action: 'LIKE' }),
  });
  assert.equal(swipeResponse.status, 201);
  assert.equal((await swipeResponse.json()).swipe.profileId, 'maya');

  const historyResponse = await fetch(`${baseUrl}/swipe/history`);
  const { history } = await historyResponse.json();
  assert.equal(history.length, 1);
  assert.equal(history[0].action, 'LIKE');

  const undoResponse = await fetch(`${baseUrl}/swipe/history/last`, { method: 'DELETE' });
  assert.equal((await undoResponse.json()).removed.id, 'swipe-1');
  assert.equal(records.length, 0);

  const emptyUndoResponse = await fetch(`${baseUrl}/swipe/history/last`, { method: 'DELETE' });
  assert.deepEqual(await emptyUndoResponse.json(), { removed: null });
});

test('Mongoose models reject invalid profile fields and swipe actions', () => {
  const invalidProfile = new Profile({ slug: 'Not a slug', name: '', age: 17 });
  const profileError = invalidProfile.validateSync();
  assert.ok(profileError.errors.slug);
  assert.ok(profileError.errors.age);
  assert.ok(profileError.errors.location);

  const invalidSwipe = new Swipe({
    profile: new mongoose.Types.ObjectId(),
    action: 'MAYBE',
  });
  assert.ok(invalidSwipe.validateSync().errors.action);
});
