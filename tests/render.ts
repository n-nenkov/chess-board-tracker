import { createCanvas } from '@napi-rs/canvas';
import type { Chess } from 'chess.js';
import type { Corners } from '../src/vision/grid';

// Камерата тук е независима от кода за разпознаване.
// Проектираме точка от пространството върху снимката по правилата на перспективата.
export function render(game: Chess, degrees: number, step: number, rotation?: number) {
  const size = 640;
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const angle = (degrees * Math.PI) / 180;
  const yaw = rotation === undefined ? 0.06 * Math.sin(step / 3) : (rotation * Math.PI) / 180;
  const sin = Math.sin(angle),
    cos = Math.cos(angle);

  function project(column: number, row: number, z = 0) {
    const x = (column - 4) * Math.cos(yaw) - (row - 4) * Math.sin(yaw);
    const y = (row - 4) * Math.cos(yaw) + (column - 4) * Math.sin(yaw);
    const scale = (rotation === undefined ? 840 : 665) / (14 - y * sin - z * cos);
    return { x: 320 + x * scale + 3 * Math.sin(step), y: 306 + (y * cos - z * sin) * scale, scale };
  }

  ctx.fillStyle = '#564436';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      ctx.fillStyle = (x + y) % 2 ? '#7a5137' : '#dbb981';
      ctx.beginPath();
      for (const [dx, dy] of [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]) {
        const p = project(x + dx, y + dy);
        ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.fill();
    }
  }

  // Рисуваме основа, тяло и връх на различна височина за всяка фигура.
  game.board().forEach((row, y) =>
    row.forEach((piece, x) => {
      if (!piece) return;
      const white = piece.color === 'w';
      const height = { p: 0.52, r: 0.64, n: 0.75, b: 0.85, q: 0.92, k: 1.04 }[piece.type];
      const center = project(x + 0.5, y + 0.5);
      ctx.fillStyle = '#160b0755';
      ctx.beginPath();
      ctx.ellipse(
        center.x + 4,
        center.y + 2,
        center.scale * 0.39,
        center.scale * 0.33 * cos,
        0,
        0,
        2 * Math.PI,
      );
      ctx.fill();
      for (let i = 0; i <= 16; i++) {
        const t = i / 16;
        const p = project(x + 0.5, y + 0.5, height * t);
        const radius = p.scale * (t < 0.2 ? 0.34 : t < 0.7 ? 0.24 - 0.15 * t : 0.19);
        const shade = ctx.createLinearGradient(p.x - radius, 0, p.x + radius, 0);
        shade.addColorStop(0, white ? '#c8b99b' : '#0a0a0c');
        shade.addColorStop(0.35, white ? '#fffdf1' : '#414047');
        shade.addColorStop(1, white ? '#bdaa8d' : '#121217');
        ctx.fillStyle = shade;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, radius, radius * cos, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      const top = project(x + 0.5, y + 0.5, height);
      ctx.fillStyle = white ? '#372313' : '#f9f4e3';
      ctx.font = 'bold ' + Math.round(top.scale * 0.22) + 'px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(piece.type.toUpperCase(), top.x, top.y);
    }),
  );

  const corners = [project(0, 0), project(8, 0), project(8, 8), project(0, 8)].map((p) => ({
    x: Math.round(p.x) / size,
    y: Math.round(p.y) / size,
  })) as Corners;
  return { jpeg: canvas.toBuffer('image/jpeg', 88), corners };
}
