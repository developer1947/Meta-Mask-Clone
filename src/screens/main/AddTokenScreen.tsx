import React, {useState} from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigation} from '@react-navigation/native';
import {AppDispatch, RootState} from '../../store';
import {addCustomToken} from '../../store/slices/walletSlice';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import {blockchainService} from '../../services/blockchainService';
import {walletService} from '../../services/walletService';
import {COLORS, FONT_SIZE, SPACING, BORDER_RADIUS} from '../../constants/theme';

export default function AddTokenScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const {tokens} = useSelector((state: RootState) => state.wallet);

  const [contractAddress, setContractAddress] = useState('');
  const [addressError, setAddressError] = useState('');
  const [tokenInfo, setTokenInfo] = useState<{
    symbol: string;
    name: string;
    decimals: number;
  } | null>(null);
  const [fetching, setFetching] = useState(false);
  const [adding, setAdding] = useState(false);

  const handleFetchToken = async () => {
    setAddressError('');
    setTokenInfo(null);

    if (!contractAddress.trim()) {
      setAddressError('Token contract address is required');
      return;
    }
    if (!walletService.isValidAddress(contractAddress.trim())) {
      setAddressError('Invalid contract address');
      return;
    }

    const alreadyAdded = tokens.some(
      t => t.address.toLowerCase() === contractAddress.trim().toLowerCase(),
    );
    if (alreadyAdded) {
      setAddressError('This token has already been added');
      return;
    }

    setFetching(true);
    try {
      const info = await blockchainService.getTokenInfo(contractAddress.trim());
      setTokenInfo(info);
    } catch (e) {
      setAddressError('Could not fetch token info. Verify the address and network.');
    } finally {
      setFetching(false);
    }
  };

  const handleAddToken = async () => {
    if (!tokenInfo) return;
    setAdding(true);
    const result = await dispatch(addCustomToken(contractAddress.trim()));
    setAdding(false);

    if (addCustomToken.fulfilled.match(result)) {
      Alert.alert('Token Added', `${tokenInfo.symbol} has been added to your wallet.`, [
        {text: 'OK', onPress: () => navigation.goBack()},
      ]);
    } else {
      Alert.alert('Error', 'Failed to add token. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Add Custom Token</Text>
        <Text style={styles.subtitle}>
          Add any ERC-20 or BEP-20 token by entering its contract address.
        </Text>

        <Input
          label="Token Contract Address"
          placeholder="0x..."
          value={contractAddress}
          onChangeText={v => {
            setContractAddress(v);
            setAddressError('');
            setTokenInfo(null);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          error={addressError}
        />

        <Button
          title={fetching ? 'Looking up...' : 'Look Up Token'}
          onPress={handleFetchToken}
          loading={fetching}
          variant="outline"
          style={styles.lookupBtn}
        />

        {tokenInfo && (
          <View style={styles.tokenPreview}>
            <Text style={styles.previewTitle}>Token Found ✅</Text>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Name</Text>
              <Text style={styles.previewValue}>{tokenInfo.name}</Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Symbol</Text>
              <Text style={styles.previewValue}>{tokenInfo.symbol}</Text>
            </View>
            <View style={styles.previewRow}>
              <Text style={styles.previewLabel}>Decimals</Text>
              <Text style={styles.previewValue}>{tokenInfo.decimals}</Text>
            </View>
            <View style={[styles.previewRow, {borderBottomWidth: 0}]}>
              <Text style={styles.previewLabel}>Contract</Text>
              <Text style={[styles.previewValue, {fontFamily: 'monospace'}]}>
                {`${contractAddress.slice(0, 10)}...${contractAddress.slice(-8)}`}
              </Text>
            </View>
          </View>
        )}
      </View>

      {tokenInfo && (
        <View style={styles.footer}>
          <Button
            title={`Add ${tokenInfo.symbol} to Wallet`}
            onPress={handleAddToken}
            loading={adding}
          />
        </View>
      )}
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
  content: {flex: 1, paddingHorizontal: SPACING.lg, paddingTop: SPACING.lg},
  title: {
    fontSize: FONT_SIZE.xxl,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: SPACING.lg,
  },
  lookupBtn: {marginBottom: SPACING.lg},
  tokenPreview: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.success + '44',
  },
  previewTitle: {
    fontSize: FONT_SIZE.md,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: SPACING.md,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  previewLabel: {color: COLORS.textSecondary, fontSize: FONT_SIZE.md},
  previewValue: {
    color: COLORS.text,
    fontSize: FONT_SIZE.md,
    fontWeight: '500',
  },
  footer: {paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xl},
});
