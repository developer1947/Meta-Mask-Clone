import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../navigation/types';
import Button from '../../components/common/Button';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ShowMnemonic'>;

export default function ShowMnemonicScreen({route, navigation}: Props) {
  const {mnemonic} = route.params;
  const words = mnemonic.split(' ');
  const [revealed, setRevealed] = useState(false);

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
        <Text style={styles.title}>Secret Recovery Phrase</Text>
        <Text style={styles.subtitle}>
          Write down these {words.length} words in order. You'll confirm them on
          the next screen.
        </Text>

        <View style={styles.warningRow}>
          <Text style={styles.warningText}>
            🔒 Never share your SRP with anyone, including support staff.
          </Text>
        </View>

        <View style={styles.grid}>
          {words.map((word, index) => (
            <View key={index} style={styles.wordCard}>
              <Text style={styles.wordIndex}>{index + 1}</Text>
              {revealed ? (
                <Text style={styles.word}>{word}</Text>
              ) : (
                <Text style={styles.wordHidden}>••••</Text>
              )}
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.revealBtn}
          onPress={() => setRevealed(v => !v)}>
          <Text style={styles.revealText}>
            {revealed ? '🙈 Hide phrase' : '👁️ Tap to reveal phrase'}
          </Text>
        </TouchableOpacity>

        <View style={styles.tipsCard}>
          <Text style={styles.tipsTitle}>Tips for keeping it safe:</Text>
          {[
            'Store it in a secure physical location',
            'Never store it digitally or online',
            'Do not take a screenshot',
            'Use a fireproof safe or similar',
          ].map((tip, i) => (
            <Text key={i} style={styles.tip}>
              • {tip}
            </Text>
          ))}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="I've Written It Down →"
          onPress={() =>
            navigation.navigate('ConfirmMnemonic', {mnemonic})
          }
          disabled={!revealed}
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
    marginBottom: SPACING.md,
  },
  warningRow: {
    backgroundColor: '#1F0A0A',
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    marginBottom: SPACING.lg,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.error,
  },
  warningText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    lineHeight: 18,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  wordCard: {
    width: '30%',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  wordIndex: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  word: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  wordHidden: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  revealBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    marginBottom: SPACING.md,
  },
  revealText: {
    color: COLORS.primary,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  tipsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  tipsTitle: {
    color: COLORS.text,
    fontWeight: '600',
    fontSize: FONT_SIZE.sm,
    marginBottom: SPACING.sm,
  },
  tip: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 22,
  },
  footer: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
});
