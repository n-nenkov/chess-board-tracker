import type { Corners } from './grid';
import { projection, valid } from './grid';

export type Photo = { width: number; height: number; data: Uint8Array };
export type Scan = number[][]; // 64 полета в ред a8, b8, ... h1

// Усредняваме четири близки пиксела от снимката. Пропускаме четвъртия канал (прозрачност).
function sample(photo: Photo, project: ReturnType<typeof projection>, column: number, row: number) {
  const { width, height, data } = photo;
  const rgb = [0, 0, 0];
  for (const dy of [-0.035, 0.035]) {
    for (const dx of [-0.035, 0.035]) {
      const p = project(column + dx, row + dy);
      const index = 4 * (Math.floor(p.y * height) * width + Math.floor(p.x * width));
      for (let channel = 0; channel < 3; channel++) rgb[channel] += data[index + channel] / 4;
    }
  }
  return rgb;
}

// Вземаме 5 × 5 проби навътре от ръбовете, за да избегнем съседните полета.
export function scan(photo: Photo, corners: Corners): Scan {
  if (!valid(corners)) throw new Error('Раздалечи ъглите и провери рамката.');
  const project = projection(corners);
  return Array.from({ length: 64 }, (_, square) => {
    const column = square % 8;
    const row = Math.floor(square / 8);
    const colors: number[][] = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        colors.push(sample(photo, project, column + 0.2 + x * 0.15, row + 0.2 + y * 0.15));
      }
    }
    // Основата на фигурата стои по-стабилно в кадъра. Даваме повече тежест на центъра.
    const center = colors.filter(
      (_, i) => Math.abs((i % 5) - 2) + Math.abs(Math.floor(i / 5) - 2) <= 2,
    );
    return [0, 1, 2].map((channel) => {
      const middle = median(center.map((rgb) => rgb[channel]));
      const all = median(colors.map((rgb) => rgb[channel]));
      return middle * 0.7 + all * 0.3;
    });
  });
}

function median(values: number[]) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

// Общата промяна на светлината засяга и неподвижните полета.
export function differences(before: Scan, after: Scan) {
  const delta = after.map((cell, i) => cell.map((value, j) => value - before[i][j]));
  const light = median(delta.map((cell) => median(cell)));
  const changes = delta.map(
    (cell) => cell.reduce((sum, d) => sum + Math.abs(d - light), 0) / cell.length,
  );
  const noise = median(changes);
  const spread = median(changes.map((d) => Math.abs(d - noise)));
  // Прагът остава поне 8 единици над шума дори при равномерна светлина.
  const threshold = Math.max(14, noise + 8, noise + 3 * spread);
  return { changes, threshold, noise };
}
