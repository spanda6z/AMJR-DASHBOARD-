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
type PricePoint = { time: number; price: number };

function money(value?: number) {
  if (value == null || !Number.isFinite(value)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(value);
}

function sessionChartPath(points: PricePoint[], width: number, height: number) {
  if (!points.length) return '';
  const values = points.map((point) => point.price);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || Math.max(max * 0.0001, 0.00000001);
  const pad = 12;
  return points.map((point, index) => {
    const x = points.length === 1 ? width / 2 : pad + (index / (points.length - 1)) * (width - pad * 2);
    const y = height - pad - ((point.price - min) / range) * (height - pad * 2);
    return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
}

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<PricePoint[]>([]);
  const [postDraft, setPostDraft] = useState('');
  const [approvalStatus, setApprovalStatus] = useState('');

  async function refresh() {
    try {
      const response = await fetch('/api/price', { cache: 'no-store' });
      const result = await response.json() as Data;
      setData(result);
      if (response.ok && result.ok && result.market) {
        const price = Number(result.market.priceUsd);
        if (Number.isFinite(price) && price > 0) {
          const now = Date.now();
          setHistory((previous) => [...previous, { time: now, price }].filter((point) => point.time >= now - 24 * 60 * 60 * 1000).slice(-1440));
        }
      }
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
  const chartPath = sessionChartPath(history, 720, 180);
  const firstPrice = history[0]?.price;
  const latestPrice = history[history.length - 1]?.price;
  const sessionChange = firstPrice && latestPrice != null ? ((latestPrice - firstPrice) / firstPrice) * 100 : undefined;
  const sessionStart = history[0]?.time;

  useEffect(() => {
    if (!market) return;
    const change = market.priceChange24h == null ? 'n/a' : `${market.priceChange24h >= 0 ? '+' : ''}${market.priceChange24h.toFixed(2)}%`;
    setPostDraft(`$AMJR market update
Price: ${Number(market.priceUsd).toLocaleString('en-US', { maximumSignificantDigits: 8 })} USD
24h change: ${change}
24h volume: ${money(market.volume24h)}
Liquidity: ${money(market.liquidityUsd)}

Live chart: https://amjr-dashboard.vercel.app
Market pair: ${market.url}

Market data is informational, not investment advice.`);
    setApprovalStatus('');
  }, [market]);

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
        <div className="panel history-panel">
          <div className="history-heading">
            <div>
              <small>PRICE MOVEMENT</small>
              <h2>Live session chart</h2>
            </div>
            {sessionChange != null && (
              <strong className={sessionChange >= 0 ? 'up' : 'down'}>
                {sessionChange >= 0 ? '+' : ''}{sessionChange.toFixed(2)}%
              </strong>
            )}
          </div>
          {history.length > 1 ? (
            <svg className="session-chart" viewBox="0 0 720 180" role="img" aria-label="AMJR price observations recorded during this dashboard session">
              <path d={chartPath} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <p className="notice">{history.length === 1 ? 'First verified price captured. More points will appear as the dashboard refreshes.' : 'Waiting for verified price observations…'}</p>
          )}
          <p className="updated">
            {sessionStart ? `Tracking from ${new Date(sessionStart).toLocaleTimeString()}. Updates every 60 seconds while this page is open.` : 'This chart starts collecting when the page is opened.'}
          </p>
          <p className="notice">Session history only — it is not a full historical 24-hour chart and resets when this page session ends.</p>
        </div>
        <div className="panel approval-panel">
          <div className="history-heading">
            <div><small>MANUAL X WORKFLOW</small><h2>Review before sharing</h2></div>
            <span className="manual-tag">MANUAL APPROVAL</span>
          </div>
          <p className="updated">Edit and review this market-data draft. Approving only copies it; nothing is published automatically.</p>
          <textarea aria-label="Editable AMJR X post draft" value={postDraft} onChange={(event) => { setPostDraft(event.target.value); setApprovalStatus(''); }} placeholder="Draft appears when verified market data is available." disabled={!market} />
          <button type="button" disabled={!market || !postDraft.trim()} onClick={async () => {
            try {
              await navigator.clipboard.writeText(postDraft);
              setApprovalStatus('Approved and copied. Paste it into X manually after your final review.');
            } catch {
              setApprovalStatus('Clipboard access was blocked. Select and copy the draft manually.');
            }
          }}>Approve &amp; copy draft</button>
          {approvalStatus && <p className="approval-status" role="status">{approvalStatus}</p>}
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
