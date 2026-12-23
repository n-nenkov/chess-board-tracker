import React, { useState } from 'react';
import { View, Pressable, Text, useWindowDimensions } from 'react-native';
import type { Chess, Move, Square } from 'chess.js';
import { Button, s } from './common';
import { describe } from '../game/describe';

const symbols = {
  w: { p: '♙', r: '♖', n: '♘', b: '♗', q: '♕', k: '♔' },
  b: { p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚' },
};

export function Board({
  game,
  play,
  disabled,
}: {
  game: Chess;
  play: (move: Move) => void;
  disabled: boolean;
}) {
  const [from, select] = useState<Square>();
  const [choices, setChoices] = useState<Move[]>([]);
  const size = Math.floor(Math.min(useWindowDimensions().width - 32, 400) / 8);
  const moves = from ? game.moves({ square: from, verbose: true }) : [];

  function tap(square: Square) {
    // При превръщане на пешка има няколко хода с едни и същи две полета.
    const possible = moves.filter((m) => m.to === square);
    setChoices(possible);
    if (possible.length) return;
    const ownPiece = game.get(square)?.color === game.turn();
    select(square !== from && ownPiece ? square : undefined);
  }

  return (
    <>
      <View style={{ alignSelf: 'center', borderRadius: 10, overflow: 'hidden' }}>
        {game.board().map((row, y) => (
          <View key={y} style={{ flexDirection: 'row' }}>
            {row.map((piece, x) => {
              const square = ('abcdefgh'[x] + (8 - y)) as Square;
              const target = moves.some((m) => m.to === square);
              const color =
                square === from
                  ? '#ffbf52'
                  : target
                    ? '#ffdf90'
                    : (x + y) % 2
                      ? '#80aa99'
                      : '#f1e5c7';
              return (
                <Pressable
                  key={square}
                  onPress={() => tap(square)}
                  disabled={disabled}
                  accessibilityLabel={square}
                  style={{
                    width: size,
                    height: size,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: color,
                  }}
                >
                  <Text
                    allowFontScaling={false}
                    style={{ color: '#112f2c', fontSize: size * 0.73 }}
                  >
                    {piece ? symbols[piece.color][piece.type] : ''}
                  </Text>
                  {x === 0 && (
                    <Text style={{ position: 'absolute', top: 0, left: 1, fontSize: 10 }}>
                      {8 - y}
                    </Text>
                  )}
                  {y === 7 && (
                    <Text style={{ position: 'absolute', bottom: 0, right: 2, fontSize: 10 }}>
                      {square[0]}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      {!!choices.length && (
        <View style={s.card}>
          <Text style={s.note}>Запиши изиграния ход</Text>
          {choices.map((m) => (
            <Button key={m.lan} disabled={disabled} label={describe(m)} onPress={() => play(m)} />
          ))}
          <Button
            secondary
            label="Отказ"
            onPress={() => {
              select(undefined);
              setChoices([]);
            }}
          />
        </View>
      )}
    </>
  );
}
