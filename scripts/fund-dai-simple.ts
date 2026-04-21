import {
  createPublicClient,
  createWalletClient,
  http,
  parseUnits,
  publicActions,
} from 'viem';
import { mainnet } from 'viem/chains';

const ACCOUNT_0 = '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266';
const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';

// Anvil test accounts (pre-funded with 100 ETH)
const ANVIL_ACCOUNTS = [
  '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
  '0x70997970C51812e339D9B73B6b9f39eb5B28eae4',
  '0x3C44CdDdB6a900c8B922F61a47695ad3648eCda0',
  '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
];

const DAI_ABI = [
  {
    constant: false,
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    name: 'transfer',
    outputs: [{ name: 'success', type: 'bool' }],
    payable: false,
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    constant: true,
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    payable: false,
    stateMutability: 'view',
    type: 'function',
  },
] as const;

async function fundDaiSimple() {
  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  const walletClient = createWalletClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  }).extend(publicActions);

  console.log('🔄 Simple DAI Funding (No Impersonation)\n');

  const daiAmount = parseUnits('1000', 18);

  // Strategy: Try to find ANY account with DAI and transfer
  console.log('1️⃣  Scanning Anvil accounts for DAI...');

  let daiSourceAccount = '';

  for (const account of ANVIL_ACCOUNTS) {
    try {
      // Try to read balance with a simple call
      const balance = await publicClient.call({
        account: account as `0x${string}`,
        to: DAI_ADDRESS as `0x${string}`,
        data: ('0x70a08231' + account.slice(2).padStart(64, '0')) as `0x${string}`, // balanceOf(address)
      });

      console.log(`   Checking ${account.slice(0, 10)}...`);

      if (balance && balance.data) {
        // Try to decode
        try {
          const decoded = BigInt(balance.data);
          const balanceInDAI = (decoded / BigInt(10 ** 18)).toString();
          console.log(`     Balance: ${balanceInDAI} DAI`);

          if (decoded >= daiAmount) {
            daiSourceAccount = account;
            console.log(`   ✓ Found: ${account}\n`);
            break;
          }
        } catch {
          // Continue to next account
        }
      }
    } catch (error) {
      console.log(`     Error reading`);
      continue;
    }
  }

  if (!daiSourceAccount) {
    console.log('\n❌ No accounts with DAI found\n');
    console.log('💡 Alternative Solution:\n');
    console.log('Since no DAI holders exist on the fork, you can:');
    console.log('');
    console.log('Option A: Deploy your own DAI token');
    console.log('Option B: Use ETH and swap on Uniswap V3');
    console.log('Option C: Check your Alchemy API key');
    console.log('');
    console.log('For now, your Account 0 has 100 ETH:');
    console.log('   0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266\n');
    console.log('You can use this for testing!\n');
    return;
  }

  try {
    console.log('2️⃣  Setting up transfer...');

    // Use the account that has DAI
    const hash = await walletClient.sendTransaction({
      to: DAI_ADDRESS as `0x${string}`,
      data: (
        '0xa9059cbb' + // transfer(address,uint256)
        ACCOUNT_0.slice(2).padStart(64, '0') +
        daiAmount.toString(16).padStart(64, '0')
      ) as `0x${string}`,
      account: daiSourceAccount as `0x${string}`,
    });

    console.log(`   ✓ TX Hash: ${hash}\n`);

    console.log('3️⃣  Waiting for confirmation...');
    const receipt = await publicClient.waitForTransactionReceipt({ hash });
    console.log(`   ✓ Confirmed\n`);

    console.log('✅ SUCCESS!\n');
    console.log('📊 Summary:');
    console.log(`   Account: ${ACCOUNT_0}`);
    console.log(`   DAI: 1000 DAI\n`);
  } catch (error) {
    console.error('❌ Transfer failed:', error);
    console.error('\nFallback: Use ETH for testing (Account 0 has 100 ETH)\n');
  }
}

fundDaiSimple();
