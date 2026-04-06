import {createSlice, createAsyncThunk} from '@reduxjs/toolkit';
import {Network} from '../../types';
import {NETWORKS, DEFAULT_NETWORK} from '../../constants/networks';
import {blockchainService} from '../../services/blockchainService';
import {storageService} from '../../services/storageService';

interface NetworkState {
  currentNetwork: Network;
  networks: Network[];
}

const initialState: NetworkState = {
  currentNetwork: DEFAULT_NETWORK,
  networks: Object.values(NETWORKS),
};

export const setNetwork = createAsyncThunk(
  'network/setNetwork',
  async (network: Network) => {
    blockchainService.initProvider(network);
    storageService.saveNetwork(network.id);
    return network;
  },
);

export const initNetwork = createAsyncThunk(
  'network/initNetwork',
  async (networkId: string | null) => {
    const network = networkId ? NETWORKS[networkId] : DEFAULT_NETWORK;
    const resolved = network || DEFAULT_NETWORK;
    blockchainService.initProvider(resolved);
    return resolved;
  },
);

const networkSlice = createSlice({
  name: 'network',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(setNetwork.fulfilled, (state, action) => {
        state.currentNetwork = action.payload;
      })
      .addCase(initNetwork.fulfilled, (state, action) => {
        state.currentNetwork = action.payload;
      });
  },
});

export default networkSlice.reducer;
