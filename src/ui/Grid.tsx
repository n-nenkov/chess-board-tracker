import React, { useRef } from 'react';
import { Image, View, Text, type GestureResponderEvent } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { projection, valid, type Corners, type Point } from '../vision/grid';

type Props = {
  uri: string;
  width: number;
  height: number;
  corners: Corners;
  change: (corners: Corners) => void;
};

export function Grid({ uri, width, height, corners, change }: Props) {
  const active = useRef(0);
  const labels = ['a8', 'h8', 'h1', 'a1'];
  const project = projection(corners);
  const pixel = (p: Point) => ({ x: p.x * width, y: p.y * height });

  function drag(event: GestureResponderEvent, start = false) {
    const { locationX: x, locationY: y } = event.nativeEvent;
    // Избираме най-близкия ъгъл веднъж. След това той следва пръста.
    if (start) {
      const distances = corners.map(pixel).map((p) => Math.hypot(p.x - x, p.y - y));
      active.current = distances.indexOf(Math.min(...distances));
    }
    const next: Corners = [...corners];
    next[active.current] = {
      x: Math.max(0, Math.min(1, x / width)),
      y: Math.max(0, Math.min(1, y / height)),
    };
    change(next);
  }

  function line(a: Point, b: Point, key: string) {
    const start = pixel(a),
      end = pixel(b);
    return (
      <Line
        key={key}
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
        stroke="#6bffdf"
        strokeWidth={1.4}
        opacity={0.85}
      />
    );
  }

  // Снимката запълва точно тази рамка. Докосването се измерва в същата рамка.
  return (
    <View
      style={{ width, height, alignSelf: 'center' }}
      onStartShouldSetResponder={() => true}
      onResponderGrant={(e) => drag(e, true)}
      onResponderMove={(e) => drag(e)}
      onResponderTerminationRequest={() => false}
    >
      <View pointerEvents="none">
        <Image source={{ uri }} style={{ width, height }} resizeMode="stretch" />
        {valid(corners) && (
          <Svg width={width} height={height} style={{ position: 'absolute' }}>
            {Array.from({ length: 9 }, (_, i) => [
              line(project(i, 0), project(i, 8), 'c' + i),
              line(project(0, i), project(8, i), 'r' + i),
            ])}
          </Svg>
        )}
        {corners.map((corner, i) => (
          <View
            key={i}
            style={{
              position: 'absolute',
              left: corner.x * width - 14,
              top: corner.y * height - 14,
              width: 28,
              height: 28,
              borderRadius: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderColor: '#fff',
              borderWidth: 2,
              backgroundColor: i < 2 ? '#182e2a' : '#ffcc66',
            }}
          >
            <Text
              allowFontScaling={false}
              style={{ color: i < 2 ? 'white' : '#162c27', fontWeight: '700' }}
            >
              {labels[i]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
