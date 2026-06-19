"use client";

import { useEffect, useState, useCallback } from "react";
import { initWallet, signXdr, NETWORK_PASSPHRASES, WalletState } from "@/lib/freighter";

// ─── Types ────────────────────────────────────────────────────────────────────

type TransferStatus = "pending" | "settled" | "refunded";

interface Transfer {
  id: string;
  sender: string;
  recipient: string;
  amount: string;
  sourceCurrency: string;
  destCurrency: string;
  status: TransferStatus;
  createdAt: string;
  txHash?: string;
}

interface FxRate {
  pair: string;
  rate: number;
  updatedAt: string;
}

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_TRANSFERS: Transfer[] = [
  { id: "xfer_001", sender: "GD6...ALICE", recipient: "GB2...BOB", amount: "250.00", sourceCurrency: "NGN", destCurrency: "USD", status: "pending", createdAt: new Date(Date.now() - 3_600_000).toISOString() },
  { id: "xfer_002", sender: "GC7...CAROL", recipient: "GF9...DAVE", amount: "80.00", sourceCurrency: "GHS", destCurrency: "USD", status: "settled", createdAt: new Date(Date.now() - 7_200_000).toISOString(), txHash: "abc123" },
  { id: "xfer_003", sender: "GE1...EVE", recipient: "GA3...FRANK", amount: "500.00", sourceCurrency: "KES", destCurrency: "USD", status: "refunded", createdAt: new Date(Date.now() - 86_400_000).toISOString() },
];

const MOCK_RATES: FxRate[] = [
  { pair: "NGN/USD", rate: 0.00065, updatedAt: new Date().toISOString() },
  { pair: "GHS/USD", rate: 0.073, updatedAt: new Date().toISOString() },
  { pair: "KES/USD", rate: 0.0077, updatedAt: new Date().toISOString() },
  { pair: "ZAR/USD", rate: 0.055, updatedAt: new Date().toISOString() },
  { pair: "EUR/USD", rate: 1.085, updatedAt: new Date().toISOString() },
];

const CURRENCIES = ["NGN", "GHS", "KES", "ZAR", "EUR", "GBP"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function statusBadge(status: TransferStatus) {
  const styles: Record<TransferStatus, string> = {
    pending: "bg-amber-400/20 text-amber-300 border border-amber-400/30",
    settled: "bg-emerald-400/20 text-emerald-300 border border-emerald-400/30",
    refunded: "bg-rose-400/20 text-rose-300 border border-rose-400/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${styles[status]}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === "pending" ? "bg-amber-400 animate-pulse" : status === "settled" ? "bg-emerald-400" : "bg-rose-400"}`} />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

function truncate(s: string, n = 12) {
  return s.length > n ? `${s.slice(0, 6)}…${s.slice(-4)}` : s;
}

// ─── Page Component ───────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [wallet, setWallet] = useState<WalletState>({ connected: false, publicKey: null, network: null, error: null });
  const [connecting, setConnecting] = useState(false);
  const [transfers] = useState<Transfer[]>(MOCK_TRANSFERS);
  const [rates] = useState<FxRate[]>(MOCK_RATES);
  const [activeTab, setActiveTab] = useState<"send" | "history">("send");

  // Send form state
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [sourceCurrency, setSourceCurrency] = useState("NGN");
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState(false);

  // Derived: converted amount
  const activeRate = rates.find((r) => r.pair === `${sourceCurrency}/USD`);
  const convertedAmount = activeRate && amount ? (parseFloat(amount) * activeRate.rate).toFixed(4) : null;

  const handleConnect = useCallback(async () => {
    setConnecting(true);
    const state = await initWallet();
    setWallet(state);
    setConnecting(false);
  }, []);

  const handleSend = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet.connected) { await handleConnect(); return; }
    setSending(true);
    // Simulate signing and submission delay
    await new Promise((r) => setTimeout(r, 1800));
    setSendSuccess(true);
    setSending(false);
    setTimeout(() => setSendSuccess(false), 3000);
    setRecipient("");
    setAmount("");
  }, [wallet.connected, handleConnect]);

  return (
    <div className="min-h-screen bg-[#0a0b14] text-white font-sans">
      {/* ── Header ── */}
      <header className="border-b border-white/5 bg-[#0d0e1c]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#f5c842] to-[#f07c3e] flex items-center justify-center shadow-lg shadow-amber-500/20">
              <span className="text-sm font-bold text-[#0a0b14]">₵</span>
            </div>
            <span className="text-lg font-bold tracking-tight">
              Cowrie<span className="text-[#f5c842]">Remit</span>
            </span>
            <span className="hidden sm:inline text-xs px-2 py-0.5 rounded-full bg-white/5 border border-white/10 text-white/40 ml-1">
              Testnet
            </span>
          </div>

          <div className="flex items-center gap-3">
            {wallet.connected && wallet.publicKey ? (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/60">{truncate(wallet.publicKey)}</span>
              </div>
            ) : (
              <button
                id="connect-wallet-btn"
                onClick={handleConnect}
                disabled={connecting}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#f5c842] to-[#f07c3e] text-[#0a0b14] text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {connecting ? "Connecting…" : "Connect Wallet"}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* ── Hero ── */}
        <section className="text-center space-y-3">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#f5c842] via-white to-[#f07c3e] bg-clip-text text-transparent">
            Cross-Border Remittance
          </h1>
          <p className="text-white/40 text-lg max-w-xl mx-auto">
            Send stablecoins across borders instantly — settled on Stellar via Soroban escrow.
          </p>
        </section>

        {/* ── Live FX Rates ── */}
        <section>
          <h2 className="text-xs uppercase tracking-widest text-white/30 mb-3 font-semibold">Live Conversion Rates</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {rates.map((r) => (
              <div key={r.pair} className="bg-white/3 border border-white/8 rounded-2xl p-4 hover:border-[#f5c842]/30 transition-colors">
                <p className="text-xs text-white/40 font-mono mb-1">{r.pair}</p>
                <p className="text-xl font-bold text-[#f5c842]">{r.rate.toFixed(r.rate < 0.01 ? 5 : 4)}</p>
                <p className="text-[10px] text-white/20 mt-1">Updated just now</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Tabs ── */}
        <div className="flex gap-1 p-1 bg-white/3 border border-white/8 rounded-2xl w-fit">
          {(["send", "history"] as const).map((tab) => (
            <button
              key={tab}
              id={`tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all ${activeTab === tab ? "bg-gradient-to-r from-[#f5c842] to-[#f07c3e] text-[#0a0b14] shadow-lg" : "text-white/40 hover:text-white/70"}`}
            >
              {tab === "send" ? "Send Funds" : "History"}
            </button>
          ))}
        </div>

        {/* ── Send Funds Panel ── */}
        {activeTab === "send" && (
          <section className="max-w-xl">
            <div className="bg-white/3 border border-white/8 rounded-3xl p-6 space-y-5">
              <h2 className="text-lg font-bold">New Transfer</h2>
              <form id="send-funds-form" onSubmit={handleSend} className="space-y-4">
                {/* Recipient */}
                <div>
                  <label className="block text-xs text-white/40 mb-1.5 font-medium uppercase tracking-wide">Recipient Stellar Address</label>
                  <input
                    id="recipient-input"
                    type="text"
                    placeholder="G…"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm placeholder-white/20 focus:outline-none focus:border-[#f5c842]/50 focus:ring-1 focus:ring-[#f5c842]/20 transition-all font-mono"
                  />
                </div>

                {/* Amount + Currency */}
                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="block text-xs text-white/40 mb-1.5 font-medium uppercase tracking-wide">Amount</label>
                    <input
                      id="amount-input"
                      type="number"
                      min="0.01"
                      step="0.01"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm placeholder-white/20 focus:outline-none focus:border-[#f5c842]/50 focus:ring-1 focus:ring-[#f5c842]/20 transition-all"
                    />
                  </div>
                  <div className="w-28">
                    <label className="block text-xs text-white/40 mb-1.5 font-medium uppercase tracking-wide">Currency</label>
                    <select
                      id="currency-select"
                      value={sourceCurrency}
                      onChange={(e) => setSourceCurrency(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-[#f5c842]/50 transition-all"
                    >
                      {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                {/* Conversion preview */}
                {convertedAmount && (
                  <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#f5c842]/5 border border-[#f5c842]/15">
                    <span className="text-xs text-white/40">You&apos;re sending approximately</span>
                    <span className="text-sm font-bold text-[#f5c842]">{convertedAmount} USDC</span>
                  </div>
                )}

                {/* Success flash */}
                {sendSuccess && (
                  <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-400/10 border border-emerald-400/20 text-emerald-300 text-sm">
                    <span>✓</span> Transfer initiated successfully!
                  </div>
                )}

                <button
                  id="send-btn"
                  type="submit"
                  disabled={sending}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#f5c842] to-[#f07c3e] text-[#0a0b14] font-bold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 shadow-lg shadow-amber-500/20"
                >
                  {sending ? "Signing & Submitting…" : wallet.connected ? "Send Funds" : "Connect Wallet & Send"}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* ── Transaction History ── */}
        {activeTab === "history" && (
          <section>
            <h2 className="text-xs uppercase tracking-widest text-white/30 mb-3 font-semibold">Transaction History</h2>
            <div className="bg-white/3 border border-white/8 rounded-3xl overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 text-white/30 text-xs uppercase tracking-wide">
                    {["ID", "Sender", "Recipient", "Amount", "Route", "Status", "Date"].map((h) => (
                      <th key={h} className="text-left px-5 py-3.5 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {transfers.map((t, i) => (
                    <tr key={t.id} className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i % 2 === 0 ? "" : "bg-white/1"}`}>
                      <td className="px-5 py-4 font-mono text-xs text-white/50">{t.id}</td>
                      <td className="px-5 py-4 font-mono text-xs text-white/70">{truncate(t.sender)}</td>
                      <td className="px-5 py-4 font-mono text-xs text-white/70">{truncate(t.recipient)}</td>
                      <td className="px-5 py-4 font-semibold">{t.amount} {t.sourceCurrency}</td>
                      <td className="px-5 py-4 text-xs text-white/40">{t.sourceCurrency} → {t.destCurrency}</td>
                      <td className="px-5 py-4">{statusBadge(t.status)}</td>
                      <td className="px-5 py-4 text-xs text-white/30">{new Date(t.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 mt-20 py-8 text-center text-xs text-white/20">
        <p>Built by <a href="https://github.com/Cowrie-Labs" className="text-[#f5c842]/60 hover:text-[#f5c842] transition-colors">Cowrie-Labs</a> · Stellar Drips Wave · Powered by Soroban</p>
      </footer>
    </div>
  );
}
