export const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;

export type AmjrMarket = {
  chainId: string;
  pairAddress: string;
  dexId: string;
  url: string;
  priceUsd: string;
  priceChange24h?: number;
  volume24h?: number;
  liquidityUsd?: number;
  fdv?: number;
  marketCap?: number;
  baseToken: { address: string; name: string; symbol: string };
  quoteToken: { address: string; name: string; symbol: string };
};

export function priceText(value: string): string {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0) throw new Error('Market price is invalid.');
  return new Intl.NumberFormat('en-US', { maximumSignificantDigits: 8 }).format(number);
}

export function fmtUsd(value?: number): string {
  if (value == null || !Number.isFinite(value)) return 'n/a';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

export async function getAmjrMarket(): Promise<AmjrMarket> {
  const pairAddress = process.env.AMJR_PAIR_ADDRESS?.trim();
  const tokenAddress = process.env.AMJR_TOKEN_ADDRESS?.trim();

  if (!pairAddress || !ADDRESS_RE.test(pairAddress)) throw new Error('AMJR pair address is not configured correctly.');
  if (!tokenAddress || !ADDRESS_RE.test(tokenAddress)) throw new Error('AMJR token contract is not configured correctly.');

  const response = await fetch(`https://api.dexscreener.com/latest/dex/pairs/base/${pairAddress}`, {
    next: { revalidate: 60 },
  });
  if (!response.ok) throw new Error(`DexScreener returned HTTP ${response.status}.`);

  const payload = await response.json() as { pair?: any; pairs?: any[] };
  const pair = payload?.pair ?? payload?.pairs?.[0];
  if (!pair) throw new Error('No market data was returned for the configured Base pool.');

  if (pair.chainId !== 'base' || pair.pairAddress?.toLowerCase() !== pairAddress.toLowerCase()) {
    throw new Error('Returned market does not match the configured Base pool.');
  }
  if (pair.baseToken?.address?.toLowerCase() !== tokenAddress.toLowerCase()) {
    throw new Error('The configured AMJR contract is not the pool base token. Price publishing is blocked.');
  }
  if (!pair.priceUsd || !Number.isFinite(Number(pair.priceUsd)) || Number(pair.priceUsd) <= 0) {
    throw new Error('The configured pool returned an invalid USD price.');
  }

  return {
    chainId: pair.chainId,
    pairAddress: pair.pairAddress,
    dexId: pair.dexId ?? 'unknown',
    url: pair.url,
    priceUsd: String(pair.priceUsd),
    priceChange24h: typeof pair.priceChange?.h24 === 'number' ? pair.priceChange.h24 : undefined,
    volume24h: typeof pair.volume?.h24 === 'number' ? pair.volume.h24 : undefined,
    liquidityUsd: typeof pair.liquidity?.usd === 'number' ? pair.liquidity.usd : undefined,
    fdv: typeof pair.fdv === 'number' ? pair.fdv : undefined,
    marketCap: typeof pair.marketCap === 'number' ? pair.marketCap : undefined,
    baseToken: pair.baseToken,
    quoteToken: pair.quoteToken,
  };
}
