import type { Photo } from './scan';
import type { Point } from './grid';

// На пресечна точка на четири полета срещуположните цветове си приличат.
// Обикаляме малък кръг, за да работи проверката и при завъртяна дъска.
export function crossings({ width, height, data }: Photo, radius: number): Point[] {
  const gray = new Uint8Array(width * height);
  for (let i = 0; i < gray.length; i++) {
    gray[i] = (data[4 * i] + 2 * data[4 * i + 1] + data[4 * i + 2]) / 4;
  }
  // Делим окръжността на 16 части. Стъпка от 4 места дава четвърт оборот.
  const offsets = Array.from(
    { length: 16 },
    (_, i) =>
      Math.round(radius * Math.cos((i * Math.PI) / 8)) +
      width * Math.round(radius * Math.sin((i * Math.PI) / 8)),
  );
  const hits = [];
  for (let y = 8; y < height - 8; y += 2) {
    for (let x = 8; x < width - 8; x += 2) {
      const index = y * width + x;
      let score = 0;
      for (let i = 0; i < 4; i++) {
        const a = gray[index + offsets[i]];
        const b = gray[index + offsets[i + 4]];
        const c = gray[index + offsets[i + 8]];
        const d = gray[index + offsets[i + 12]];
        score += Math.abs(a + c - b - d) / 2 - Math.abs(a - c) - Math.abs(b - d);
      }
      if (score > 90) hits.push({ x, y, score });
    }
  }

  // Събираме близките попадения в една точка.
  hits.sort((a, b) => b.score - a.score);
  const groups: { x: number; y: number; weight: number }[] = [];
  for (const p of hits) {
    const near = groups.find((q) => (q.x - p.x) ** 2 + (q.y - p.y) ** 2 < 64);
    if (!near) {
      if (groups.length < 180) groups.push({ ...p, weight: p.score });
    } else {
      near.weight += p.score;
      near.x += ((p.x - near.x) * p.score) / near.weight;
      near.y += ((p.y - near.y) * p.score) / near.weight;
    }
  }
  return groups.sort((a, b) => b.weight - a.weight).slice(0, 90);
}
