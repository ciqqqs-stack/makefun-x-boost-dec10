// Entry program for the make.fun "Boost make.fun's newest posts on X" bounty
// (Node 22, standard library only, no network).
//
// It validates POSTS.json — the 4 quote-post addresses this entry hands in —
// and copies it to /output/POSTS.json. The posts themselves are the entry:
// four quotes of make.fun's newest posts on X, all from one public account
// (@d7tjed), each carrying make.fun / @makefunai in its own words, and each
// make.fun post liked by that same account before submitting. Nothing this
// program writes is scored; the house reads POSTS.json from the repository
// and the posts from X.
//
// Round 2 note (2026-12-10): the round-1 entry was rejected on entry_link
// because the four posts carried the REFERRAL code jp78xf82 instead of a
// PLAY code. The bounty requires each post's own text to carry one of the
// account's play codes (makefun- + three words); a published post cannot be
// edited, so the four quotes were re-posted with play code
// makefun-gable-elder-clipper and POSTS.json now names the new addresses.
// A post's text is checked by the house on X, not by this program — this
// file only guarantees the handed-in addresses are well-formed, unique,
// and all from the same account.
//
// Run it locally the way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

const raw = readFileSync(POSTS_PATH, 'utf8');
const data = JSON.parse(raw) as unknown;
if (typeof data !== 'object' || data === null || !Array.isArray((data as { posts?: unknown }).posts)) {
  console.error('POSTS.json must be an object with a "posts" array');
  process.exit(1);
}

const posts = (data as { posts: unknown[] }).posts;
if (posts.length === 0 || posts.length > 4) {
  console.error(`POSTS.json must name 1 to 4 posts, found ${posts.length}`);
  process.exit(1);
}

for (const post of posts) {
  if (typeof post !== 'string' || !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)) {
    console.error(`POSTS.json holds a bad post address: ${String(post)}`);
    process.exit(1);
  }
}

// The bounty takes all posts from one X account, and one post per make.fun
// post: refuse a list that mixes accounts or names the same post twice.
const handles = new Set<string>();
const seen = new Set<string>();
for (const post of posts as string[]) {
  const handle = post.split('/')[3];
  if (seen.has(post)) {
    console.error(`POSTS.json names the same post twice: ${post}`);
    process.exit(1);
  }
  seen.add(post);
  handles.add(handle);
}
if (handles.size !== 1) {
  console.error(`POSTS.json mixes ${handles.size} X accounts, expected 1: ${[...handles].join(', ')}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(POSTS_PATH, join(OUTPUT_DIR, 'POSTS.json'));
