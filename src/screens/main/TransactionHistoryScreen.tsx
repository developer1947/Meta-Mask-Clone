import React from 'react';
import {View, Text, StyleSheet, FlatList, TouchableOpacity, Linking} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useSelector} from 'react-redux';
import {RootState} from '../../store';
import TransactionItem from '../../components/common/TransactionItem';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';
import {Transaction} from '../../types';
import {blockchainService} from '../../services/blockchainService';

export default function TransactionHistoryScreen() {
  const {transactions, address} = useSelector(
    (state: RootState) => state.wallet,
  );
  const {currentNetwork} = useSelector((state: RootState) => state.network);

  const handleTxPress = (tx: Transaction) => {
    const url = `${currentNetwork.explorer}/tx/${tx.hash}`;
    Linking.openURL(url).catch(() => {});
  };

  const networkTxs = transactions.filter(
    tx => tx.networkId === currentNetwork.id,
  );

  const renderEmpty = () => (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>📭</Text>
      <Text style={styles.emptyTitle}>No Transactions Yet</Text>
      <Text style={styles.emptySubtitle}>
        Your transaction history will appear here once you send or receive
        crypto.
      </Text>
    </View>
  );

  const renderItem = ({item}: {item: Transaction}) => (
    <TransactionItem
      transaction={item}
      walletAddress={address}
      onPress={handleTxPress}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>History</Text>
      <Text style={styles.networkNote}>
        Showing transactions on {currentNetwork.name}
      </Text>

      <FlatList
        data={networkTxs}
        keyExtractor={item => item.hash}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          networkTxs.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />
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
    paddingBottom: SPACING.xs,
  },
  networkNote: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  list: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  listEmpty: {flex: 1},
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  emptyIcon: {fontSize: 56, marginBottom: SPACING.md},
  emptyTitle: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
});
