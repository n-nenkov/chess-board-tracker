import type { Chess, Move } from 'chess.js';
import type { Scan } from '../vision/scan';
import { differences } from '../vision/scan';

// FEN описва всеки ред. Цифрата показва колко празни полета следват.
function squares(fen: string) {
  return fen.split(' ')[0].replaceAll('/', '').replace(/\d/g, n => '.'.repeat(Number(n)));
}

// При вземане едната фигура заменя другата. При рокада се местят две фигури.
export function affected(move: Move) {
  const before = squares(move.before), after = squares(move.after);
  const indices: number[] = [];
  for (let i = 0; i < 64; i++) {
    if (before[i] !== after[i]) indices.push(i);
  }
  return indices;
}

export function detect(game: Chess, before: Scan, after: Scan) {
  const { changes, threshold, noise } = differences(before, after);
  const count = changes.filter(value => value >= threshold).length;
  if (noise > 24 || count > 10) {
    return { moves: [], message: 'Много полета се различават. Провери рамката, светлината и ръцете.' };
  }
  if (count < 2) {
    return { moves: [], message: 'Не се вижда цял ход. Снимай пак или го въведи на дъската.' };
  }

  // Даваме точки за всяка очаквана промяна. Липсваща промяна отнема точки.
  const ranked = game.moves({ verbose: true }).map(move => {
    const values = affected(move).map(i => (changes[i] - noise) / (threshold - noise || 1));
    const score = values.reduce((sum, n) => sum + Math.min(n, 3) - 0.9, 0);
    return { move, score, weakest: Math.min(...values) };
  }).filter(item => item.weakest >= 0.65 && item.score > 0.4)
    .sort((a, b) => b.score - a.score);

  if (!ranked.length) return { moves: [], message: 'Няма ясно съвпадение с позволен ход.' };
  // При превръщане всички фигури имат еднаква оценка. Играчът избира.
  const moves = ranked.filter(item => ranked[0].score - item.score < 0.8)
    .slice(0, 8).map(item => item.move);
  return { moves, message: moves.length === 1 ? 'Това ли е ходът?' : 'Кой ход изигра?' };
}
