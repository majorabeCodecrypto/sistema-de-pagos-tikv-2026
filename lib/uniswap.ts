import { createPublicClient, http, parseUnits, defineChain } from 'viem';
import { mainnet } from 'viem/chains';
import { MAINNET_TOKENS } from './tokens';
import { Token, CurrencyAmount, TradeType } from '@uniswap/sdk-core';

declare global {
  interface Window {
    ethereum?: any;
  }
}

const anvil = defineChain({
  id: 31337,
  name: 'Anvil',
  network: 'anvil',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['http://localhost:8545'] },
  },
});

const UNISWAP_V2_ROUTER = '0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D';

const ERC20_ABI = [
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: 'balance', type: 'uint256' }],
  },
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
] as const;

const UNISWAP_V2_ROUTER_ABI = [
  {
    inputs: [
      { name: 'amountIn', type: 'uint256' },
      { name: 'amountOutMin', type: 'uint256' },
      { name: 'path', type: 'address[]' },
      { name: 'to', type: 'address' },
      { name: 'deadline', type: 'uint256' },
    ],
    name: 'swapExactTokensForTokens',
    outputs: [{ name: 'amounts', type: 'uint256[]' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const publicClient = createPublicClient({
  chain: anvil,
  transport: http('http://localhost:8545'),
});

export async function getTokenBalance(
  tokenAddress: string,
  userAddress: string
): Promise<string> {
  try {
    const data = await publicClient.readContract({
      address: tokenAddress as `0x${string}`,
      abi: [
        {
          name: 'balanceOf',
          type: 'function',
          stateMutability: 'view',
          inputs: [{ name: 'account', type: 'address' }],
          outputs: [{ name: 'balance', type: 'uint256' }],
        },
      ],
      functionName: 'balanceOf',
      args: [userAddress as `0x${string}`],
    });

    return String(data);
  } catch (error) {
    console.error('Error fetching balance:', error);
    return '0';
  }
}

export function formatTokenAmount(
  amount: string | bigint,
  decimals: number
): string {
  const bn = typeof amount === 'string' ? BigInt(amount) : amount;
  const divisor = BigInt(10 ** decimals);
  const whole = bn / divisor;
  const fraction = bn % divisor;

  if (fraction === 0n) {
    return whole.toString();
  }

  const fractionStr = fraction
    .toString()
    .padStart(decimals, '0')
    .replace(/0+$/, '');

  return `${whole}.${fractionStr}`;
}

export function parseTokenAmount(
  amount: string,
  decimals: number
): bigint {
  const [whole, fraction = ''] = amount.split('.');
  const fractionPadded = fraction.padEnd(decimals, '0');
  return BigInt(whole + fractionPadded);
}

export async function approveToken(
  walletClient: any,
  tokenAddress: string,
  spender: string,
  amount: bigint
): Promise<string> {
  const hash = await walletClient.writeContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [spender as `0x${string}`, amount],
  });

  return hash;
}

export async function checkAllowance(
  tokenAddress: string,
  owner: string,
  spender: string
): Promise<bigint> {
  const allowance = await publicClient.readContract({
    address: tokenAddress as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'allowance',
    args: [owner as `0x${string}`, spender as `0x${string}`],
  });

  return allowance as bigint;
}


export async function executeSwapWithRetry(
  walletClient: any,
  tokenIn: string,
  tokenOut: string,
  amountIn: bigint,
  minAmountOut: bigint,
  recipient: string
): Promise<`0x${string}`> {
  // Approve the router
  await approveToken(walletClient, tokenIn, UNISWAP_V2_ROUTER, amountIn);

  // Set deadline to 10 minutes from now
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 600);

  // Execute swap with V2 Router
  const hash = await walletClient.writeContract({
    address: UNISWAP_V2_ROUTER as `0x${string}`,
    abi: UNISWAP_V2_ROUTER_ABI,
    functionName: 'swapExactTokensForTokens',
    args: [
      amountIn,
      minAmountOut,
      [tokenIn as `0x${string}`, tokenOut as `0x${string}`],
      recipient as `0x${string}`,
      deadline,
    ],
  });

  console.log(`V2 Swap executed successfully`);
  return hash;
}

export async function executeSwap(
  walletClient: any,
  tokenIn: string,
  tokenOut: string,
  amountIn: bigint,
  minAmountOut: bigint,
  recipient: string
): Promise<`0x${string}`> {
  return executeSwapWithRetry(walletClient, tokenIn, tokenOut, amountIn, minAmountOut, recipient);
}

export async function executeSwapDirect(
  tokenIn: string,
  tokenOut: string,
  amountIn: bigint,
  minAmountOut: bigint,
  recipient: string
): Promise<`0x${string}`> {
  const { createWalletClient, custom } = await import('viem');

  if (!window.ethereum) {
    throw new Error('MetaMask not available. Please install MetaMask.');
  }

  const walletClient = createWalletClient({
    chain: anvil,
    transport: custom(window.ethereum),
  });

  // Approve the router
  await walletClient.writeContract({
    address: tokenIn as `0x${string}`,
    abi: ERC20_ABI,
    functionName: 'approve',
    args: [UNISWAP_V2_ROUTER as `0x${string}`, amountIn],
    account: recipient as `0x${string}`,
  });

  // Set deadline to 10 minutes from now
  const deadline = BigInt(Math.floor(Date.now() / 1000) + 600);

  // Execute swap
  const hash = await walletClient.writeContract({
    address: UNISWAP_V2_ROUTER as `0x${string}`,
    abi: UNISWAP_V2_ROUTER_ABI,
    functionName: 'swapExactTokensForTokens',
    args: [
      amountIn,
      minAmountOut,
      [tokenIn as `0x${string}`, tokenOut as `0x${string}`],
      recipient as `0x${string}`,
      deadline,
    ],
    account: recipient as `0x${string}`,
  });

  console.log('Swap executed:', hash);
  return hash;
}
