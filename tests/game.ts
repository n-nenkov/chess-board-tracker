import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Chess } from 'chess.js';
import { decode } from 'jpeg-js';
import { findBoard } from '../src/vision/orient';
import { scan, type Scan } from '../src/vision/scan';
import { affected, detect } from '../src/game/detect';
import { record } from '../src/game/pgn';
import { render } from './render';

// Париж, 1858 г. Същата партия стои зад задачата на първата страница.
const opera = new Chess();
opera.loadPgn(readFileSync('tests/opera.pgn', 'utf8'), { strict: true });
const moves = opera.history();
assert.equal(moves.length, 33);
assert.ok(opera.isCheckmate());

// Връщаме лентата от мата до диаграмата след 15...Nxd7.
assert.equal(opera.undo()?.san, 'Rd8#');
assert.equal(opera.undo()?.san, 'Nxb8');
assert.deepEqual(opera.moves(), ['Nxb8']);
assert.equal(opera.undo()?.san, 'Qb8+');
assert.equal(opera.fen(), '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16');

for (const angle of [0, 20, 35, 'moving'] as const) {
  const folder = 'tests/frames/' + angle;
  mkdirSync(folder, { recursive: true });
  const original = new Chess();
  const tracked = new Chess();

  function photograph(step: number, last?: Scan) {
    const { jpeg, corners } =
      angle === 'moving'
        ? render(original, (step * 13) % 36, step, (step * 47) % 360)
        : render(original, angle, step);
    const path = folder + '/' + String(step).padStart(2, '0') + '.jpg';
    writeFileSync(path, jpeg);

    // Знаем точните ъгли от рисуването. Търсачът получава само кадъра и предишните цветове.
    const photo = decode(jpeg, { useTArray: true });
    const grid = findBoard(photo, last);
    assert.ok(grid, path + ' · липсва мрежа');
    grid.forEach((point, i) => {
      const error = Math.hypot(point.x - corners[i].x, point.y - corners[i].y);
      assert.ok(error < 0.025, path + ' · грешка в ъгъл ' + i + ' · ' + error);
    });
    return scan(photo, grid);
  }

  let previous = photograph(0);
  assert.equal(detect(tracked, previous, previous).moves.length, 0);
  for (const [i, expected] of moves.entries()) {
    original.move(expected);
    const current = photograph(i + 1, previous);
    const result = detect(tracked, previous, current);
    const found = result.moves[0];
    assert.equal(
      found?.san,
      expected,
      folder +
        ' / ход ' +
        (i + 1) +
        ' · очаквам ' +
        expected +
        ', получих ' +
        (found?.san ?? result.message),
    );
    if (expected === 'O-O-O') assert.deepEqual(affected(found), [56, 58, 59, 60]);

    // Втората дъска следва само първото предложение. Една грешка спира теста.
    tracked.move(found);
    assert.equal(tracked.fen(), original.fen());
    previous = current;
  }
  assert.ok(tracked.isCheckmate());
  const restored = new Chess();
  restored.loadPgn(record(tracked, Date.now()));
  assert.equal(restored.getHeaders().Result, '1-0');
  assert.deepEqual(restored.history(), moves);
  console.log(
    (angle === 'moving' ? 'Променлив ъгъл' : angle + '°') +
      ' · ' +
      moves.length +
      ' хода, мат и възстановяване от PGN ✓',
  );
}
