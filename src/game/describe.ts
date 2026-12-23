import type { Move } from 'chess.js';

const names = { p: 'Пешка', n: 'Кон', b: 'Офицер', r: 'Топ', q: 'Дама', k: 'Цар' };

export function describe(move: Move) {
  const path = move.from + ' → ' + move.to;
  if (move.isKingsideCastle()) return 'Къса рокада · ' + path + ' и топ h → f';
  if (move.isQueensideCastle()) return 'Дълга рокада · ' + path + ' и топ a → d';
  let text = names[move.piece] + ' ' + path;
  if (move.captured) text += ' · взема ' + names[move.captured].toLowerCase();
  // При вземане в движение пешката изчезва от съседното поле.
  if (move.isEnPassant()) text += ' на ' + move.to[0] + move.from[1];
  if (move.promotion) text += ' · избери ' + names[move.promotion].toLowerCase();
  if (move.san.endsWith('#')) text += ' · мат';
  else if (move.san.endsWith('+')) text += ' · шах';
  return text;
}
