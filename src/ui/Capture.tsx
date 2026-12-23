import React, { useRef, useState } from 'react';
import { Alert, Linking, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import type { Chess, Move } from 'chess.js';
import { photograph } from '../vision/camera';
import { scan, type Scan } from '../vision/scan';
import { findBoard } from '../vision/orient';
import { initialCorners, type Corners, valid } from '../vision/grid';
import { describe } from '../game/describe';
import { detect } from '../game/detect';
import { Button, s } from './common';
import { Grid } from './Grid';

export type Reference = { corners: Corners; colors: Scan };
type Props = {
  game: Chess;
  previous?: Reference;
  cancel: () => void;
  accept: (frame: Reference, move?: Move) => void;
};

export function Capture({ game, previous, cancel, accept }: Props) {
  const camera = useRef<CameraView>(null);
  const [permission, ask] = useCameraPermissions();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState<Awaited<ReturnType<typeof photograph>>>();
  const [corners, setCorners] = useState(previous?.corners ?? initialCorners);
  const [found, setFound] = useState(false);
  const [result, setResult] = useState<{ frame: Reference } & ReturnType<typeof detect>>();
  const { width, height } = useWindowDimensions();

  async function shoot() {
    if (!camera.current || !ready || busy) return;
    setBusy(true);
    try {
      const image = await photograph(camera.current);
      const grid = findBoard(image, previous?.colors);
      setFound(!!grid);
      if (grid) setCorners(grid);
      setPhoto(image);
      setReady(false);
    } catch (e) {
      Alert.alert('Опитай да снимаш пак', String(e));
    } finally {
      setBusy(false);
    }
  }

  if (!permission?.granted)
    return (
      <View style={s.body}>
        <Text style={s.title}>Разреши камерата</Text>
        <Text style={s.note}>Снимките се обработват на телефона.</Text>
        <Button
          label="Разреши"
          onPress={() => (permission?.canAskAgain ? ask() : Linking.openSettings())}
        />
        <Button secondary label="Назад" onPress={cancel} />
      </View>
    );

  if (!photo)
    return (
      <View style={[s.page, s.body]}>
        <Text style={s.title}>{previous ? 'Снимай след един ход' : 'Снимай текущата позиция'}</Text>
        <Text style={s.note}>
          Покажи всички полета. Дръж телефона високо и изчакай ръцете да се махнат.
        </Text>
        <CameraView
          ref={camera}
          style={{ flex: 1 }}
          facing="back"
          onCameraReady={() => setReady(true)}
          onMountError={(error) => Alert.alert('Камерата не е достъпна', error.message)}
        />
        <Button
          label={busy ? 'Чета снимката…' : 'Снимай'}
          onPress={shoot}
          disabled={!ready || busy}
        />
        <Button secondary label="Назад" onPress={cancel} disabled={busy} />
      </View>
    );

  const ratio = photo.width / photo.height;
  const shown = Math.min(width - 44, height * 0.57 * ratio);
  function change(next: Corners) {
    // Старата оценка е за друга рамка. Изчистваме я при всяко преместване.
    setCorners(next);
    setResult(undefined);
  }
  const canScan = valid(corners);
  const action = previous ? 'Намери хода' : 'Запомни позицията';
  function analyze() {
    if (!photo || !canScan) return;
    const frame = { corners, colors: scan(photo, corners) };
    if (!previous) return accept(frame);
    // При потвърждение използваме точно цветовете, от които е предложен ходът.
    setResult({ frame, ...detect(game, previous.colors, frame.colors) });
  }

  return (
    <ScrollView contentContainerStyle={s.body}>
      <Text style={s.note}>
        {found ? 'Провери решетката.' : 'Намести кръгчетата върху ъглите на полетата.'} a1 е в
        долния ляв ъгъл откъм играча, който започва.
      </Text>
      <Grid
        uri={photo.uri}
        width={shown}
        height={shown / ratio}
        corners={corners}
        change={change}
      />
      {result && (
        <View style={s.hint}>
          <Text style={s.note}>{result.message}</Text>
          {result.moves.map((m) => (
            <Button
              key={m.lan}
              label={'Да · ' + describe(m)}
              onPress={() => accept(result.frame, m)}
            />
          ))}
        </View>
      )}
      {!result && (
        <Button
          disabled={!canScan}
          onPress={analyze}
          label={canScan ? action : 'Поправи рамката'}
        />
      )}
      <View style={s.row}>
        <Button
          secondary
          label="Завърти означенията"
          onPress={() => change([corners[1], corners[2], corners[3], corners[0]])}
        />
        <Button
          secondary
          label="Снимай пак"
          onPress={() => {
            setPhoto(undefined);
            setResult(undefined);
          }}
        />
      </View>
      <Button secondary label="Назад към дъската" onPress={cancel} />
    </ScrollView>
  );
}
