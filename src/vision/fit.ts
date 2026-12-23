import type { Point } from './grid';

export type Match = { pixel: Point; grid: Point };

// Намираме обща перспектива за всички съвпаднали точки чрез най-малки квадрати.
export function fit(matches: Match[], inverse = false) {
  // Всяка двойка точки дава две уравнения. Последната колона пази десните им страни.
  const matrix = Array.from({ length: 8 }, () => Array<number>(9).fill(0));
  function add(row: number[]) {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 9; j++) matrix[i][j] += row[i] * row[j];
    }
  }
  for (const { pixel, grid } of matches) {
    const { x, y } = inverse ? pixel : grid;
    const { x: u, y: v } = inverse ? grid : pixel;
    add([x, y, 1, 0, 0, 0, -u * x, -u * y, u]);
    add([0, 0, 0, x, y, 1, -v * x, -v * y, v]);
  }

  // Метод на Гаус за осемте неизвестни на хомографията.
  for (let col = 0; col < 8; col++) {
    let best = col;
    for (let i = col + 1; i < 8; i++) {
      if (Math.abs(matrix[i][col]) > Math.abs(matrix[best][col])) best = i;
    }
    [matrix[col], matrix[best]] = [matrix[best], matrix[col]];
    const pivot = matrix[col][col];
    // Почти нулев делител означава, че няма надеждно решение.
    if (Math.abs(pivot) < 1e-8) return;
    for (let j = col; j < 9; j++) matrix[col][j] /= pivot;
    for (let i = 0; i < 8; i++) {
      if (i === col) continue;
      const factor = matrix[i][col];
      for (let j = col; j < 9; j++) matrix[i][j] -= factor * matrix[col][j];
    }
  }
  const [a, b, c, d, e, f, g, h] = matrix.map((row) => row[8]);
  return ({ x, y }: Point) => ({
    x: (a * x + b * y + c) / (g * x + h * y + 1),
    y: (d * x + e * y + f) / (g * x + h * y + 1),
  });
}
