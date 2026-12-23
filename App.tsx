import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Chess, Move } from 'chess.js';
import { latestGame, newGame, saveGame } from './src/game/save';
import { Board } from './src/ui/Board';
import { Capture, type Reference } from './src/ui/Capture';
import { Archive, toChessCom } from './src/ui/Archive';
import { Button, s } from './src/ui/common';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.page}>
        <Game />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function status(game: Chess) {
  const side = game.turn() === 'w' ? 'Бели' : 'Черни';
  if (game.isCheckmate()) return 'Мат · ' + side + ' губят';
  if (game.isGameOver()) return 'Реми';
  return side + ' на ход' + (game.inCheck() ? ' · шах' : '');
}

// Белите и черните споделят един номер в шахматния запис.
function numbered(history: string[]) {
  return history.map((move, i) => (i % 2 ? move : i / 2 + 1 + '. ' + move)).join('  ');
}

function Game() {
  const [session, setSession] = useState(latestGame);
  const [screen, show] = useState<'board' | 'camera' | 'archive'>('board');
  const [previous, setPrevious] = useState<Reference>();
  const [saved, setSaved] = useState(true);
  const { game, started } = session;
  const history = game.history();
  const over = game.isGameOver();

  // Бутонът назад на телефона връща играча при дъската.
  useEffect(() => {
    if (screen === 'board') return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      show('board');
      return true;
    });
    return () => back.remove();
  }, [screen]);

  function update(frame?: Reference) {
    setSaved(saveGame(game, started));
    setSession({ game, started });
    // След ръчен ход или връщане е нужна нова снимка на текущата позиция.
    setPrevious(frame);
    show('board');
  }

  function play(move: Move, frame?: Reference) {
    // Второ докосване не бива да повтори току-що записания ход.
    if (move.before !== game.fen()) return;
    game.move(move);
    update(frame);
  }

  function restart() {
    if (history.length && !saveGame(game, started)) return;
    setSession(newGame());
    setPrevious(undefined);
    setSaved(true);
  }

  function accept(frame: Reference, move?: Move) {
    if (move) return play(move, frame);
    // Първият кадър задава отправната позиция, без да добавя ход.
    setPrevious(frame);
    show('board');
  }

  function confirmRestart() {
    Alert.alert('Нова партия?', 'Изиграните ходове остават в „Моите партии“.', [
      { text: 'Отказ', style: 'cancel' },
      { text: 'Започни', onPress: restart },
    ]);
  }

  if (screen === 'archive') return <Archive back={() => show('board')} />;
  if (screen === 'camera')
    return <Capture game={game} previous={previous} cancel={() => show('board')} accept={accept} />;

  return (
    <ScrollView contentContainerStyle={s.body}>
      <Text style={s.label}>ХОД ПО ХОД / {game.moveNumber()}</Text>
      <Text style={s.title}>{status(game)}</Text>
      {!over && (
        <Text style={s.note}>
          {previous
            ? 'Направи един ход на истинската дъска. После го снимай.'
            : 'Подреди фигурите като на екрана и снимай дъската преди следващия ход.'}
        </Text>
      )}
      <Board key={game.fen()} game={game} play={play} disabled={over} />
      {!over && (
        <>
          <Button
            label={previous ? 'Снимай хода' : 'Снимай позицията'}
            onPress={() => show('camera')}
          />
          <Text style={s.note}>
            За ръчен запис докосни фигурата, после избери осветено поле и потвърди.
          </Text>
        </>
      )}
      {!!history.length && (
        <View style={s.card}>
          <Text style={s.label}>{saved ? 'ЗАПАЗЕНО НА ТЕЛЕФОНА' : 'НЕЗАПАЗЕНА ПАРТИЯ'}</Text>
          <Text selectable style={s.note}>
            {numbered(history)}
          </Text>
          <Button label="Копирай за Chess.com" onPress={() => toChessCom(game.pgn())} />
          <Button
            secondary
            label="Върни последния ход"
            onPress={() => {
              game.undo();
              update();
            }}
          />
        </View>
      )}
      <View style={s.row}>
        <Button secondary label="Моите партии" onPress={() => show('archive')} />
        <Button secondary label="Нова партия" onPress={confirmRestart} />
      </View>
      {previous && !over && (
        <Button secondary label="Настрой камерата отново" onPress={() => setPrevious(undefined)} />
      )}
    </ScrollView>
  );
}
