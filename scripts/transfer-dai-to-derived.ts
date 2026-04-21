import { createPublicClient, createWalletClient, http, parseUnits, publicActions } from 'viem';
import { mainnet } from 'viem/chains';

const ACCOUNT_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';
const TARGET_ACCOUNT = '0x1b06f1646d8FEeb00834D99dC44EBE3b12FaB132';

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
] as const;

async function transferDai() {
  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  const walletClient = createWalletClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  }).extend(publicActions);

  console.log('💰 Transferring 1000 DAI to derived account...\n');

  // Impersonate Account 0
  await (walletClient.request as any)({
    method: 'anvil_impersonateAccount',
    params: [ACCOUNT_0],
  });

  // Fund with ETH for gas
  await (walletClient.request as any)({
    method: 'anvil_setBalance',
    params: [ACCOUNT_0, '0xDE0B6B3A7640000'],
  });

  // Transfer DAI
  const hash = await walletClient.writeContract({
    address: DAI_ADDRESS as `0x${string}`,
    abi: DAI_ABI,
    functionName: 'transfer',
    args: [TARGET_ACCOUNT as `0x${string}`, parseUnits('1000', 18)],
    account: ACCOUNT_0 as `0x${string}`,
  });

  await publicClient.waitForTransactionReceipt({ hash });

  // Stop impersonating
  await (walletClient.request as any)({
    method: 'anvil_stopImpersonatingAccount',
    params: [ACCOUNT_0],
  });

  console.log('✅ Transferred 1000 DAI to 0x1b06f1646d8FEeb00834D99dC44EBE3b12FaB132');
  console.log(`TX: ${hash}\n`);
}

transferDai().catch(console.error);
