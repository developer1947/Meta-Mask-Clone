import React, {useState, useRef} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Animated} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {useDispatch} from 'react-redux';
import {AuthStackParamList} from '../../navigation/types';
import PinPad from '../../components/common/PinPad';
import {setupWallet} from '../../store/slices/authSlice';
import {AppDispatch} from '../../store';
import {COLORS, FONT_SIZE, SPACING} from '../../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'SetPin'>;
type Step = 'create' | 'confirm';

const PIN_LENGTH = 6;

export default function SetPinScreen({route, navigation}: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const {mnemonic, privateKey} = route.params;

  const [step, setStep] = useState<Step>('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const currentPin = step === 'create' ? pin : confirmPin;
  const setCurrentPin = step === 'create' ? setPin : setConfirmPin;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, {toValue: 10, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: -10, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 10, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 0, duration: 60, useNativeDriver: true}),
    ]).start();
  };

  const handleNumber = (num: string) => {
    if (loading) return;
    const newPin = currentPin + num;
    setCurrentPin(newPin);
    setError('');

    if (newPin.length === PIN_LENGTH) {
      if (step === 'create') {
        setStep('confirm');
      } else {
        handleFinish(newPin);
      }
    }
  };

  const handleDelete = () => {
    if (loading) return;
    setCurrentPin(prev => prev.slice(0, -1));
    setError('');
  };

  const handleFinish = async (confirmedPin: string) => {
    if (confirmedPin !== pin) {
      setError('PINs do not match. Try again.');
      shake();
      setConfirmPin('');
      setStep('create');
      setPin('');
      return;
    }

    setLoading(true);
    const result = await dispatch(
      setupWallet({mnemonic, privateKey, pin: confirmedPin}),
    );
    setLoading(false);

    if (setupWallet.rejected.match(result)) {
      setError((result.payload as string) || 'Setup failed');
      shake();
      setConfirmPin('');
      setStep('create');
      setPin('');
    }
  };

  const dots = Array.from({length: PIN_LENGTH}, (_, i) => ({
    filled: i < currentPin.length,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          {step === 'create' ? 'Create PIN' : 'Confirm PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'create'
            ? 'Set a 6-digit PIN to secure your wallet'
            : 'Re-enter your PIN to confirm'}
        </Text>

        <Animated.View
          style={[styles.dotsRow, {transform: [{translateX: shakeAnim}]}]}>
          {dots.map((dot, i) => (
            <View
              key={i}
              style={[styles.dot, dot.filled ? styles.dotFilled : styles.dotEmpty]}
            />
          ))}
        </Animated.View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PinPad
          onPress={handleNumber}
          onDelete={handleDelete}
          showBiometric={false}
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
  content: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    alignItems: 'center',
    paddingTop: SPACING.xl,
  },
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xxl,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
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
  },
});
