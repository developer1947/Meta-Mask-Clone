import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {Token} from '../../types';
import {COLORS, BORDER_RADIUS, FONT_SIZE, SPACING} from '../../constants/theme';

const TOKEN_COLORS = [
  '#627EEA', '#F3841E', '#26A17B', '#2775CA', '#E84142',
  '#8247E5', '#F0B90B', '#037DD6', '#1AAB9B', '#CF202F',
];

function getTokenColor(symbol: string): string {
  let hash = 0;
  for (let i = 0; i < symbol.length; i++) {
    hash = symbol.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TOKEN_COLORS[Math.abs(hash) % TOKEN_COLORS.length];
}

interface TokenItemProps {
  token: Token;
  onPress?: (token: Token) => void;
}

function TokenItem({token, onPress}: TokenItemProps) {
  const color = getTokenColor(token.symbol);
  const balance = parseFloat(token.balance || '0');
  const displayBalance =
    balance === 0
      ? '0'
      : balance < 0.0001
      ? '< 0.0001'
      : balance.toFixed(4);

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress?.(token)}
      activeOpacity={onPress ? 0.7 : 1}>
      <View style={[styles.avatar, {backgroundColor: color}]}>
        <Text style={styles.avatarText}>
          {token.symbol.slice(0, 2).toUpperCase()}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.name}>{token.name}</Text>
        <Text style={styles.symbol}>{token.symbol}</Text>
      </View>
      <View style={styles.balance}>
        <Text style={styles.balanceAmount}>{displayBalance}</Text>
        <Text style={styles.balanceSymbol}>{token.symbol}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default React.memo(TokenItem);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.sm,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FONT_SIZE.sm,
  },
  info: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  symbol: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
  balance: {
    alignItems: 'flex-end',
  },
  balanceAmount: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  balanceSymbol: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.sm,
    marginTop: 2,
  },
});
