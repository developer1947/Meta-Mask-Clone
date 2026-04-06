import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {COLORS, BORDER_RADIUS, FONT_SIZE} from '../../constants/theme';

interface PinPadProps {
  onPress: (num: string) => void;
  onDelete: () => void;
  onBiometric?: () => void;
  showBiometric?: boolean;
}

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['biometric', '0', 'delete'],
];

export default function PinPad({
  onPress,
  onDelete,
  onBiometric,
  showBiometric = false,
}: PinPadProps) {
  return (
    <View style={styles.container}>
      {KEYS.map((row, i) => (
        <View key={i} style={styles.row}>
          {row.map(key => {
            if (key === 'delete') {
              return (
                <TouchableOpacity
                  key={key}
                  style={styles.key}
                  onPress={onDelete}
                  activeOpacity={0.7}>
                  <Text style={styles.deleteText}>⌫</Text>
                </TouchableOpacity>
              );
            }
            if (key === 'biometric') {
              return (
                <TouchableOpacity
                  key={key}
                  style={styles.key}
                  onPress={showBiometric ? onBiometric : undefined}
                  activeOpacity={showBiometric ? 0.7 : 1}>
                  {showBiometric ? (
                    <Text style={styles.keyText}>👆</Text>
                  ) : (
                    <View />
                  )}
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity
                key={key}
                style={styles.key}
                onPress={() => onPress(key)}
                activeOpacity={0.7}>
                <Text style={styles.keyText}>{key}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  key: {
    width: 90,
    height: 64,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyText: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '500',
    color: COLORS.text,
  },
  deleteText: {
    fontSize: FONT_SIZE.xl,
    color: COLORS.textSecondary,
  },
});
