import {ethers} from 'ethers';
import {Network, Token, GasEstimate} from '../types';

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
  'function transfer(address to, uint256 amount) returns (bool)',
];

let provider: ethers.providers.JsonRpcProvider | null = null;
let currentNetwork: Network | null = null;

export const blockchainService = {
  initProvider(network: Network): void {
    provider = new ethers.providers.JsonRpcProvider(network.rpcUrl);
    currentNetwork = network;
  },

  getProvider(): ethers.providers.JsonRpcProvider {
    if (!provider) {
      throw new Error('Provider not initialized');
    }
    return provider;
  },

  async getBalance(address: string): Promise<string> {
    const p = this.getProvider();
    const balance = await p.getBalance(address);
    return ethers.utils.formatEther(balance);
  },

  async getTokenInfo(tokenAddress: string): Promise<{
    symbol: string;
    name: string;
    decimals: number;
  }> {
    const p = this.getProvider();
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, p);
    const [symbol, name, decimals] = await Promise.all([
      contract.symbol(),
      contract.name(),
      contract.decimals(),
    ]);
    return {symbol, name, decimals};
  },

  async getTokenBalance(
    tokenAddress: string,
    walletAddress: string,
    decimals: number,
  ): Promise<string> {
    const p = this.getProvider();
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, p);
    const balance = await contract.balanceOf(walletAddress);
    return ethers.utils.formatUnits(balance, decimals);
  },

  async estimateGas(
    from: string,
    to: string,
    value: string,
    tokenAddress?: string,
    decimals?: number,
  ): Promise<GasEstimate> {
    const p = this.getProvider();
    const gasPrice = await p.getGasPrice();
    let gasLimit: ethers.BigNumber;

    if (tokenAddress && decimals !== undefined) {
      const contract = new ethers.Contract(tokenAddress, ERC20_ABI, p);
      const amount = ethers.utils.parseUnits(value, decimals);
      gasLimit = await contract.estimateGas.transfer(to, amount, {from});
    } else {
      gasLimit = await p.estimateGas({
        from,
        to,
        value: ethers.utils.parseEther(value || '0'),
      });
    }

    const gasFee = gasPrice.mul(gasLimit);
    return {
      gasPrice: ethers.utils.formatUnits(gasPrice, 'gwei'),
      gasLimit: gasLimit.toString(),
      gasFee: ethers.utils.formatEther(gasFee),
    };
  },

  async sendNative(
    wallet: ethers.Wallet,
    to: string,
    amount: string,
  ): Promise<ethers.providers.TransactionResponse> {
    const connected = wallet.connect(this.getProvider());
    return connected.sendTransaction({
      to,
      value: ethers.utils.parseEther(amount),
    });
  },

  async sendToken(
    wallet: ethers.Wallet,
    tokenAddress: string,
    to: string,
    amount: string,
    decimals: number,
  ): Promise<ethers.providers.TransactionResponse> {
    const connected = wallet.connect(this.getProvider());
    const contract = new ethers.Contract(tokenAddress, ERC20_ABI, connected);
    const parsedAmount = ethers.utils.parseUnits(amount, decimals);
    return contract.transfer(to, parsedAmount);
  },

  async waitForTransaction(
    txHash: string,
  ): Promise<ethers.providers.TransactionReceipt> {
    const p = this.getProvider();
    return p.waitForTransaction(txHash);
  },

  async refreshTokenBalances(
    walletAddress: string,
    tokens: Token[],
  ): Promise<Token[]> {
    const promises = tokens.map(async token => {
      try {
        const balance = await this.getTokenBalance(
          token.address,
          walletAddress,
          token.decimals,
        );
        return {...token, balance};
      } catch {
        return token;
      }
    });
    return Promise.all(promises);
  },

  getExplorerTxUrl(txHash: string): string {
    return currentNetwork
      ? `${currentNetwork.explorer}/tx/${txHash}`
      : '';
  },

  getExplorerAddressUrl(address: string): string {
    return currentNetwork
      ? `${currentNetwork.explorer}/address/${address}`
      : '';
  },
};
