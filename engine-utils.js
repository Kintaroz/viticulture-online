import { randomInt } from 'node:crypto';

export const STANDARD_BOT_DIFFICULTIES = {
  easy: { id: 'easy', label: 'ง่าย' },
  normal: { id: 'normal', label: 'ปกติ' },
  hard: { id: 'hard', label: 'ยาก' },
  master: { id: 'master', label: 'เซียน' },
};

export const STANDARD_BOT_DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'master'];

export function normalizeBotDifficulty(raw, fallback = 'hard') {
  const s = String(raw || '').trim().toLowerCase();
  return STANDARD_BOT_DIFFICULTIES[s] ? s : fallback;
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pushCappedLog(list, entry, max = 140) {
  list.unshift(entry);
  if (list.length > max) list.length = max;
}
