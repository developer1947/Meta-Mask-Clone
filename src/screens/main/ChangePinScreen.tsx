import React, {useState, useRef} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Animated, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import PinPad from '../../components/common/PinPad';
import {walletService} from '../../services/walletService';
import {COLORS, FONT_SIZE, SPACING} from '../../constants/theme';

type Step = 'current' | 'new' | 'confirm';
const PIN_LENGTH = 6;

export default function ChangePinScreen() {
  const navigation = useNavigation();
  const [step, setStep] = useState<Step>('current');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const titles: Record<Step, string> = {
    current: 'Enter Current PIN',
    new: 'Enter New PIN',
    confirm: 'Confirm New PIN',
  };
  const subtitles: Record<Step, string> = {
    current: 'Enter your current 6-digit PIN',
    new: 'Choose a new 6-digit PIN',
    confirm: 'Re-enter your new PIN to confirm',
  };

  const activePin =
    step === 'current' ? currentPin : step === 'new' ? newPin : confirmPin;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, {toValue: 12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: -12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 12, duration: 60, useNativeDriver: true}),
      Animated.timing(shakeAnim, {toValue: 0, duration: 60, useNativeDriver: true}),
    ]).start();
  };

  const handleNumber = async (num: string) => {
    const pin = activePin + num;
    setError('');

    if (step === 'current') {
      setCurrentPin(pin);
      if (pin.length === PIN_LENGTH) {
        const valid = await walletService.verifyPin(pin);
        if (!valid) {
          setError('Incorrect PIN');
          shake();
          setCurrentPin('');
        } else {
          setStep('new');
        }
      }
    } else if (step === 'new') {
      setNewPin(pin);
      if (pin.length === PIN_LENGTH) {
        setStep('confirm');
      }
    } else {
      setConfirmPin(pin);
      if (pin.length === PIN_LENGTH) {
        if (pin !== newPin) {
          setError('PINs do not match. Try again.');
          shake();
          setNewPin('');
          setConfirmPin('');
          setStep('new');
        } else {
          const changed = await walletService.changePin(currentPin, pin);
          if (changed) {
            Alert.alert('Success', 'Your PIN has been changed.', [
              {text: 'OK', onPress: () => navigation.goBack()},
            ]);
          } else {
            setError('Failed to change PIN');
            shake();
          }
        }
      }
    }
  };

  const handleDelete = () => {
    setError('');
    if (step === 'current') setCurrentPin(p => p.slice(0, -1));
    else if (step === 'new') setNewPin(p => p.slice(0, -1));
    else setConfirmPin(p => p.slice(0, -1));
  };

  const dots = Array.from({length: PIN_LENGTH}, (_, i) => ({
    filled: i < activePin.length,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{titles[step]}</Text>
        <Text style={styles.subtitle}>{subtitles[step]}</Text>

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

        {error ? <Text style={styles.error}>{error}</Text> : <Text style={styles.spacer} />}

        <PinPad onPress={handleNumber} onDelete={handleDelete} />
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
  spacer: {minHeight: 20, marginBottom: SPACING.lg},
});
