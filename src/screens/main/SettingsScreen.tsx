import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal, TextInput} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {NativeStackNavigationProp} from '@react-navigation/native-stack';
import ReactNativeBiometrics from 'react-native-biometrics';

import {AppDispatch, RootState} from '../../store';
import {lock, setNoWallet} from '../../store/slices/authSlice';
import {clearWallet} from '../../store/slices/walletSlice';
import {storageService} from '../../services/storageService';
import {walletService} from '../../services/walletService';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';
import {RootStackParamList} from '../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;
const rnBiometrics = new ReactNativeBiometrics();

function SettingRow({
  icon,
  label,
  sublabel,
  onPress,
  right,
  danger,
}: {
  icon: string;
  label: string;
  sublabel?: string;
  onPress?: () => void;
  right?: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}>
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <View>
          <Text style={[styles.settingLabel, danger && {color: COLORS.error}]}>
            {label}
          </Text>
          {sublabel && <Text style={styles.settingSubLabel}>{sublabel}</Text>}
        </View>
      </View>
      {right || (onPress && <Text style={styles.chevron}>›</Text>)}
    </TouchableOpacity>
  );
}

export default function SettingsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const {address} = useSelector((state: RootState) => state.wallet);
  const {currentNetwork} = useSelector((state: RootState) => state.network);

  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [showMnemonicModal, setShowMnemonicModal] = useState(false);
  const [mnemonic, setMnemonic] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [pinAction, setPinAction] = useState<'mnemonic' | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const [enabled, {available}] = await Promise.all([
      storageService.isBiometricEnabled(),
      rnBiometrics.isSensorAvailable().catch(() => ({available: false})),
    ]);
    setBiometricEnabled(enabled);
    setBiometricAvailable(available);
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (value) {
      try {
        const {success} = await rnBiometrics.simplePrompt({
          promptMessage: 'Authenticate to enable biometrics',
          cancelButtonText: 'Cancel',
        });
        if (success) {
          await storageService.setBiometricEnabled(true);
          setBiometricEnabled(true);
        }
      } catch {
        Alert.alert('Error', 'Biometric authentication failed');
      }
    } else {
      await storageService.setBiometricEnabled(false);
      setBiometricEnabled(false);
    }
  };

  const handleShowMnemonic = () => {
    setPinInput('');
    setPinError('');
    setPinAction('mnemonic');
    setShowPinModal(true);
  };

  const handlePinConfirm = async () => {
    const valid = await walletService.verifyPin(pinInput);
    if (!valid) {
      setPinError('Incorrect PIN');
      setPinInput('');
      return;
    }
    setShowPinModal(false);
    if (pinAction === 'mnemonic') {
      const m = await storageService.getMnemonic();
      if (!m) {
        Alert.alert(
          'Not Available',
          'This wallet was imported via private key — no recovery phrase available.',
        );
        return;
      }
      setMnemonic(m);
      setShowMnemonicModal(true);
    }
  };

  const handleDeleteWallet = () => {
    Alert.alert(
      'Delete Wallet',
      'This will permanently remove your wallet from this device. Make sure you have your recovery phrase backed up.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await storageService.clearAll();
            dispatch(clearWallet());
            dispatch(setNoWallet());
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Settings</Text>

        {/* Wallet section */}
        <Text style={styles.sectionLabel}>Wallet</Text>
        <View style={styles.section}>
          <SettingRow
            icon="🏦"
            label="Address"
            sublabel={`${address.slice(0, 10)}...${address.slice(-8)}`}
          />
          <SettingRow
            icon="🌐"
            label="Network"
            sublabel={currentNetwork.name}
          />
        </View>

        {/* Security section */}
        <Text style={styles.sectionLabel}>Security</Text>
        <View style={styles.section}>
          <SettingRow
            icon="🔑"
            label="Change PIN"
            onPress={() => navigation.navigate('ChangePin')}
          />
          {biometricAvailable && (
            <SettingRow
              icon="👆"
              label="Biometric Unlock"
              sublabel={
                biometricEnabled ? 'Enabled' : 'Disabled'
              }
              right={
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleBiometricToggle}
                  trackColor={{
                    false: COLORS.border,
                    true: COLORS.primary,
                  }}
                  thumbColor="#FFFFFF"
                />
              }
            />
          )}
          <SettingRow
            icon="📝"
            label="Show Recovery Phrase"
            sublabel="Keep it private and secure"
            onPress={handleShowMnemonic}
          />
        </View>

        {/* About section */}
        <Text style={styles.sectionLabel}>App</Text>
        <View style={styles.section}>
          <SettingRow
            icon="🔒"
            label="Lock Wallet"
            onPress={() => dispatch(lock())}
          />
        </View>

        {/* Danger zone */}
        <Text style={styles.sectionLabel}>Danger Zone</Text>
        <View style={styles.section}>
          <SettingRow
            icon="🗑️"
            label="Remove Wallet"
            sublabel="Permanently removes wallet from device"
            onPress={handleDeleteWallet}
            danger
          />
        </View>

        <Text style={styles.version}>CryptoWallet v1.0.0</Text>
      </ScrollView>

      {/* PIN entry modal */}
      <Modal
        visible={showPinModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowPinModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.pinSheet}>
            <Text style={styles.modalTitle}>Enter PIN</Text>
            <TextInput
              style={styles.pinInput}
              value={pinInput}
              onChangeText={v => {
                setPinInput(v);
                setPinError('');
              }}
              secureTextEntry
              keyboardType="number-pad"
              maxLength={6}
              placeholder="••••••"
              placeholderTextColor={COLORS.textMuted}
              autoFocus
            />
            {pinError ? (
              <Text style={styles.pinError}>{pinError}</Text>
            ) : null}
            <View style={styles.pinActions}>
              <TouchableOpacity
                style={[styles.pinBtn, {backgroundColor: COLORS.surfaceLight}]}
                onPress={() => setShowPinModal(false)}>
                <Text style={styles.pinBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.pinBtn, {backgroundColor: COLORS.primary}]}
                onPress={handlePinConfirm}>
                <Text style={[styles.pinBtnText, {color: '#FFF'}]}>
                  Confirm
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Mnemonic modal */}
      <Modal
        visible={showMnemonicModal}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowMnemonicModal(false);
          setMnemonic('');
        }}>
        <View style={styles.modalOverlay}>
          <View style={styles.mnemonicSheet}>
            <Text style={styles.modalTitle}>Secret Recovery Phrase</Text>
            <Text style={styles.mnemonicWarning}>
              ⚠️ Never share this with anyone
            </Text>
            <View style={styles.mnemonicGrid}>
              {mnemonic.split(' ').map((word, i) => (
                <View key={i} style={styles.mnemonicWordCard}>
                  <Text style={styles.mnemonicIndex}>{i + 1}</Text>
                  <Text style={styles.mnemonicWord}>{word}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => {
                setShowMnemonicModal(false);
                setMnemonic('');
              }}>
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  sectionLabel: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
    color: COLORS.textMuted,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  section: {
    backgroundColor: COLORS.surface,
    marginHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingLeft: {flexDirection: 'row', alignItems: 'center', gap: SPACING.md},
  settingIcon: {fontSize: 22},
  settingLabel: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontWeight: '500',
  },
  settingSubLabel: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  chevron: {color: COLORS.textMuted, fontSize: FONT_SIZE.xl},
  version: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.sm,
    marginVertical: SPACING.xl,
  },
  pinSheet: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    margin: SPACING.xl,
  },
  pinInput: {
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    color: COLORS.text,
    fontSize: FONT_SIZE.lg,
    textAlign: 'center',
    paddingVertical: SPACING.md,
    letterSpacing: 8,
    marginBottom: SPACING.sm,
  },
  pinError: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  pinActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  pinBtn: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  pinBtnText: {
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  mnemonicSheet: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  mnemonicWarning: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  mnemonicGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  mnemonicWordCard: {
    width: '30%',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.sm,
    padding: SPACING.sm,
    alignItems: 'center',
  },
  mnemonicIndex: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  mnemonicWord: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    fontWeight: '600',
  },
  closeBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#FFFFFF',
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
  },
});
