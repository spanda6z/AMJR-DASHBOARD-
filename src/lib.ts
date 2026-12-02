export const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
export type AmjrMarket = { chainId:string; pairAddress:string; dexId:string; url:string; priceUsd:string; priceChange24h?:number; volume24h?:number; liquidityUsd?:number; fdv?:number; marketCap?:number; baseToken:{address:string;name:string;symbol:string}; quoteToken:{address:string;name:string;symbol:string} };
export async function getAmjrMarket():Promise<AmjrMarket>{
 const pairAddress=process.env.AMJR_PAIR_ADDRESS?.trim(); const tokenAddress=process.env.AMJR_TOKEN_ADDRESS?.trim();
 if(!pairAddress||!ADDRESS_RE.test(pairAddress)) throw new Error('AMJR pair address is not configured.');
 if(!tokenAddress||!ADDRESS_RE.test(tokenAddress)) throw new Error('AMJR token contract is not configured.');
 const res=await fetch(`https://api.dexscreener.com/latest/dex/pairs/base/${pairAddress}`,{next:{revalidate:60}}); if(!res.ok) throw new Error(`DexScreener returned ${res.status}`);
 const payload=await res.json() as {pair?:any;pairs?:any[]}; const pair=payload?.pair??payload?.pairs?.[0]; if(!pair) throw new Error('No data for configured Base pool.');
 if(pair.chainId!=='base'||pair.pairAddress?.toLowerCase()!==pairAddress.toLowerCase()) throw new Error('Returned market does not match configured Base pool.');
 if(pair.baseToken?.address?.toLowerCase()!==tokenAddress.toLowerCase()) throw new Error('Expected AMJR contract is not the pool base token. Publishing blocked.');
 if(!pair.priceUsd||!Number.isFinite(Number(pair.priceUsd))||Numbe¶»§q«^