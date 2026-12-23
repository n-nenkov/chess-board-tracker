import { Chess } from 'chess.js';
import { File, Paths } from 'expo-file-system';
import { Alert } from 'react-native';
import { record } from './pgn';

// Всяка партия има собствен файл с часа на започване в името.
function file(started: number) {
  return new File(Paths.document, 'chess-' + started + '.pgn');
}

export function savedGames() {
  try {
    const files = Paths.document.list();
    const times: number[] = [];
    for (const file of files) {
      const match = /^chess-(\d+)\.pgn$/.exec(file.name);
      if (match) times.push(Number(match[1]));
    }
    return times.sort((a, b) => b - a);
  } catch {
    Alert.alert('Архивът не се отваря.');
    return [];
  }
}

export function loadGame(started: number) {
  const game = new Chess();
  game.loadPgn(file(started).textSync());
  return { game, started };
}

export function newGame() {
  return { game: new Chess(), started: Date.now() };
}

export function latestGame() {
  const last = savedGames()[0];
  if (!last) return newGame();
  try {
    return loadGame(last);
  } catch {
    Alert.alert('Последната партия не се отваря. Файлът е запазен.');
    return newGame();
  }
}

export function saveGame(game: Chess, started: number) {
  try {
    // Завършваме новия запис, преди да заменим предишния.
    const temp = new File(Paths.document, 'current.tmp');
    temp.writeSync(record(game, started));
    temp.moveSync(file(started), { overwrite: true });
    return true;
  } catch {
    Alert.alert('Записът не успя. Копирай партията, преди да затвориш приложението.');
    return false;
  }
}
