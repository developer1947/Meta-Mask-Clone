import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Transaction} from '../../types';
import {COLORS, BORDER_RADIUS, FONT_SIZE, SPACING} from '../../constants/theme';
import {walletService} from '../../services/walletService';

interface TransactionItemProps {
  transaction: Transaction;
  walletAddress: string;
  onPress?: (tx: Transaction) => void;
}

export default function TransactionItem({
  transaction,
  walletAddress,
  onPress,
}: TransactionItemProps) {
  const isSent =
    transaction.from.toLowerCase() === walletAddress.toLowerCase();
  const statusColor =
    transaction.status === 'success'
      ? COLORS.success
      : transaction.status === 'failed'
      ? COLORS.error
      : COLORS.warning;

  const date = new Date(transaction.timestamp);
  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(transaction)}
      activeOpacity={0.7}>
      <View
        style={[
          styles.iconWrapper,
          {backgroundColor: isSent ? '#3D1A0A' : '#0A1F0A'},
        ]}>
        <Text style={styles.icon}>{isSent ? '↑' : '↓'}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.type}>{isSent ? 'Sent' : 'Received'}</Text>
        <Text style={styles.address}>
          {isSent
            ? `To: ${walletService.truncateAddress(transaction.to)}`
            : `From: ${walletService.truncateAddress(transaction.from)}`}
        </Text>
        <Text style={styles.date}>{dateStr}</Text>
      </View>
      <View style={styles.right}>
        <Text
          style={[
            styles.amount,
            {color: isSent ? COLORS.error : COLORS.success},
          ]}>
          {isSent ? '-' : '+'}
          {parseFloat(transaction.value).toFixed(6)}{' '}
          {transaction.tokenSymbol || ''}
        </Text>
        <View style={[styles.statusBadge, {backgroundColor: statusColor + '22'}]}>
          <Text style={[styles.statusText, {color: statusColor}]}>
            {transaction.status}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: FONT_SIZE.lg,
    fontWeight: '700',
    color: COLORS.text,
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  type: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  address: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
  date: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    marginTop: 2,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FONT_SIZE.sm,
    fontWeight: '600',
  },
  statusBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    fontSize: FONT_SIZE.xs,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});
