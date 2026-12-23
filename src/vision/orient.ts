import type { Corners } from './grid';
import { scan, type Photo, type Scan } from './scan';
import { locate } from './locate';

// В началото търсим празен център и двете групи фигури в краищата.
// При необичайни цветове играчът посочва коя страна започва чрез a1.
function startScore(cells: Scan) {
  let score = 0;
  cells.forEach((rgb, i) => {
    const row = Math.floor(i / 8);
    const brightness = rgb[0] + rgb[1] + rgb[2];
    if (row < 2) score += brightness;
    else if (row > 5) score -= brightness;
    else score += (i + row) % 2 ? brightness : -brightness;
  });
  return score;
}

// Събираме разликите в червено, зелено и синьо за съответните полета.
function colorDistance(cells: Scan, previous: Scan) {
  let total = 0;
  for (const [i, rgb] of cells.entries()) {
    for (let channel = 0; channel < 3; channel++) {
      total += Math.abs(rgb[channel] - previous[i][channel]);
    }
  }
  return total;
}

export function findBoard(photo: Photo, previous?: Scan) {
  const found = locate(photo);
  if (!found) return;
  let best = found;
  let lowest = Infinity;
  for (let turn = 0; turn < 4; turn++) {
    const corners = [...found.slice(turn), ...found.slice(0, turn)] as Corners;
    const cells = scan(photo, corners);
    // След началото печели посоката с най-малко промени спрямо записа.
    const score = previous ? colorDistance(cells, previous) : startScore(cells);
    if (score < lowest) {
      lowest = score;
      best = corners;
    }
  }
  return best;
}
