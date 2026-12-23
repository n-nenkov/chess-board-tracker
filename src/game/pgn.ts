import type { Chess } from 'chess.js';

// PGN е текстовият запис на една партия. Звездичката означава неизвестен резултат.
export function record(game: Chess, started: number) {
  const d = new Date(started);
  const two = (n: number) => String(n).padStart(2, '0');
  game.setHeader('Event', 'Family chess');
  game.setHeader('Site', 'Home');
  game.setHeader('Date', [d.getFullYear(), two(d.getMonth()+1), two(d.getDate())].join('.'));
  game.setHeader('Time', [d.getHours(), d.getMinutes(), d.getSeconds()].map(two).join(':'));
  const win = game.turn() === 'w' ? '0-1' : '1-0';
  game.setHeader('Result', game.isCheckmate() ? win : game.isDraw() ? '1/2-1/2' : '*');
  return game.pgn();
}
