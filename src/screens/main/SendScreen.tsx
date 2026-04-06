import React, {useState, useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Alert, ActivityIndicator} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import Clipboard from '@react-native-clipboard/clipboard';

import {RootState, AppDispatch} from '../../store';
import {
  sendTransaction,
  confirmTransaction,
  resetSendStatus,
  fetchBalance,
} from '../../store/slices/walletSlice';
import {MainTabParamList} from '../../navigation/types';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';
import {walletService} from '../../services/walletService';
import {blockchainService} from '../../services/blockchainService';
import {GasEstimate, Token} from '../../types';

type Props = BottomTabScreenProps<MainTabParamList, 'Send'>;

export default function SendScreen({route}: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const {address, tokens, isSending, sendStatus, sendError, pendingTxHash} =
    useSelector((state: RootState) => state.wallet);
  const {currentNetwork} = useSelector((state: RootState) => state.network);

  const prefillToken = route.params?.tokenAddress
    ? tokens.find(t => t.address === route.params.tokenAddress)
    : null;

  const [to, setTo] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedToken, setSelectedToken] = useState<Token | null>(
    prefillToken || tokens.find(t => t.isNative) || null,
  );
  const [toError, setToError] = useState('');
  const [amountError, setAmountError] = useState('');
  const [gasEstimate, setGasEstimate] = useState<GasEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [showTokenPicker, setShowTokenPicker] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    dispatch(resetSendStatus());
  }, []);

  useEffect(() => {
    if (sendStatus === 'pending' && pendingTxHash) {
      dispatch(confirmTransaction(pendingTxHash)).then(() => {
        dispatch(fetchBalance(address));
      });
    }
  }, [sendStatus, pendingTxHash]);

  const estimateGas = async () => {
    if (!to || !amount || !walletService.isValidAddress(to)) return;
    setEstimating(true);
    try {
      const est = await blockchainService.estimateGas(
        address,
        to,
        amount,
        selectedToken?.isNative ? undefined : selectedToken?.address,
        selectedToken?.isNative ? undefined : selectedToken?.decimals,
      );
      setGasEstimate(est);
    } catch {
      setGasEstimate(null);
    } finally {
      setEstimating(false);
    }
  };

  const validate = (): boolean => {
    let valid = true;
    setToError('');
    setAmountError('');

    if (!to.trim()) {
      setToError('Recipient address is required');
      valid = false;
    } else if (!walletService.isValidAddress(to.trim())) {
      setToError('Invalid Ethereum address');
      valid = false;
    } else if (to.toLowerCase() === address.toLowerCase()) {
      setToError('Cannot send to yourself');
      valid = false;
    }

    if (!amount.trim()) {
      setAmountError('Amount is required');
      valid = false;
    } else if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      setAmountError('Enter a valid amount');
      valid = false;
    } else if (
      selectedToken &&
      parseFloat(amount) > parseFloat(selectedToken.balance || '0')
    ) {
      setAmountError('Insufficient balance');
      valid = false;
    }

    return valid;
  };

  const handlePreview = async () => {
    if (!validate()) return;
    await estimateGas();
    setShowConfirm(true);
  };

  const handleSend = async () => {
    setShowConfirm(false);
    if (!selectedToken) return;

    dispatch(
      sendTransaction({
        to: to.trim(),
        amount,
        tokenAddress: selectedToken.isNative ? undefined : selectedToken.address,
        decimals: selectedToken.isNative ? undefined : selectedToken.decimals,
        networkId: currentNetwork.id,
        symbol: selectedToken.symbol,
      }),
    );
  };

  const handleMax = () => {
    if (selectedToken) {
      setAmount(selectedToken.balance || '0');
    }
  };

  const handlePaste = async () => {
    const text = await Clipboard.getString();
    setTo(text.trim());
    setToError('');
  };

  const handleReset = () => {
    setTo('');
    setAmount('');
    setGasEstimate(null);
    dispatch(resetSendStatus());
  };

  if (sendStatus === 'success' || sendStatus === 'failed') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.statusContainer}>
          <Text style={styles.statusIcon}>
            {sendStatus === 'success' ? '✅' : '❌'}
          </Text>
          <Text style={styles.statusTitle}>
            {sendStatus === 'success'
              ? 'Transaction Sent!'
              : 'Transaction Failed'}
          </Text>
          {pendingTxHash && (
            <Text style={styles.txHash}>
              {`Hash: ${pendingTxHash.slice(0, 10)}...${pendingTxHash.slice(-8)}`}
            </Text>
          )}
          {sendError && (
            <Text style={styles.errorText}>{sendError}</Text>
          )}
          <Button
            title="Send Another"
            onPress={handleReset}
            style={styles.resetBtn}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>Send</Text>

        {/* Token selector */}
        <TouchableOpacity
          style={styles.tokenSelector}
          onPress={() => setShowTokenPicker(true)}>
          <View style={styles.tokenSelectorLeft}>
            <Text style={styles.tokenSelectorLabel}>Token</Text>
            <Text style={styles.tokenSelectorValue}>
              {selectedToken?.symbol || 'Select token'}
            </Text>
          </View>
          <View style={styles.tokenBalance}>
            <Text style={styles.tokenBalanceText}>
              Balance: {parseFloat(selectedToken?.balance || '0').toFixed(4)}{' '}
              {selectedToken?.symbol}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </View>
        </TouchableOpacity>

        <Input
          label="Recipient Address"
          placeholder="0x..."
          value={to}
          onChangeText={v => {setTo(v); setToError('');}}
          error={toError}
          autoCapitalize="none"
          autoCorrect={false}
          rightLabel="Paste"
          onRightLabelPress={handlePaste}
        />

        <Input
          label="Amount"
          placeholder="0.0"
          value={amount}
          onChangeText={v => {setAmount(v); setAmountError('');}}
          error={amountError}
          keyboardType="decimal-pad"
          rightLabel="MAX"
          onRightLabelPress={handleMax}
        />

        {gasEstimate && (
          <View style={styles.gasCard}>
            <Text style={styles.gasTitle}>Estimated Gas Fee</Text>
            <View style={styles.gasRow}>
              <Text style={styles.gasLabel}>Gas Price</Text>
              <Text style={styles.gasValue}>{parseFloat(gasEstimate.gasPrice).toFixed(2)} Gwei</Text>
            </View>
            <View style={styles.gasRow}>
              <Text style={styles.gasLabel}>Gas Limit</Text>
              <Text style={styles.gasValue}>{gasEstimate.gasLimit}</Text>
            </View>
            <View style={styles.gasRow}>
              <Text style={styles.gasLabel}>Total Fee</Text>
              <Text style={[styles.gasValue, {color: COLORS.warning}]}>
                {parseFloat(gasEstimate.gasFee).toFixed(8)} {currentNetwork.symbol}
              </Text>
            </View>
          </View>
        )}

        <Button
          title={isSending ? 'Sending...' : 'Preview Transaction'}
          onPress={handlePreview}
          loading={isSending}
          style={styles.sendBtn}
        />
      </ScrollView>

      {/* Token picker modal */}
      <Modal
        visible={showTokenPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTokenPicker(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowTokenPicker(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Token</Text>
            {tokens.map(token => (
              <TouchableOpacity
                key={token.address}
                style={[
                  styles.tokenOption,
                  selectedToken?.address === token.address &&
                    styles.tokenOptionActive,
                ]}
                onPress={() => {
                  setSelectedToken(token);
                  setShowTokenPicker(false);
                  setAmount('');
                }}>
                <Text style={styles.tokenOptionSymbol}>{token.symbol}</Text>
                <Text style={styles.tokenOptionBalance}>
                  {parseFloat(token.balance || '0').toFixed(4)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Confirm modal */}
      <Modal
        visible={showConfirm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConfirm(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmSheet}>
            <Text style={styles.modalTitle}>Confirm Transaction</Text>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>To</Text>
              <Text style={styles.confirmValue}>
                {walletService.truncateAddress(to)}
              </Text>
            </View>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>Amount</Text>
              <Text style={styles.confirmValue}>
                {amount} {selectedToken?.symbol}
              </Text>
            </View>
            {gasEstimate && (
              <View style={styles.confirmRow}>
                <Text style={styles.confirmLabel}>Network Fee</Text>
                <Text style={styles.confirmValue}>
                  ~{parseFloat(gasEstimate.gasFee).toFixed(8)}{' '}
                  {currentNetwork.symbol}
                </Text>
              </View>
            )}
            <View style={styles.confirmActions}>
              <Button
                title="Cancel"
                onPress={() => setShowConfirm(false)}
                variant="secondary"
                style={styles.confirmBtn}
              />
              <Button
                title="Confirm Send"
                onPress={handleSend}
                style={styles.confirmBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  scrollContent: {padding: SPACING.lg},
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  tokenSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  tokenSelectorLeft: {},
  tokenSelectorLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginBottom: 4,
  },
  tokenSelectorValue: {
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    fontWeight: '600',
  },
  tokenBalance: {alignItems: 'flex-end'},
  tokenBalanceText: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  chevron: {color: COLORS.textSecondary, fontSize: FONT_SIZE.md},
  gasCard: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  gasTitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  gasRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  gasLabel: {fontSize: FONT_SIZE.sm, color: COLORS.textMuted},
  gasValue: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.text,
    fontWeight: '500',
  },
  sendBtn: {marginTop: SPACING.md},
  statusContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xl,
  },
  statusIcon: {fontSize: 64, marginBottom: SPACING.lg},
  statusTitle: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  txHash: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.md,
    fontFamily: 'monospace',
  },
  errorText: {
    color: COLORS.error,
    fontSize: FONT_SIZE.sm,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  resetBtn: {marginTop: SPACING.lg, width: 200},
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  confirmSheet: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.xl,
    margin: SPACING.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  tokenOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceLight,
    marginBottom: SPACING.sm,
  },
  tokenOptionActive: {
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  tokenOptionSymbol: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  tokenOptionBalance: {color: COLORS.textSecondary, fontSize: FONT_SIZE.md},
  confirmRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  confirmLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZE.md},
  confirmValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
    maxWidth: '60%',
    textAlign: 'right',
  },
  confirmActions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.lg,
  },
  confirmBtn: {flex: 1},
});
