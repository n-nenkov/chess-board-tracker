import type { Chess, Move } from 'chess.js';
import { differences, type Scan } from '../vision/scan';

// FEN описва всеки ред. Цифрата показва колко празни полета следват.
function squares(fen: string) {
  return fen
    .split(' ')[0]
    .replaceAll('/', '')
    .replace(/\d/g, (n) => '.'.repeat(Number(n)));
}

// При вземане едната фигура заменя другата. При рокада се местят две фигури.
export function affected(move: Move) {
  const before = squares(move.before);
  const after = squares(move.after);
  const indices: number[] = [];
  for (let i = 0; i < 64; i++) {
    if (before[i] !== after[i]) indices.push(i);
  }
  return indices;
}

// Стойност 1 означава промяна точно на прага. Ограничаваме силните отблясъци до 3.
function evaluate(move: Move, signal: number[]) {
  const values = affected(move).map((i) => signal[i]);
  const score = values.reduce((sum, value) => sum + Math.min(value, 3) - 0.9, 0);
  return { move, score, weakest: Math.min(...values) };
}

export function detect(game: Chess, before: Scan, after: Scan) {
  const { changes, threshold, noise } = differences(before, after);
  const count = changes.filter((value) => value >= threshold).length;
  if (noise > 24 || count > 10) {
    return {
      moves: [],
      message: 'Много полета се различават. Провери рамката, светлината и ръцете.',
    };
  }
  if (count < 2) {
    return { moves: [], message: 'Не се вижда цял ход. Снимай пак или го въведи на дъската.' };
  }

  // Дори най-слабо промененото поле трябва да подкрепя предложения ход.
  const signal = changes.map((change) => (change - noise) / (threshold - noise));
  const ranked = game
    .moves({ verbose: true })
    .map((move) => evaluate(move, signal))
    .filter((item) => item.weakest >= 0.65 && item.score > 0.4)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return { moves: [], message: 'Няма ясно съвпадение с позволен ход.' };
  // При превръщане всички фигури имат еднаква оценка. Играчът избира.
  const moves = ranked
    .filter((item) => ranked[0].score - item.score < 0.8)
    .slice(0, 8)
    .map((item) => item.move);
  return { moves, message: moves.length === 1 ? 'Това ли е ходът?' : 'Кой ход изигра?' };
}
