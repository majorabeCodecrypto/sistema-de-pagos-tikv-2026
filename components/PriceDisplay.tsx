'use client';

import { Token } from '@uniswap/sdk-core';

interface PriceDisplayProps {
  fromToken: Token;
  toToken: Token;
  fromAmount: string;
  toAmount: string;
}

export function PriceDisplay({ fromToken, toToken, fromAmount, toAmount }: PriceDisplayProps) {
  if (!fromAmount || !toAmount) {
    return null;
  }

  const fromNum = Number(fromAmount);
  const toNum = Number(toAmount);

  if (fromNum === 0 || toNum === 0) {
    return null;
  }

  // Calculate exchange rates
  const fromToRate = (toNum / fromNum).toFixed(6);
  const toFromRate = (fromNum / toNum).toFixed(6);

  return (
    <div className="space-y-3 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700">
      <div className="flex justify-between items-center">
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          Exchange Rate
        </span>
        <span className="text-sm font-semibold text-zinc-900 dark:text-white">
          1 {fromToken.symbol} = {fromToRate} {toToken.symbol}
        </span>
      </div>

      <div className="flex justify-between items-center">
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          Reverse Rate
        </span>
        <span className="text-sm font-semibold text-zinc-900 dark:text-white">
          1 {toToken.symbol} = {toFromRate} {fromToken.symbol}
        </span>
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-zinc-200 dark:border-zinc-600">
        <span className="text-sm text-zinc-600 dark:text-zinc-400">
          You will receive
        </span>
        <span className="text-sm font-bold text-green-600 dark:text-green-400">
          {toAmount} {toToken.symbol}
        </span>
      </div>
    </div>
  );
}
