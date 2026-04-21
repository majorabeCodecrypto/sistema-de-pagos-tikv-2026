import { Token } from '@uniswap/sdk-core';

export const MAINNET_TOKENS = {
  DAI: new Token(
    1,
    '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    18,
    'DAI',
    'Dai Stablecoin'
  ),
  WETH: new Token(
    1,
    '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2',
    18,
    'WETH',
    'Wrapped Ether'
  ),
  USDC: new Token(
    1,
    '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    6,
    'USDC',
    'USD Coin'
  ),
};

export const TOKEN_LIST = [
  MAINNET_TOKENS.DAI,
  MAINNET_TOKENS.WETH,
  MAINNET_TOKENS.USDC,
];
