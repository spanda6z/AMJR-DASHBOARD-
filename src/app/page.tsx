'use client';
import { useEffect, useState } from 'react';

type Market = {
  priceUsd: string;
  priceChange24h?: number;
  volume24h?: number;
  liquidityUsd?: number;
  url: string;
  baseToken: { name: string; symbol: string };
};
type Data = { ok: boolean; market?: Market; error?: string; asOf?: string };

function money(value?: number) {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  async function refresh() {
    try {
      const response = await fetch('/api/price', { cache: 'no-store' });
      const result = await response.json() as Data;
      setData(result);
    } catch {
      setData({ ok: false, error: 'Unable to reach the market data service.' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const market = data?.ok ? data.market : undefined;

  return (
    <main>
      <nav>
        <strong>AMERICAN<span>JEEPER</span></strong>
        <a href="https://x.com/MarkWhite566574" target="_blank" rel="noreferrer">Official X ↗</a>
      </nav>
      <section className="hero">
        <p className="eyebrow">AMERICANJEEPER · BASE</p>
        <h1>AMJR<br /><em>MARKET TRACKER</em></h1>
        <p>Live market visibility for the AmericanJeeper community.</p>
        <div className="panel">
          {market ? (
            <>
              <small>{market.baseToken.symbol} / USD</small>
              <div className="price">${Number(market.priceUsd).toLocaleString('en-US', { maximumSignificantDigits: 8 })}</div>
              <p className={(market.priceChange24h ?? 0) >= 0 ? 'up' : 'down'}>
                24h {market.priceChange24h == null ? '—' : `${market.priceChange24h >= 0 ? '+' : ''}${market.priceChange24h.toFixed(2)}%`}
              </p>
              <div className="stats">
                <div><small>24H VOLUME</small><strong>{money(market.volume24h)}</strong></div>
                <div><small>LIQUIDITY</small><strong>{money(market.liquidityUsd)}</strong></div>
              </div>
              <a className="chart-link" href={market.url} target="_blank" rel="noreferrer">View live DEX chart ↗</a>
            </>
          ) : (
            <>
              <small>AMJR / USD</small>
              <div className="price">—</div>
              <p>{loading ? 'Connecting to verified Base market data…' : data?.error ?? 'Market data is temporarily unavailable.'}</p>
              <p className="notice">Price display stays disabled until the configured AMJR contract and pool are verified.</p>
              <button type="button" onClick={() => { setLoading(true); void refresh(); }}>Try again</button>
            </>
          )}
        </div>
        <p className="updated">{data?.asOf ? `Last checked: ${new Date(data.asOf).toLocaleString()}` : 'Market data refreshes every 60 seconds.'}</p>
      </section>
      <footer>
        <span>AMERICANJEEPER · AMJR</span>
        <span>Market data is informational only, not investment advice.</span>
      </footer>
    </main>
  );
}
