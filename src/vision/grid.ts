export type Point = { x: number; y: number };
// След завъртането в orient.ts редът е a8, h8, h1, a1.
export type Corners = [Point, Point, Point, Point];

// Пазим част от ширината и височината, за да работят различни екрани.
export const initialCorners: Corners = [
  { x: 0.1, y: 0.22 },
  { x: 0.9, y: 0.22 },
  { x: 0.9, y: 0.78 },
  { x: 0.1, y: 0.78 },
];

// Четирите завоя трябва да са в една посока. Така отхвърляме кръстосана рамка.
export function valid(corners: Corners) {
  return corners.every((a, i) => {
    const b = corners[(i + 1) % 4];
    const c = corners[(i + 2) % 4];
    const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
    return cross > 0.045 && Math.hypot(b.x - a.x, b.y - a.y) > 0.15;
  });
}

// Хомография. Далечните полета изглеждат по-малки при наклонена камера.
// Входът е точка на дъската от 0 до 8. Изходът е точка на снимката от 0 до 1.
export function projection([a, b, c, d]: Corners) {
  const bx = b.x - c.x,
    by = b.y - c.y;
  const dx = d.x - c.x,
    dy = d.y - c.y;
  const sx = a.x - b.x + c.x - d.x,
    sy = a.y - b.y + c.y - d.y;
  const determinant = bx * dy - by * dx;
  const g = (sx * dy - sy * dx) / determinant;
  const h = (bx * sy - by * sx) / determinant;

  return (column: number, row: number): Point => {
    const u = column / 8,
      v = row / 8;
    const scale = 1 + g * u + h * v;
    return {
      x: (a.x * (1 - u - v) + b.x * (1 + g) * u + d.x * (1 + h) * v) / scale,
      y: (a.y * (1 - u - v) + b.y * (1 + g) * u + d.y * (1 + h) * v) / scale,
    };
  };
}
