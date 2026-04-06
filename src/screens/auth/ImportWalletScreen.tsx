import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {AuthStackParamList} from '../../navigation/types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import {walletService} from '../../services/walletService';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ImportWallet'>;
type ImportMode = 'mnemonic' | 'privateKey';

export default function ImportWalletScreen({navigation}: Props) {
  const [mode, setMode] = useState<ImportMode>('mnemonic');
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const validate = (): boolean => {
    setError('');
    if (!value.trim()) {
      setError('This field is required');
      return false;
    }
    if (mode === 'mnemonic' && !walletService.isValidMnemonic(value)) {
      setError('Invalid Secret Recovery Phrase. Check for typos.');
      return false;
    }
    if (mode === 'privateKey' && !walletService.isValidPrivateKey(value)) {
      setError('Invalid private key format.');
      return false;
    }
    return true;
  };

  const handleImport = () => {
    if (!validate()) {
      return;
    }
    if (mode === 'mnemonic') {
      navigation.navigate('SetPin', {mnemonic: value.trim(), mode: 'create'});
    } else {
      navigation.navigate('SetPin', {
        privateKey: value.trim(),
        mode: 'create',
      });
    }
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
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Import Wallet</Text>
        <Text style={styles.subtitle}>
          Import an existing wallet using your Secret Recovery Phrase or Private
          Key.
        </Text>

        {/* Mode tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, mode === 'mnemonic' && styles.tabActive]}
            onPress={() => {
              setMode('mnemonic');
              setValue('');
              setError('');
            }}>
            <Text
              style={[
                styles.tabText,
                mode === 'mnemonic' && styles.tabTextActive,
              ]}>
              Recovery Phrase
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, mode === 'privateKey' && styles.tabActive]}
            onPress={() => {
              setMode('privateKey');
              setValue('');
              setError('');
            }}>
            <Text
              style={[
                styles.tabText,
                mode === 'privateKey' && styles.tabTextActive,
              ]}>
              Private Key
            </Text>
          </TouchableOpacity>
        </View>

        {mode === 'mnemonic' ? (
          <Input
            label="Secret Recovery Phrase"
            placeholder="Enter your 12 or 24 word phrase, separated by spaces"
            value={value}
            onChangeText={t => {
              setValue(t);
              setError('');
            }}
            multiline
            numberOfLines={4}
            style={styles.textArea}
            autoCapitalize="none"
            autoCorrect={false}
            error={error}
          />
        ) : (
          <Input
            label="Private Key"
            placeholder="Enter your private key (0x...)"
            value={value}
            onChangeText={t => {
              setValue(t);
              setError('');
            }}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            error={error}
          />
        )}

        <View style={styles.warningCard}>
          <Text style={styles.warningText}>
            🔒 Never share your{' '}
            {mode === 'mnemonic' ? 'recovery phrase' : 'private key'} with
            anyone. CryptoWallet will never ask for it outside this screen.
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Import Wallet" onPress={handleImport} />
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
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: 4,
    marginBottom: SPACING.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: SPACING.sm,
  },
  warningCard: {
    backgroundColor: '#1F1500',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
    marginTop: SPACING.md,
  },
  warningText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    lineHeight: 20,
  },
  footer: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
});
