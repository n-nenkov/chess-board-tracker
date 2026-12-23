import { Chess } from 'chess.js';
import { File, Paths } from 'expo-file-system';
import { Alert } from 'react-native';

const file = new File(Paths.document, 'game.pgn');

export function loadGame() {
  const game = new Chess();
  try {
    if (file.exists) game.loadPgn(file.textSync());
    return game;
  } catch {
    Alert.alert('Запазената партия не се отваря.');
    return new Chess();
  }
}

// Записваме ходовете, без да пазим снимки.
export function saveGame(game: Chess) {
  const win = game.turn() === 'w' ? '0-1' : '1-0';
  game.setHeader('Result', game.isCheckmate() ? win : game.isDraw() ? '1/2-1/2' : '*');
  try {
    file.write(game.pgn());
  } catch {
    Alert.alert('Не успях да запазя партията. Копирай ходовете от менюто.');
  }
}
