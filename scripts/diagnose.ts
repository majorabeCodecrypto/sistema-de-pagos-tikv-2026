import { createPublicClient, http } from 'viem';
import { mainnet } from 'viem/chains';

const DAI_ADDRESS = '0x6B175474E89094C44Da98b954EedeAC495271d0F';

const DAI_ABI = [
  {
    inputs: [{ name: 'account', type: 'address' }],
    name: 'balanceOf',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
    stateMutability: 'view',
  },
  {
    inputs: [],
    name: 'totalSupply',
    outputs: [{ name: '', type: 'uint256' }],
    type: 'function',
    stateMutability: 'view',
  },
] as const;

async function diagnose() {
  console.log('🔍 Anvil Fork Diagnostic\n');

  const publicClient = createPublicClient({
    chain: mainnet,
    transport: http('http://localhost:8545'),
  });

  try {
    console.log('1️⃣  Checking Anvil connection...');
    const blockNumber = await publicClient.getBlockNumber();
    console.log(`   ✓ Connected to Anvil`);
    console.log(`   ✓ Current block: ${blockNumber}\n`);

    console.log('2️⃣  Checking DAI contract...');
    const totalSupply = (await publicClient.readContract({
      address: DAI_ADDRESS as `0x${string}`,
      abi: DAI_ABI,
      functionName: 'totalSupply',
    })) as bigint;

    const supplyInDAI = (totalSupply / BigInt(10 ** 18)).toString();
    console.log(`   ✓ DAI contract exists`);
    console.log(`   ✓ Total supply: ${supplyInDAI} DAI\n`);

    console.log('3️⃣  Checking DAI holders...');
    const testHolders = [
      '0x1E7ce8D7491dFAa04E75efA3F58097e2dE1BB6F6',
      '0xd8dA6BF26964aF9D7eEd9e03E53415D37AA96045',
      '0x6B175474E89094C44Da98b954EedeAC495271d0F',
    ];

    let foundHolder = false;
    for (const holder of testHolders) {
      try {
        const balance = (await publicClient.readContract({
          address: DAI_ADDRESS as `0x${string}`,
          abi: DAI_ABI,
          functionName: 'balanceOf',
          args: [holder as `0x${string}`],
        })) as bigint;

        const balanceInDAI = (balance / BigInt(10 ** 18)).toString();
        console.log(`   ${holder}: ${balanceInDAI} DAI`);

        if (balance > 0) {
          foundHolder = true;
        }
      } catch (error) {
        console.log(`   ${holder}: Error reading`);
      }
    }

    console.log('');
    if (foundHolder) {
      console.log('✅ Fork is working! DAI holders found.\n');
      console.log('   Run: npm run fund-dai\n');
    } else {
      console.log('⚠️  Fork exists but no DAI holders detected\n');
      console.log('   Possible causes:');
      console.log('   1. Fork URL is incorrect');
      console.log('   2. API key is invalid or rate-limited');
      console.log('   3. Fork block is too old\n');
      console.log('   Try restarting Anvil with:\n');
      console.log('   anvil --fork-url https://eth-mainnet.g.alchemy.com/v2/URwVUZzOCPXdBVPURkr_6 \\');
      console.log('        --fork-block-number 21000000 \\');
      console.log('        --accounts 5 \\');
      console.log('        --balance 100\n');
    }
  } catch (error) {
    console.error('❌ Error:\n');
    console.error('   Anvil is not running or not accessible at http://localhost:8545\n');
    console.error('   Start Anvil with:\n');
    console.error('   anvil --fork-url https://eth-mainnet.g.alchemy.com/v2/URwVUZzOCPXdBVPURkr_6 \\');
    console.error('        --fork-block-number 21000000 \\');
    console.error('        --accounts 5 \\');
    console.error('        --balance 100\n');
  }
}

diagnose();
