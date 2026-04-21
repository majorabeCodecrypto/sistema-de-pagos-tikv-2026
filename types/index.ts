export interface SwapQuote {
  inputAmount: string;
  outputAmount: string;
  priceImpact: string;
  slippage: string;
  route: string[];
  minimumOutput: string;
}

export interface TransactionState {
  status: 'idle' | 'pending' | 'success' | 'error';
  hash?: string;
  message?: string;
}

export interface TokenBalance {
  token: string;
  balance: string;
  decimals: number;
}
