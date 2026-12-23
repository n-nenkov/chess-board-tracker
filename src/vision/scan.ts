import type { Corners } from './grid';
import { projection, valid } from './grid';

export type Photo = { width: number; height: number; data: Uint8Array };
export type Scan = number[][]; // 64 полета в ред a8, b8, ... h1

// Разделяме центъра на полето на малки участъци. Средният цвят намалява шума.
export function scan(photo: Photo, corners: Corners): Scan {
  if (!valid(corners)) throw new Error('Раздалечи ъглите и провери рамката.');
  const point = projection(corners);
  const { width, height, data } = photo;
  return Array.from({ length: 64 }, (_, square) => {
    const colors: number[] = [];
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        const rgb = [0, 0, 0];
        for (const dy of [-0.035, 0.035]) {
          for (const dx of [-0.035, 0.035]) {
            const p = point(square % 8 + 0.2 + x*0.15 + dx,
              Math.floor(square/8) + 0.2 + y*0.15 + dy);
            const i = 4 * (Math.floor(p.y*height)*width + Math.floor(p.x*width));
            for (let channel = 0; channel < 3; channel++) rgb[channel] += data[i+channel]/4;
          }
        }
        colors.push(...rgb);
      }
    }
    return colors;
  });
}

function median(values: number[]) {
  return values.sort((a, b) => a-b)[Math.floor(values.length/2)];
}

// Общата промяна на светлината засяга и неподвижните полета.
export function differences(before: Scan, after: Scan) {
  const delta = after.map((cell, i) => cell.map((value, j) => value - before[i][j]));
  const light = median(delta.map(cell => median([...cell])));
  const changes = delta.map(cell =>
    cell.reduce((sum, d) => sum + Math.abs(d - light), 0) / cell.length);
  const noise = median([...changes]);
  const spread = median(changes.map(d => Math.abs(d-noise)));
  const threshold = Math.max(10, noise + 6, noise + 3*spread);
  return { changes, threshold, noise };
}

