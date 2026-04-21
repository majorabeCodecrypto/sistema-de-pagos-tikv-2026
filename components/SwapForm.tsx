'use client';

import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { MAINNET_TOKENS } from '@/lib/tokens';
import { TokenSelector } from './TokenSelector';
import { TransactionStatus } from './TransactionStatus';
import { PriceDisplay } from './PriceDisplay';
import { getTokenBalance, formatTokenAmount, publicClient, executeSwapDirect } from '@/lib/uniswap';
import { parseUnits } from 'viem';

const DAI_ABI = [
  {
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function',
    stateMutability: 'nonpayable',
  },
  {
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'approve',
    outputs: [{ name: '', type: 'bool' }],
    type: 'function',
    stateMutability: 'nonpayable',
  },
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
    stateMutability: 'view',
  },
] as const;

export function SwapForm() {
  const [mounted, setMounted] = useState(false);
  const { address, isConnected } = useAccount();
  const [fromToken, setFromToken] = useState(MAINNET_TOKENS.DAI);
  const [toToken, setToToken] = useState(MAINNET_TOKENS.WETH);
  const [fromAmount, setFromAmount] = useState('');
  const [toAmount, setToAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [txStatus, setTxStatus] = useState<'pending' | 'success' | 'error' | null>(null);
  const [txHash, setTxHash] = useState('');
  const [fromBalance, setFromBalance] = useState('0');
  const [toBalance, setToBalance] = useState('0');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!address) return;

    const fetchBalances = async () => {
      try {
        const fromRaw = await getTokenBalance(fromToken.address, address);
        const fromBal = formatTokenAmount(fromRaw, fromToken.decimals);
        setFromBalance(fromBal);

        const toRaw = await getTokenBalance(toToken.address, address);
        const toBal = formatTokenAmount(toRaw, toToken.decimals);
        setToBalance(toBal);
      } catch (error) {
        console.error('Error fetching balances:', error);
      }
    };

    fetchBalances();
    const interval = setInterval(fetchBalances, 5000);
    return () => clearInterval(interval);
  }, [address, fromToken, toToken]);

  const handleSwap = async () => {
    if (!address || !fromAmount || !toAmount) return;

    setTxStatus('pending');
    try {
      const fromAmountWei = parseUnits(fromAmount, fromToken.decimals);
      const toAmountWei = parseUnits(toAmount, toToken.decimals);

      const slippageBps = Math.floor(Number(slippage) * 100);
      const minAmountOut = toAmountWei - (toAmountWei * BigInt(slippageBps)) / BigInt(10000);

      const hash = await executeSwapDirect(
        fromToken.address,
        toToken.address,
        fromAmountWei,
        minAmountOut,
        address
      );

      await publicClient.waitForTransactionReceipt({ hash });

      setTxStatus('success');
      setTxHash(hash);
      setFromAmount('');
      setToAmount('');
    } catch (error) {
      setTxStatus('error');
      console.error('Swap failed:', error);
    }
  };

  const handleReverseTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount('');
    setToAmount('');
  };

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    if (value && !isNaN(Number(value))) {
      let rate = 500;

      if (fromToken.symbol === 'WETH' && toToken.symbol === 'DAI') {
        rate = 500;
        const estimated = (Number(value) * rate).toFixed(2);
        setToAmount(estimated);
      } else if (fromToken.symbol === 'DAI' && toToken.symbol === 'WETH') {
        rate = 500;
        const estimated = (Number(value) / rate).toFixed(6);
        setToAmount(estimated);
      } else {
        const estimated = Number(value).toFixed(6);
        setToAmount(estimated);
      }
    } else {
      setToAmount('');
    }
  };

  if (!mounted) {
    return <div className="text-center py-8 text-zinc-500">Loading...</div>;
  }

  if (!isConnected || !address) {
    return (
      <div className="text-center py-8">
        <p className="text-zinc-500 dark:text-zinc-400 mb-4">
          Connect your wallet to start swapping
        </p>
        <p className="text-sm text-zinc-400 dark:text-zinc-500">
          Use the "Connect Wallet" button in the header
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Account Info */}
      <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
        <p className="text-sm font-semibold text-green-900 dark:text-green-200">
          ✓ Wallet Connected
        </p>
        <p className="text-xs text-green-800 dark:text-green-300 mt-1 font-mono">
          {address.slice(0, 6)}...{address.slice(-4)}
        </p>
      </div>

      {/* From Token */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          From
        </label>
        <div className="space-y-2">
          <TokenSelector token={fromToken} onSelect={setFromToken} />
          <input
            type="number"
            placeholder="0.00"
            value={fromAmount}
            onChange={(e) => handleFromAmountChange(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-600 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Balance: {fromBalance}
          </div>
        </div>
      </div>

      {/* Reverse Button */}
      <div className="flex justify-center">
        <button
          onClick={handleReverseTokens}
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
        >
          ↕️
        </button>
      </div>

      {/* To Token */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          To
        </label>
        <div className="space-y-2">
          <TokenSelector token={toToken} onSelect={setToToken} />
          <input
            type="number"
            placeholder="0.00"
            value={toAmount}
            readOnly
            className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-600 rounded-lg text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 cursor-not-allowed opacity-75"
          />
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            Balance: {toBalance}
          </div>
        </div>
      </div>

      {/* Slippage */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Slippage: {slippage}%
        </label>
        <input
          type="range"
          min="0"
          max="5"
          step="0.1"
          value={slippage}
          onChange={(e) => setSlippage(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Price Display */}
      {fromAmount && toAmount && (
        <PriceDisplay
          fromToken={fromToken}
          toToken={toToken}
          fromAmount={fromAmount}
          toAmount={toAmount}
        />
      )}

      {/* Transaction Status */}
      {txStatus && <TransactionStatus status={txStatus} txHash={txHash} />}

      {/* Swap Button */}
      <button
        onClick={handleSwap}
        disabled={!fromAmount || txStatus === 'pending'}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
      >
        {txStatus === 'pending' ? 'Swapping...' : 'Swap'}
      </button>
    </div>
  );
}
