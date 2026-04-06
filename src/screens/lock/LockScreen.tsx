import React, {useState, useRef, useEffect} from 'react';
import {View, Text, StyleSheet, Animated, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import ReactNativeBiometrics from 'react-native-biometrics';
import PinPad from '../../components/common/PinPad';
import {unlockWithPin, unlockDirect} from '../../store/slices/authSlice';
import {AppDispatch, RootState} from '../../store';
import {storageService} from '../../services/storageService';
import {COLORS, FONT_SIZE, SPACING} from '../../constants/theme';

const PIN_LENGTH = 6;
const rnBiometrics = new ReactNativeBiometrics();

export default function LockScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const {walletAddress} = useSelector((state: RootState) => state.auth);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    checkBiometric();
  }, []);

  const checkBiometric = async () => {
    try {
      const enabled = await storageService.isBiometricEnabled();
      if (!enabled) return;
      const {available} = await rnBiometrics.isSensorAvailable();
      setBiometricAvailable(available);
      if (available) {
        setTimeout(() => triggerBiometric(), 500);
      }
    } catch {
      setBiometricAvailable(false);
    }
  };

  const triggerBiometric = async () => {
    try {
      const {success} = await rnBiometrics.simplePrompt({
        promptMessage: 'Unlock your wallet',
        cancelButtonText: 'Use PIN',
      });
      if (success) {
        dispatch(unlockDirect());
      }
    } catch {
      // User cancelled biometric, fall back to PIN
    }
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, {toValue: 12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: -12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 0, duration: 60, useNativeDriver: true}),
    ]).start();
  };

  const handleNumber = async (num: string) => {
    const newPin = pin + num;
    setPin(newPin);
    setError('');

    if (newPin.length === PIN_LENGTH) {
      const result = await dispatch(unlockWithPin(newPin));
      if (unlockWithPin.rejected.match(result)) {
        setError('Incorrect PIN. Try again.');
        shake();
        setPin('');
      }
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : '';

  const dots = Array.from({length: PIN_LENGTH}, (_, i) => ({
    filled: i < pin.length,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.top}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoEmoji}>🔐</Text>
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          {walletAddress && (
            <Text style={styles.address}>{shortAddress}</Text>
          )}
          <Text style={styles.subtitle}>Enter your PIN to unlock</Text>
        </View>

        <Animated.View
          style={[styles.dotsRow, {transform: [{translateX: shakeAnim}]}]}>
          {dots.map((dot, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                dot.filled ? styles.dotFilled : styles.dotEmpty,
              ]}
            />
          ))}
        </Animated.View>

        {error ? <Text style={styles.error}>{error}</Text> : (
          <Text style={styles.spacer} />
        )}

        <PinPad
          onPress={handleNumber}
          onDelete={handleDelete}
          onBiometric={triggerBiometric}
          showBiometric={biometricAvailable}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: SPACING.xl,
  },
  top: {alignItems: 'center', marginBottom: SPACING.xxl},
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.md,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  logoEmoji: {fontSize: 36},
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  address: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  dotEmpty: {
    borderColor: COLORS.border,
    backgroundColor: 'transparent',
  },
  dotFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  error: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    marginBottom: SPACING.lg,
    textAlign: 'center',
    minHeight: 20,
  },
  spacer: {
    minHeight: 20,
    marginBottom: SPACING.lg,
  },
});
