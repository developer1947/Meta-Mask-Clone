import React, {useState, useMemo} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../navigation/types';
import Button from '../../components/common/Button';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ConfirmMnemonic'>;

export default function ConfirmMnemonicScreen({route, navigation}: Props) {
  const {mnemonic} = route.params;
  const originalWords = mnemonic.split(' ');

  const shuffled = useMemo(
    () => [...originalWords].sort(() => Math.random() - 0.5),
    [],
  );

  const [selected, setSelected] = useState<string[]>([]);
  const [remaining, setRemaining] = useState(shuffled);

  const selectWord = (word: string, idx: number) => {
    setSelected(prev => [...prev, word]);
    setRemaining(prev => prev.filter((_, i) => i !== idx));
  };

  const deselectWord = (word: string, idx: number) => {
    setSelected(prev => prev.filter((_, i) => i !== idx));
    setRemaining(prev => [...prev, word]);
  };

  const isComplete = selected.length === originalWords.length;
  const isCorrect = selected.join(' ') === mnemonic;

  const handleConfirm = () => {
    if (!isCorrect) {
      Alert.alert(
        'Incorrect Order',
        'The words are not in the correct order. Please try again.',
      );
      setSelected([]);
      setRemaining(shuffled);
      return;
    }
    navigation.navigate('SetPin', {mnemonic, mode: 'create'});
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Confirm Recovery Phrase</Text>
        <Text style={styles.subtitle}>
          Tap the words in the correct order to confirm you've written them
          down.
        </Text>

        {/* Selected words area */}
        <View style={styles.slotsContainer}>
          <View style={styles.slots}>
            {originalWords.map((_, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.slot,
                  selected[i] ? styles.slotFilled : styles.slotEmpty,
                ]}
                onPress={() =>
                  selected[i] && deselectWord(selected[i], i)
                }
                disabled={!selected[i]}>
                {selected[i] ? (
                  <Text style={styles.slotText}>{selected[i]}</Text>
                ) : (
                  <Text style={styles.slotIndex}>{i + 1}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Word pool */}
        <View style={styles.wordPool}>
          {remaining.map((word, i) => (
            <TouchableOpacity
              key={`${word}-${i}`}
              style={styles.wordChip}
              onPress={() => selectWord(word, i)}
              activeOpacity={0.7}>
              <Text style={styles.wordChipText}>{word}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Confirm"
          onPress={handleConfirm}
          disabled={!isComplete}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  back: {color: COLORS.primary, fontSize: FONT_SIZE.md},
  scroll: {flex: 1},
  scrollContent: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  slotsContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    minHeight: 160,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  slots: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  slot: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.sm,
    minWidth: 70,
    alignItems: 'center',
  },
  slotEmpty: {
    backgroundColor: COLORS.surfaceLight,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  slotFilled: {
    backgroundColor: COLORS.primary + '22',
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  slotIndex: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
  },
  slotText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  wordPool: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  wordChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  wordChipText: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  footer: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
});
