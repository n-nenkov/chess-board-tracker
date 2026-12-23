import type { Chess } from 'chess.js';

// При мат губи страната, която е на ход. В резултата първо са точките на белите.
function result(game: Chess) {
  if (game.isCheckmate()) return game.turn() === 'w' ? '0-1' : '1-0';
  if (game.isDraw()) return '1/2-1/2';
  return '*';
}

// PGN е текстовият запис на една партия. Звездичката означава неизвестен резултат.
export function record(game: Chess, started: number) {
  const d = new Date(started);
  const two = (n: number) => String(n).padStart(2, '0');
  game.setHeader('Event', 'Family chess');
  game.setHeader('Site', 'Home');
  game.setHeader('Date', [d.getFullYear(), two(d.getMonth() + 1), two(d.getDate())].join('.'));
  game.setHeader('Time', [d.getHours(), d.getMinutes(), d.getSeconds()].map(two).join(':'));
  game.setHeader('Result', result(game));
  return game.pgn();
}
