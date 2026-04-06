import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {useSelector} from 'react-redux';
import {RootState} from '../../store';
import {COLORS, BORDER_RADIUS, FONT_SIZE, SPACING} from '../../constants/theme';

interface NetworkBadgeProps {
  onPress?: () => void;
}

export default function NetworkBadge({onPress}: NetworkBadgeProps) {
  const {currentNetwork} = useSelector((state: RootState) => state.network);
  const dotColor = currentNetwork.isTestnet ? COLORS.warning : COLORS.success;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}>
      <View style={[styles.dot, {backgroundColor: dotColor}]} />
      <Text style={styles.name}>{currentNetwork.name}</Text>
      {onPress && <Text style={styles.arrow}>▾</Text>}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceLight,
    borderRadius: BORDER_RADIUS.full,
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm + 2,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  name: {
    color: COLORS.text,
    fontSize: FONT_SIZE.sm,
    fontWeight: '500',
  },
  arrow: {
    color: COLORS.textSecondary,
    fontSize: FONT_SIZE.xs,
    marginLeft: 4,
  },
});
