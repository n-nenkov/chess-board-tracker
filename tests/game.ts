import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { decode } from 'jpeg-js';
import { scan } from '../src/vision/scan';
import { detect } from '../src/game/detect';
import { record } from '../src/game/pgn';
import { render } from './render';

// Париж, 1858 г. Партията на Пол Морфи в операта.
const moves = ('e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 ' +
  'Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#').split(' ');

for (const angle of [0, 20, 35]) {
  const folder = 'tests/frames/' + angle;
  mkdirSync(folder, { recursive: true });
  const original = new Chess();
  const tracked = new Chess();

  function photograph(step: number) {
    const { jpeg, corners } = render(original, angle, step);
    writeFileSync(folder + '/' + String(step).padStart(2, '0') + '.jpg', jpeg);
    return scan(decode(jpeg, { useTArray: true }), corners);
  }

  let previous = photograph(0);
  assert.equal(detect(tracked, previous, previous).moves.length, 0);
  for (const [i, expected] of moves.entries()) {
    original.move(expected);
    const current = photograph(i+1);
    // Разпознавателят вижда само снимките и досега откритите ходове.
    const result = detect(tracked, previous, current);
    const found = result.moves[0];
    assert.equal(found?.san, expected, angle + '° / ' + (i+1) + ' очаквам ' + expected +
      ', получих ' + (found?.san ?? result.message));
    tracked.move(found);
    assert.equal(tracked.fen(), original.fen());
    previous = current;
  }
  assert.ok(tracked.isCheckmate());
  const restored = new Chess();
  restored.loadPgn(record(tracked, Date.now()));
  assert.equal(restored.getHeaders().Result, '1-0');
  assert.deepEqual(restored.history(), moves);
  console.log(angle + '° · ' + moves.length + ' хода, мат и възстановяване от PGN ✓');
}

