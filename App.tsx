import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, ScrollView, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import type { Move } from 'chess.js';
import { latestGame, newGame, saveGame } from './src/game/save';
import { Board } from './src/ui/Board';
import { Capture, type Reference } from './src/ui/Capture';
import { Archive, toChessCom } from './src/ui/Archive';
import { Button, s } from './src/ui/common';

export default function App() {
  return <SafeAreaProvider><SafeAreaView style={s.page}><Game /></SafeAreaView></SafeAreaProvider>;
}

function Game() {
  const [session, setSession] = useState(latestGame);
  const [screen, show] = useState<'board' | 'camera' | 'archive'>('board');
  const [previous, setPrevious] = useState<Reference>();
  const [saved, setSaved] = useState(true);
  const { game, started } = session;
  const history = game.history();
  const over = game.isGameOver();
  const side = game.turn() === 'w' ? 'Бели' : 'Черни';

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

  if (screen === 'archive') return <Archive back={() => show('board')} />;
  if (screen === 'camera') return <Capture game={game} previous={previous} cancel={() => show('board')}
    accept={(frame, move) => {
      if (move) play(move, frame);
      else { setPrevious(frame); show('board'); }
    }} />;

  return <ScrollView contentContainerStyle={s.body}>
    <Text style={s.label}>ХОД ПО ХОД   /   {game.moveNumber()}</Text>
    <Text style={s.title}>{over ? (game.isCheckmate() ? 'Мат · ' + side + ' губят' : 'Реми')
      : side + ' на ход' + (game.inCheck() ? ' · шах' : '')}</Text>
    {!over && <Text style={s.note}>{previous ? 'Направи един ход на истинската дъска. После го снимай.'
      : 'Подреди фигурите като на екрана и снимай дъската преди следващия ход.'}</Text>}
    <Board key={game.fen()} game={game} play={play} disabled={over} />
    {!over && <>
      <Button label={previous ? 'Снимай хода' : 'Снимай позицията'} onPress={() => show('camera')} />
      <Text style={s.note}>За ръчен запис докосни фигурата, после избери осветено поле и потвърди.</Text>
    </>}
    {!!history.length && <View style={s.card}>
      <Text style={s.label}>{saved ? 'ЗАПАЗЕНО НА ТЕЛЕФОНА' : 'НЕЗАПАЗЕНА ПАРТИЯ'}</Text>
      <Text selectable style={s.note}>{history.map((m, i) => (i%2 ? '' : (i/2+1)+'. ') + m).join('  ')}</Text>
      <Button label="Копирай за Chess.com" onPress={() => toChessCom(game.pgn())} />
      <Button secondary label="Върни последния ход" onPress={() => { game.undo(); update(); }} />
    </View>}
    <View style={s.row}>
      <Button secondary label="Моите партии" onPress={() => show('archive')} />
      <Button secondary label="Нова партия" onPress={() => Alert.alert('Нова партия?',
        'Изиграните ходове остават в „Моите партии“.', [
          { text: 'Отказ', style: 'cancel' }, { text: 'Започни', onPress: restart },
        ])} />
    </View>
    {previous && !over && <Button secondary label="Настрой камерата отново" onPress={() => setPrevious(undefined)} />}
  </ScrollView>;
}
