import type { Chess, Move } from 'chess.js';
import { ai } from 'js-chess-engine';

const names = { p: 'Пешка', n: 'Кон', b: 'Офицер', r: 'Топ', q: 'Дама', k: 'Цар' };

export function describe(move: Move) {
  const path = move.from + ' → ' + move.to;
  if (move.isKingsideCastle()) return 'Къса рокада · ' + path + ' и топ h → f';
  if (move.isQueensideCastle()) return 'Дълга рокада · ' + path + ' и топ a → d';
  let text = names[move.piece] + ' ' + path;
  if (move.captured) text += ' · взема ' + names[move.captured].toLowerCase();
  if (move.isEnPassant()) text += ' на ' + move.to[0] + move.from[1];
  if (move.promotion) text += ' · избери ' + names[move.promotion].toLowerCase();
  if (move.san.endsWith('#')) text += ' · мат';
  else if (move.san.endsWith('+')) text += ' · шах';
  return text;
}

// Телефонът подава позицията на вградения шахматен двигател.
function localMove(fen: string) {
  const result = ai(fen, { level: 2, ttSizeMB: 2, play: false });
  const [from, to] = Object.entries(result.move)[0];
  return (from + to).toLowerCase();
}

// По желание учителят може да свърже собствена услуга. Изпращаме само FEN.
async function remoteMove(url: string, fen: string) {
  if (!/^https:\/\/[^/\s]+/.test(url)) throw new Error('Въведи адрес, започващ с https://');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fen }), signal: controller.signal,
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    return String(data.move).trim().toLowerCase();
  } finally {
    clearTimeout(timer);
  }
}

export async function advice(game: Chess, url = '') {
  const fen = game.fen();
  const uci = url ? await remoteMove(url, fen) : localMove(fen);
  // Съветът трябва да е позволен. Само играчът може да го запише.
  const move = game.moves({ verbose: true }).find(m =>
    m.lan === uci || (!url && m.promotion === 'q' && m.from + m.to === uci));
  if (!move) throw new Error('Предложеният ход не е позволен в тази позиция.');
  return move;
}
