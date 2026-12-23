import type { Photo } from './scan';
import { valid, type Corners, type Point } from './grid';
import { crossings } from './crossings';
import { fit, type Match } from './fit';

// Проектираме точките върху решетката. Запазваме най-близката до всяко пресичане.
function align(points: Point[], project: (p: Point) => Point, tolerance: number) {
  const cells = new Map<number, Match & { error: number }>();
  for (const pixel of points) {
    const p = project(pixel);
    const x = Math.round(p.x),
      y = Math.round(p.y);
    const error = (p.x - x) ** 2 + (p.y - y) ** 2;
    if (Math.max(Math.abs(x), Math.abs(y)) > 6 || !(error < tolerance * tolerance)) continue;
    // y е между −6 и 6. При стъпка 20 две различни точки не споделят ключ.
    const key = x * 20 + y;
    if ((cells.get(key)?.error ?? Infinity) > error)
      cells.set(key, { pixel, grid: { x, y }, error });
  }
  return Array.from(cells.values());
}

// Търсим две съседни страни на поле около средата на снимката.
function seed(points: Point[], width: number, height: number) {
  const distance = (p: Point) => (p.x - width / 2) ** 2 + (p.y - height / 2) ** 2;
  const centers = [...points].sort((a, b) => distance(a) - distance(b)).slice(0, 10);
  const options: { matches: Match[]; score: number }[] = [];
  for (const center of centers) {
    const neighbors = points
      .map((p) => ({ x: p.x - center.x, y: p.y - center.y }))
      .map((p) => ({ ...p, length: Math.hypot(p.x, p.y) }))
      .filter((p) => p.length > 14 && p.length < width / 5)
      .sort((a, b) => a.length - b.length)
      .slice(0, 7);
    for (const a of neighbors) {
      for (const b of neighbors) {
        // Отхвърляме почти успоредни страни и прекалено издължени полета.
        const det = a.x * b.y - b.x * a.y;
        if (
          det < 0.73 * a.length * b.length ||
          Math.max(a.length / b.length, b.length / a.length) > 2.2
        )
          continue;
        const matches = align(
          points,
          (p) => {
            const x = p.x - center.x,
              y = p.y - center.y;
            return { x: (x * b.y - y * b.x) / det, y: (y * a.x - x * a.y) / det };
          },
          0.23,
        );
        const score = matches.reduce((sum, m) => sum + 1 - 12 * m.error, 0);
        if (matches.length >= 12) options.push({ score, matches });
      }
    }
  }
  return options.sort((a, b) => b.score - a.score).slice(0, 12);
}

export function locate(photo: Photo): Corners | undefined {
  // При силен наклон малките пресечни точки в далечината се виждат по-добре с по-малък радиус.
  let most = 0;
  let answer: Corners | undefined;
  for (const radius of [7, 5, 6]) {
    const points = crossings(photo, radius);
    for (const option of seed(points, photo.width, photo.height)) {
      const local = option.matches.filter(
        (m) => Math.max(Math.abs(m.grid.x), Math.abs(m.grid.y)) <= 2,
      );
      const result = refine(points, local, photo);
      if (result && result.count > most) {
        most = result.count;
        answer = result.corners;
        if (most >= 44) break;
      }
    }
    if (most >= 39) break;
  }
  return answer;
}

function refine(points: Point[], matches: Match[], photo: Photo) {
  // При всяко уточняване изключваме по-далечните точки от фигури и сенки.
  for (const limit of [0.24, 0.2, 0.15, 0.11, 0.08]) {
    if (matches.length < 8) return;
    const project = fit(matches, true);
    if (!project) return;
    matches = align(points, project, limit);
  }

  // Дъска с 8 × 8 полета има 7 × 7 вътрешни пресичания.
  let best: Match[] = [];
  let left = 0,
    top = 0;
  for (let x = -6; x <= 0; x++) {
    for (let y = -6; y <= 0; y++) {
      const inside = matches.filter(
        (m) => m.grid.x >= x && m.grid.x <= x + 6 && m.grid.y >= y && m.grid.y <= y + 6,
      );
      if (inside.length > best.length) {
        best = inside;
        left = x - 1;
        top = y - 1;
      }
    }
  }
  if (best.length < 20) return;
  // Външната рамка е на едно поле от първото вътрешно пресичане.
  const project = fit(best);
  if (!project) return;
  const corners = [
    [0, 0],
    [8, 0],
    [8, 8],
    [0, 8],
  ].map(([x, y]) => {
    const p = project({ x: x + left, y: y + top });
    return { x: p.x / photo.width, y: p.y / photo.height };
  }) as Corners;
  if (valid(corners) && corners.every((p) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1))
    return { corners, count: best.length };
}
