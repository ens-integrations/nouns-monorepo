import { parseAbiItem, PublicClient } from 'viem';

import { Address } from '@/utils/types';

/**
 * look up NNS or ENS (NNS first, ENS fallback)
 * @param client
 * @param target wallet address
 * @returns name or null
 */
export async function lookupNNSOrENS(
  client: PublicClient,
  target: Address,
): Promise<string | null> {
  // try NNS
  // This contract checks NNS first, then falls back to the legacy ENS registry, which
  // isn't aware of ENSv2. Only keep NNS names from it and let viem resolve ENS names.
  try {
    const name = await client.readContract({
      address: '0x849f92178950f6254db5d16d1ba265e70521ac1b',
      abi: [parseAbiItem('function resolve(address) view returns (string)')],
      functionName: 'resolve',
      args: [target],
    });
    if (name.endsWith('.⌐◨-◨')) return name;
  } catch {
    // no biggie, NNS miss
  }

  // fallback ENS
  try {
    return await client.getEnsName({ address: target });
  } catch {
    return null;
  }
}
