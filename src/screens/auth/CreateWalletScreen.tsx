import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ActivityIndicator, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../navigation/types';
import Button from '../../components/common/Button';
import {walletService} from '../../services/walletService';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'CreateWallet'>;

export default function CreateWalletScreen({navigation}: Props) {
  const [wallet, setWallet] = useState<{
    address: string;
    mnemonic: string;
    privateKey: string;
  } | null>(null);

  useEffect(() => {
    const w = walletService.createWallet();
    setWallet(w);
  }, []);

  if (!wallet) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Create New Wallet</Text>
        <Text style={styles.subtitle}>
          Your wallet has been generated. Proceed to view and back up your
          Secret Recovery Phrase.
        </Text>

        <View style={styles.warningCard}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <Text style={styles.warningTitle}>Important Security Notice</Text>
          <Text style={styles.warningText}>
            Your Secret Recovery Phrase (SRP) is the only way to recover your
            wallet. Never share it with anyone and store it in a secure offline
            location.
          </Text>
        </View>

        <View style={styles.addressCard}>
          <Text style={styles.addressLabel}>Your Wallet Address</Text>
          <Text style={styles.address}>{wallet.address}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Button
          title="View Secret Recovery Phrase →"
          onPress={() =>
            navigation.navigate('ShowMnemonic', {mnemonic: wallet.mnemonic})
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  back: {color: COLORS.primary, fontSize: FONT_SIZE.md},
  content: {flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg},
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
    marginBottom: SPACING.xl,
  },
  warningCard: {
    backgroundColor: '#1F1500',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.warning + '44',
    marginBottom: SPACING.lg,
  },
  warningIcon: {fontSize: 28, marginBottom: SPACING.sm},
  warningTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.warning,
    marginBottom: SPACING.sm,
  },
  warningText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  addressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addressLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  address: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    fontFamily: 'monospace',
  },
  footer: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
});
