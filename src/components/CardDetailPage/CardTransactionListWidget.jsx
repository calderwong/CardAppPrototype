import React, { useState } from 'react';
import TransactionList, { MediaTelemetryModal } from "@/components/TransactionList";
import { DocumentTextIcon, CpuChipIcon, ShieldCheckIcon, PhotoIcon, FilmIcon } from '@heroicons/react/24/outline';

const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

function CardTransactionListWidget({ transactions = [], rewardsRate = 0 }) {
  const [activeTab, setActiveTab] = useState('transactions'); // 'transactions' or 'hypercore'
  const [selectedTx, setSelectedTx] = useState(null); // Active transaction modal state

  // Filter transactions that have hypercore logs
  const hypercoreTransactions = transactions.filter(t => t.hypercore);

  return (
    <div className="mt-8 space-y-4">
      {/* Tab Selectors */}
      <div className="hapa-segmented" role="radiogroup" aria-label="Transaction View Mode" style={{ maxWidth: '400px' }}>
        <button
          role="radio"
          aria-checked={activeTab === 'transactions'}
          onClick={() => setActiveTab('transactions')}
        >
          Standard Logs
        </button>
        <button
          role="radio"
          aria-checked={activeTab === 'hypercore'}
          onClick={() => setActiveTab('hypercore')}
        >
          Demo audit log
        </button>
      </div>

      {activeTab === 'transactions' ? (
        <TransactionList 
          transactions={transactions} 
          rewardsRate={rewardsRate} 
        />
      ) : (
        <div className="hapa-panel" data-variant="notch">
          <header className="hapa-panel-head flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <CpuChipIcon className="h-4 w-4 text-[var(--hapa-neon-cyan)] animate-pulse" />
              <h4>SIMULATED LEDGER RECORD</h4>
            </div>
            <span className="font-mono text-[9px] text-[var(--hapa-muted)] uppercase">
              STATUS: DEMO / UNVERIFIED
            </span>
          </header>

          <div className="p-4 space-y-4">
            {hypercoreTransactions.length === 0 ? (
              <p className="font-mono text-[10px] uppercase text-[var(--hapa-muted)] text-center py-8">
                No simulated audit records for this account.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="hapa-table w-full">
                  <thead>
                    <tr>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Seq</th>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Timestamp</th>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Type</th>
                      <th className="text-right font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Credits</th>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Block Hash</th>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Unverified demo field</th>
                      <th className="text-left font-mono text-[9px] uppercase tracking-wider text-[var(--hapa-muted)] py-2">Source Asset</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--hapa-line)]/30 font-mono text-[10px]">
                    {hypercoreTransactions.map((tx) => {
                      const hc = tx.hypercore;
                      const mediaThumbUrl = `./media/${(hc.thumbnailUri || hc.uri).replace(/^\/media\//, '')}`;
                      const isVideo = tx.amount >= 10;

                      return (
                        <tr key={tx.id} className="hover:bg-black/20 transition-colors">
                          <td className="py-2 text-[var(--hapa-neon-cyan)] font-bold">
                            #{String(hc.seq).padStart(6, '0')}
                          </td>
                          <td className="py-2 text-white">
                            {tx.date}
                          </td>
                          <td className="py-2">
                            <span className="hapa-badge" data-intent="success">
                              INFLOW
                            </span>
                          </td>
                          <td className="py-2 text-right text-[var(--hapa-neon-green)] font-bold">
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-2 text-[var(--hapa-muted)] truncate max-w-[80px]" title={hc.blockHash}>
                            {hc.blockHash.slice(0, 8)}...
                          </td>
                          <td className="py-2 text-[var(--hapa-neon-violet)] truncate max-w-[80px]" title={hc.signature}>
                            {hc.signature.slice(0, 8)}...
                          </td>
                          <td className="py-2 text-white flex items-center space-x-2">
                            {hc.uri && (
                              <div className="relative flex-shrink-0 cursor-pointer" onClick={() => setSelectedTx(tx)}>
                                <img 
                                  src={mediaThumbUrl} 
                                  alt="Thumbnail" 
                                  className="w-7 h-7 rounded border border-[var(--hapa-line)] object-cover bg-black/40 hover:border-[var(--hapa-neon-cyan)] transition-colors"
                                />
                                <div className="absolute bottom-0 right-0 bg-black/70 p-0.5 rounded border border-[var(--hapa-line)]/50">
                                  {isVideo ? (
                                    <FilmIcon className="h-1.5 w-1.5 text-[var(--hapa-neon-magenta)]" />
                                  ) : (
                                    <PhotoIcon className="h-1.5 w-1.5 text-[var(--hapa-neon-cyan)]" />
                                  )}
                                </div>
                              </div>
                            )}
                            <span 
                              className="truncate max-w-[100px] hover:text-[var(--hapa-neon-cyan)] cursor-pointer transition-colors" 
                              title={hc.fileName}
                              onClick={() => setSelectedTx(tx)}
                            >
                              {hc.fileName}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {selectedTx && <MediaTelemetryModal transaction={selectedTx} onClose={() => setSelectedTx(null)} />}
    </div>
  );
}

export default CardTransactionListWidget;
