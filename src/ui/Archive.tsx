import React from 'react';
import { Alert, Linking, ScrollView, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { loadGame, savedGames } from '../game/save';
import { Button, s } from './common';

const collections = 'https://www.chess.com/analysis/collections';

// Връзката отваря колекциите. Играчът сам поставя записа и избира къде да го запази.
export async function toChessCom(pgn: string) {
  try {
    await Clipboard.setStringAsync(pgn);
  } catch {
    Alert.alert('Копирането не успя. Опитай пак.');
    return;
  }
  Alert.alert(
    'Ходовете са копирани',
    'В Chess.com избери колекция или създай лична с New → Private. Натисни Add Games, постави текста PGN и запази партията.',
    [
      { text: 'Само копирай' },
      {
        text: 'Отвори Chess.com',
        onPress: () =>
          Linking.openURL(collections).catch(() =>
            Alert.alert('Отвори адреса в браузъра', collections),
          ),
      },
    ],
  );
}

export function Archive({ back }: { back: () => void }) {
  const games = savedGames();
  function open(time: number) {
    try {
      const { game } = loadGame(time);
      const moves = game.history();
      if (!moves.length) return Alert.alert('В този запис няма ходове.');
      Alert.alert(new Date(time).toLocaleString('bg-BG'), moves.join(' '), [
        { text: 'Назад' },
        { text: 'Към Chess.com', onPress: () => toChessCom(game.pgn()) },
      ]);
    } catch {
      Alert.alert('Този запис не се отваря.');
    }
  }

  return (
    <ScrollView contentContainerStyle={s.body}>
      <Text style={s.title}>Моите партии</Text>
      <Button label="Към дъската" onPress={back} />
      <View style={s.card}>
        <Text style={s.note}>
          {games.length
            ? 'Докосни дата, за да видиш и копираш ходовете.'
            : 'Тук ще се появи първата ти партия.'}
        </Text>
        {games.map((time) => (
          <Button
            secondary
            key={time}
            label={new Date(time).toLocaleString('bg-BG')}
            onPress={() => open(time)}
          />
        ))}
      </View>
    </ScrollView>
  );
}
