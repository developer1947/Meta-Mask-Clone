import React, {useEffect, useCallback, useMemo} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';

import {RootState, AppDispatch} from '../../store';
import {fetchBalance, fetchTokenBalances} from '../../store/slices/walletSlice';
import {setNetwork} from '../../store/slices/networkSlice';
import {lock} from '../../store/slices/authSlice';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';
import {NETWORKS} from '../../constants/networks';
import TokenItem from '../../components/common/TokenItem';
import NetworkBadge from '../../components/common/NetworkBadge';
import {Network, Token} from '../../types';
import {walletService} from '../../services/walletService';

export default function DashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<any>();
  const {address, balance, tokens, isLoadingBalance} = useSelector(
    (state: RootState) => state.wallet,
  );
  const {currentNetwork} = useSelector((state: RootState) => state.network);
  const [networkModal, setNetworkModal] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const refresh = useCallback(() => {
    if (address) {
      dispatch(fetchBalance(address));
      dispatch(fetchTokenBalances());
    }
  }, [address, dispatch]);

  useEffect(() => {
    refresh();
  }, [address, currentNetwork, refresh]);

  const handleCopy = useCallback(() => {
    Clipboard.setString(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [address]);

  const handleNetworkSelect = useCallback((network: Network) => {
    dispatch(setNetwork(network));
    setNetworkModal(false);
    setTimeout(() => refresh(), 300);
  }, [dispatch, refresh]);

  const handleTokenPress = useCallback((token: Token) => {
    if (!token.isNative) {
      navigation.navigate('Send', {
        tokenAddress: token.address,
        tokenSymbol: token.symbol,
        decimals: token.decimals,
      });
    }
  }, [navigation]);

  const shortAddr = useMemo(() => walletService.truncateAddress(address), [address]);
  const displayBalance = useMemo(() => parseFloat(balance || '0').toFixed(6), [balance]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <NetworkBadge onPress={() => setNetworkModal(true)} />
        <TouchableOpacity
          style={styles.lockBtn}
          onPress={() => dispatch(lock())}>
          <Text style={styles.lockIcon}>🔒</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoadingBalance}
            onRefresh={refresh}
            tintColor={COLORS.primary}
          />
        }>
        {/* Balance card */}
        <View style={styles.balanceCard}>
          <TouchableOpacity style={styles.addressRow} onPress={handleCopy}>
            <Text style={styles.addressText}>{shortAddr}</Text>
            <Text style={styles.copyIcon}>{copied ? '✅' : '📋'}</Text>
          </TouchableOpacity>
          <Text style={styles.balanceAmount}>{displayBalance}</Text>
          <Text style={styles.balanceSymbol}>{currentNetwork.symbol}</Text>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Send', {})}>
            <View style={[styles.actionIcon, {backgroundColor: COLORS.primary + '22'}]}>
              <Text style={styles.actionEmoji}>↑</Text>
            </View>
            <Text style={styles.actionLabel}>Send</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('Receive')}>
            <View style={[styles.actionIcon, {backgroundColor: COLORS.secondary + '22'}]}>
              <Text style={styles.actionEmoji}>↓</Text>
            </View>
            <Text style={styles.actionLabel}>Receive</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={() => navigation.navigate('AddToken')}>
            <View style={[styles.actionIcon, {backgroundColor: COLORS.success + '22'}]}>
              <Text style={styles.actionEmoji}>＋</Text>
            </View>
            <Text style={styles.actionLabel}>Add Token</Text>
          </TouchableOpacity>
        </View>

        {/* Token list */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assets</Text>
          {tokens.length === 0 ? (
            <View style={styles.emptyTokens}>
              <Text style={styles.emptyText}>No tokens yet</Text>
            </View>
          ) : (
            tokens.map(token => (
              <TokenItem
                key={`${token.symbol}_${token.address}`}
                token={token}
                onPress={token.isNative ? undefined : handleTokenPress}
              />
            ))
          )}
        </View>
      </ScrollView>

      {/* Network selection modal */}
      <Modal
        visible={networkModal}
        transparent
        animationType="slide"
        onRequestClose={() => setNetworkModal(false)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setNetworkModal(false)}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Select Network</Text>
            {Object.values(NETWORKS).map(network => (
              <TouchableOpacity
                key={network.id}
                style={[
                  styles.networkItem,
                  currentNetwork.id === network.id && styles.networkItemActive,
                ]}
                onPress={() => handleNetworkSelect(network)}>
                <View
                  style={[
                    styles.networkDot,
                    {
                      backgroundColor: network.isTestnet
                        ? COLORS.warning
                        : COLORS.success,
                    },
                  ]}
                />
                <View style={styles.networkInfo}>
                  <Text style={styles.networkName}>{network.name}</Text>
                  <Text style={styles.networkSymbol}>{network.symbol}</Text>
                </View>
                {currentNetwork.id === network.id && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: COLORS.background},
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  lockBtn: {padding: SPACING.xs},
  lockIcon: {fontSize: 20},
  balanceCard: {
    marginHorizontal: SPACING.lg,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    backgroundColor: COLORS.surfaceLight,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
    gap: SPACING.xs,
  },
  addressText: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontFamily: 'monospace',
  },
  copyIcon: {fontSize: 14},
  balanceAmount: {
    fontSize: FONT_SIZE.xxxl,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  balanceSymbol: {
    fontSize: FONT_SIZE.lg,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
  },
  actionBtn: {alignItems: 'center', gap: SPACING.sm},
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionEmoji: {
    fontSize: FONT_SIZE.xl,
    fontWeight: '700',
    color: COLORS.text,
  },
  actionLabel: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  section: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
  sectionTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  emptyTokens: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyText: {color: COLORS.textMuted, fontSize: FONT_SIZE.md},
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
  modalTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  networkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.surfaceLight,
  },
  networkItemActive: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '11',
  },
  networkDot: {width: 10, height: 10, borderRadius: 5, marginRight: SPACING.md},
  networkInfo: {flex: 1},
  networkName: {color: COLORS.text, fontSize: FONT_SIZE.md, fontWeight: '600'},
  networkSymbol: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
  checkmark: {color: COLORS.primary, fontSize: FONT_SIZE.lg, fontWeight: '700'},
});
