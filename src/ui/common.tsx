import { Pressable, StyleSheet, Text } from 'react-native';

export function Button({
  label,
  onPress,
  secondary,
  disabled,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        secondary && s.secondary,
        (disabled || pressed) && { opacity: 0.5 },
      ]}
    >
      <Text style={[s.buttonText, secondary && { color: '#164e43' }]}>{label}</Text>
    </Pressable>
  );
}

// Общата палитра и размерите на бутоните са еднакви на трите екрана.
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#f7f6f0' },
  body: { padding: 16, gap: 12, paddingBottom: 36 },
  row: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  title: { color: '#143c35', fontWeight: '800', fontSize: 26 },
  note: { color: '#3e554f', fontSize: 16, lineHeight: 23 },
  label: { color: '#226455', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, gap: 10 },
  hint: { backgroundColor: '#ffebbc', borderRadius: 14, padding: 12, gap: 6 },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    backgroundColor: '#15624f',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 15,
  },
  secondary: { backgroundColor: '#deece5', flexGrow: 1 },
  buttonText: { color: '#fff', textAlign: 'center', fontWeight: '700', fontSize: 16 },
});
