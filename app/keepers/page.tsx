'use client';

import { useEffect, useState } from 'react';
import WalletModal from '@/components/wallet/WalletModal';

type Keeper = { id: string; status: 'online' | 'offline'; address?: string; chainId?: string; lastCycle?: { succeeded: number; failed: number; elapsedMs: number; completedAt: string }; error?: string };

export default function KeepersPage() {
  const [keepers, setKeepers] = useState<Keeper[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadKeepers = async () => {
      try {
        const response = await fetch('/api/keepers', { cache: 'no-store' });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Unable to load keeper telemetry.');
        setKeepers(data.keepers);
        setError(null);
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Unable to load keeper telemetry.');
      }
    };
    void loadKeepers();
  }, []);

  const onlineKeepers = keepers.filter((keeper) => keeper.status === 'online').length;
  const succeeded = keepers.reduce((total, keeper) => total + (keeper.lastCycle?.succeeded ?? 0), 0);
  const failed = keepers.reduce((total, keeper) => total + (keeper.lastCycle?.failed ?? 0), 0);

  return <main className="min-h-screen bg-white pt-24 text-black"><WalletModal /><div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-12">
    <header><span className="text-[11px] font-bold uppercase tracking-[0.2em] text-neutral-400">Network node monitor</span><h1 className="mt-1 text-3xl font-extrabold tracking-tight">Keeper Network</h1><p className="mt-2 text-sm text-neutral-500">Live health data reported by running keeper processes.</p></header>
    {error ? <Notice message={error} /> : <><section className="grid grid-cols-2 gap-4 md:grid-cols-4"><Metric label="Online keepers" value={`${onlineKeepers}/${keepers.length}`} detail="configured endpoints" /><Metric label="Cycle matches" value={String(succeeded)} detail="latest completed cycles" /><Metric label="Cycle failures" value={String(failed)} detail="latest completed cycles" /><Metric label="Telemetry" value="Connected" detail="loaded from Keeper API" /></section>
    <section className="overflow-hidden rounded-3xl border border-neutral-100 bg-white shadow-sm"><div className="border-b border-neutral-100 p-6"><h2 className="text-lg font-bold">Connected keepers</h2><p className="mt-1 text-xs text-neutral-400">Status and the most recently completed cycle for each endpoint.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-xs"><thead className="bg-neutral-50 text-[10px] uppercase tracking-wider text-neutral-400"><tr><th className="px-6 py-4">Keeper</th><th className="px-4 py-4">Network</th><th className="px-4 py-4 text-right">Succeeded</th><th className="px-4 py-4 text-right">Failed</th><th className="px-6 py-4 text-right">Cycle time</th></tr></thead><tbody className="divide-y divide-neutral-100">{keepers.map((keeper) => <tr key={keeper.id}><td className="px-6 py-4"><span className={`mr-2 inline-block h-2 w-2 rounded-full ${keeper.status === 'online' ? 'bg-emerald-500' : 'bg-red-400'}`} /><span className="font-mono font-bold">{keeper.address ? shortAddress(keeper.address) : keeper.id}</span>{keeper.error && <p className="mt-1 text-[10px] text-red-500">{keeper.error}</p>}</td><td className="px-4 py-4">{keeper.chainId ?? '—'}</td><td className="px-4 py-4 text-right font-mono">{keeper.lastCycle?.succeeded ?? '—'}</td><td className="px-4 py-4 text-right font-mono">{keeper.lastCycle?.failed ?? '—'}</td><td className="px-6 py-4 text-right font-mono">{keeper.lastCycle ? `${keeper.lastCycle.elapsedMs} ms` : '—'}</td></tr>)}</tbody></table></div></section></>}
  </div></main>;
}

function Metric({ label, value, detail }: { label: string; value: string; detail: string }) { return <article className="rounded-2xl border border-neutral-100 p-5 shadow-sm"><p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">{label}</p><p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">{value}</p><p className="mt-2 text-[11px] text-neutral-400">{detail}</p></article>; }
function Notice({ message }: { message: string }) { return <section className="rounded-3xl border border-dashed border-neutral-200 bg-neutral-50 p-8 text-center"><h2 className="text-lg font-bold">Keeper telemetry is unavailable</h2><p className="mt-2 text-sm text-neutral-500">{message}</p><p className="mt-5 font-mono text-[11px] text-neutral-400">Set KEEPER_TELEMETRY_URLS to the running Keeper endpoint.</p></section>; }
function shortAddress(address: string) { return `${address.slice(0, 6)}…${address.slice(-4)}`; }
