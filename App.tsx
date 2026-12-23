import React, { useEffect, useState } from 'react';
import { Alert, BackHandler, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import * as Clipboard from 'expo-clipboard';
import { Chess, type Move } from 'chess.js';
import { advice, describe } from './src/game/coach';
import { loadGame, saveGame } from './src/game/save';
import { Board } from './src/ui/Board';
import { Capture, type Reference } from './src/ui/Capture';
import { Button, s } from './src/ui/common';

export default function App() {
  return <SafeAreaProvider><SafeAreaView style={s.page}><Game /></SafeAreaView></SafeAreaProvider>;
}

function Game() {
  const [game, setGame] = useState(loadGame);
  const [position, setPosition] = useState(game.fen());
  const [previous, setPrevious] = useState<Reference>();
  const [camera, openCamera] = useState(false);
  const [hint, setHint] = useState<Move>();
  const [waiting, setWaiting] = useState(false);
  const [settings, showSettings] = useState(false);
  const [url, setUrl] = useState('');
  const history = game.history();
  const over = game.isGameOver();
  const side = game.turn() === 'w' ? 'Бели' : 'Черни';

  useEffect(() => {
    if (!camera) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      openCamera(false);
      return true;
    });
    return () => back.remove();
  }, [camera]);

  // След ръчен ход или връщане старата снимка вече не е вярна.
  function update(next: Chess, frame?: Reference) {
    saveGame(next);
    setGame(next);
    setPosition(next.fen());
    setHint(undefined);
    setPrevious(frame);
    openCamera(false);
  }

  function play(move: Move, frame?: Reference) {
    if (move.before !== game.fen()) return;
    game.move(move);
    update(game, frame);
  }

  async function ask(address = '') {
    setWaiting(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 50));
      setHint(await advice(game, address));
    } catch (e) {
      Alert.alert('Няма съвет', String(e));
    } finally { setWaiting(false); }
  }

  async function copy(value: string) {
    try {
      await Clipboard.setStringAsync(value);
      Alert.alert('Копирано', 'Вече можеш да поставиш текста в друго приложение.');
    } catch { Alert.alert('Копирането не успя.'); }
  }

  if (camera) return <Capture game={game} previous={previous} cancel={() => openCamera(false)}
    accept={(frame, move) => move ? play(move, frame) : update(game, frame)} />;

  return <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
    <Text style={s.label}>ХОД ПО ХОД   /   {game.moveNumber()}</Text>
    <Text style={s.title}>{over ? (game.isCheckmate() ? 'Мат · ' + side + ' губят' : 'Реми')
      : side + ' на ход' + (game.inCheck() ? ' · шах' : '')}</Text>
    {!over && <Text style={s.note}>{previous ? 'Направи един ход на истинската дъска. После го снимай.'
      : 'Подреди фигурите като на екрана и снимай дъската преди следващия ход.'}</Text>}
    <Board key={position + (hint?.lan ?? '')} game={game} hint={hint} play={play} disabled={over || waiting} />
    {hint && <View style={s.hint}>
      <Text style={s.label}>ПРЕДЛОЖЕНИЕ</Text>
      <Text style={s.note}>{describe(hint)}</Text>
    </View>}
    {!over && <>
      <Button disabled={waiting} label={previous ? 'Снимай хода' : 'Снимай позицията'} onPress={() => openCamera(true)} />
      <Button secondary disabled={waiting} label={waiting ? 'Обмислям…' : 'Подскажи ми ход'} onPress={() => ask()} />
      <Text style={s.note}>За ръчно въвеждане докосни фигурата, после избери осветено поле и потвърди.</Text>
    </>}
    {!!history.length && <View style={s.card}>
      <Text style={s.label}>ИЗИГРАНИ ХОДОВЕ</Text>
      <Text selectable style={s.note}>{history.map((m, i) => (i%2 ? '' : (i/2+1)+'. ') + m).join('  ')}</Text>
      <Button secondary disabled={waiting} label="Върни последния ход" onPress={() => { game.undo(); update(game); }} />
    </View>}
    <Button secondary label={settings ? 'Скрий менюто' : 'Споделяне и настройки'} onPress={() => showSettings(!settings)} />
    {settings && <View style={s.card}>
      <Button secondary label="Копирай ходовете (PGN)" onPress={() => copy(game.pgn())} />
      <Button secondary label="Копирай позицията (FEN)" onPress={() => copy(position)} />
      <Text style={s.note}>По желание получи съвет от свой сървър. Само бутонът отдолу изпраща позицията. Снимката остава тук.</Text>
      <TextInput style={[s.note, { borderWidth: 1, borderRadius: 8, padding: 10 }]}
        value={url} onChangeText={setUrl} placeholder="https://" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
      <Button label="Изпрати позицията" disabled={over || waiting || !url.trim()} onPress={() => ask(url.trim())} />
      {previous && <Button secondary disabled={waiting} label="Настрой камерата отново" onPress={() => update(game)} />}
    </View>}
    <Button secondary label="Нова партия" disabled={waiting} onPress={() => Alert.alert('Нова партия?',
      'Текущият запис ще бъде заменен. За да го запазиш, първо копирай ходовете.', [
        { text: 'Отказ', style: 'cancel' }, { text: 'Започни', onPress: () => update(new Chess()) },
      ])} />
  </ScrollView>;
}
