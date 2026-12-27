import { GAME_ITEMS } from './games.js';
import { STORY_ITEMS } from './stories.js';
import { STICKER_BOOK_ITEMS } from './sticker-books.js';

export * from './taxonomy.js';
export { GAME_ITEMS, STORY_ITEMS, STICKER_BOOK_ITEMS };

export const CONTENT_ITEMS = [
  ...GAME_ITEMS,
  ...STORY_ITEMS,
  ...STICKER_BOOK_ITEMS,
];
