'use client';

interface TransactionStatusProps {
  status: 'pending' | 'success' | 'error';
  txHash: string;
}

export function TransactionStatus({ status, txHash }: TransactionStatusProps) {
  const baseClass =
    'p-3 rounded-lg text-sm font-medium flex items-center gap-2 mb-4';

  if (status === 'pending') {
    return (
      <div className={`${baseClass} bg-yellow-50 dark:bg-yellow-950 text-yellow-800 dark:text-yellow-200`}>
        <div className="animate-spin">⟳</div>
        <span>Transaction pending...</span>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className={`${baseClass} bg-green-50 dark:bg-green-950 text-green-800 dark:text-green-200`}>
        <span>✓</span>
        <div>
          <p>Transaction confirmed!</p>
          <a
            href={`https://etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-green-900 dark:hover:text-green-100"
          >
            View on Etherscan
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className={`${baseClass} bg-red-50 dark:bg-red-950 text-red-800 dark:text-red-200`}>
      <span>✕</span>
      <span>Transaction failed</span>
    </div>
  );
}
