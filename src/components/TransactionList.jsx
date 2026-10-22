import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPinIcon, 
  PhoneIcon, 
  InformationCircleIcon, 
  CalendarDaysIcon, 
  TagIcon, 
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  XCircleIcon,
  XMarkIcon,
  CpuChipIcon,
  ShieldCheckIcon,
  PhotoIcon,
  FilmIcon,
  BookOpenIcon,
  LightBulbIcon,
  Square2StackIcon,
  SparklesIcon,
  IdentificationIcon
} from '@heroicons/react/24/outline';

// Helper to format currency
const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

// Helper to format bytes
const formatBytes = (bytes) => {
  if (!bytes) return 'N/A';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const getStatusConfig = (status) => {
  switch (status) {
    case 'Completed':
      return {
        intent: 'success',
        icon: <CheckCircleIcon className="h-4 w-4 mr-1.5" />
      };
    case 'Pending':
      return {
        intent: 'warning',
        icon: <ClockIcon className="h-4 w-4 mr-1.5" />
      };
    case 'Processing':
      return {
        intent: 'info',
        icon: <ArrowPathIcon className="h-4 w-4 mr-1.5 animate-spin" />
      };
    case 'Refunded':
      return {
        intent: 'primary',
        icon: <ArrowPathIcon className="h-4 w-4 mr-1.5" />
      };
    case 'Declined':
      return {
        intent: 'danger',
        icon: <XCircleIcon className="h-4 w-4 mr-1.5" />
      };
    default:
      return {
        intent: 'danger',
        icon: <ExclamationCircleIcon className="h-4 w-4 mr-1.5" />
      };
  }
};

function TransactionList({ transactions, title = "Recent Transactions", rewardsRate = 0 }) {
  const [selectedTx, setSelectedTx] = useState(null); // Active transaction modal state

  if (!transactions || transactions.length === 0) {
    return (
      <div className="hapa-panel p-6" data-variant="notch">
        <header className="hapa-panel-head">
          <h4>{title.toUpperCase()}</h4>
        </header>
        <p className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] text-center py-6">
          No transaction entries resolved.
        </p>
      </div>
    );
  }

  const handleOpenDetails = (tx) => {
    setSelectedTx(tx);
  };

  const handleCloseDetails = () => {
    setSelectedTx(null);
  };

  return (
    <div className="hapa-panel overflow-hidden" data-variant="notch">
      <header className="hapa-panel-head">
        <h4>{title.toUpperCase()}</h4>
      </header>

      {/* Responsive: Mobile List Layout (shown on smaller screens) */}
      <div className="block md:hidden p-3 space-y-3">
        {transactions.map((transaction) => {
          const canEarnRewards = rewardsRate > 0 && transaction.status === 'Completed';
          const rewardAmount = canEarnRewards ? transaction.amount * rewardsRate : 0;
          const statusConfig = getStatusConfig(transaction.status);
          const hc = transaction.hypercore;

          return (
            <div key={transaction.id} className="border border-[var(--hapa-line)] rounded-xl p-3 bg-black/30 hover:border-[var(--hapa-line-hot)] transition-all duration-200">
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center space-x-3 flex-1">
                  {hc && hc.uri && (
                    <div className="relative flex-shrink-0" onClick={() => handleOpenDetails(transaction)}>
                      {hc.uri.startsWith('did:hapa:mind') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(157,116,255,0.1)] cursor-pointer hover:border-[var(--hapa-neon-violet)] transition-colors text-[var(--hapa-neon-violet)]">
                          <CpuChipIcon className="h-5 w-5" />
                        </div>
                      ) : hc.uri.startsWith('did:hapa:secondbrain') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(57,255,20,0.1)] cursor-pointer hover:border-[#39ff14] transition-colors text-[#39ff14]">
                          <LightBulbIcon className="h-5 w-5" />
                        </div>
                      ) : hc.uri.startsWith('did:hapa:wiki') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(0,243,255,0.1)] cursor-pointer hover:border-[var(--hapa-neon-cyan)] transition-colors text-[var(--hapa-neon-cyan)]">
                          <BookOpenIcon className="h-5 w-5" />
                        </div>
                      ) : hc.uri.startsWith('did:hapa:card') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(255,157,0,0.1)] cursor-pointer hover:border-[#ff9d00] transition-colors text-[#ff9d00]">
                          <Square2StackIcon className="h-5 w-5" />
                        </div>
                      ) : hc.uri.startsWith('did:hapa:tarot') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(182,36,255,0.1)] cursor-pointer hover:border-[#b624ff] transition-colors text-[#b624ff]">
                          <SparklesIcon className="h-5 w-5" />
                        </div>
                      ) : hc.uri.startsWith('did:hapa:item') ? (
                        <div className="w-10 h-10 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(0,255,204,0.1)] cursor-pointer hover:border-[#00ffcc] transition-colors text-[#00ffcc]">
                          <IdentificationIcon className="h-5 w-5" />
                        </div>
                      ) : (
                        <>
                          <img 
                            src={`./media/${(hc.thumbnailUri || hc.uri).replace(/^\/media\//, '')}`} 
                            alt="Thumbnail" 
                            className="w-10 h-10 rounded border border-[var(--hapa-line)] object-cover bg-black/40 cursor-pointer hover:border-[var(--hapa-neon-cyan)] transition-colors"
                          />
                          <div className="absolute bottom-0 right-0 bg-black/70 p-0.5 rounded border border-[var(--hapa-line)]/50">
                            {transaction.amount >= 10 ? (
                              <FilmIcon className="h-2 w-2 text-[var(--hapa-neon-magenta)]" />
                            ) : (
                              <PhotoIcon className="h-2 w-2 text-[var(--hapa-neon-cyan)]" />
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white text-xs truncate">
                      {transaction.merchantName.toUpperCase()}
                    </div>
                    <div className="text-[9px] text-[var(--hapa-muted)] font-mono flex items-center mt-1">
                      <CalendarDaysIcon className="h-3 w-3 mr-1" />
                      {transaction.date}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono flex-shrink-0">
                  <div className={`font-bold text-xs ${transaction.status === 'Refunded' ? 'text-[var(--hapa-neon-rose)]' : 'text-white'}`}>
                    {transaction.status === 'Refunded' ? '-' : ''}{formatCurrency(transaction.amount)}
                  </div>
                  {canEarnRewards && (
                    <div className="text-[8px] text-[var(--hapa-neon-green)] font-semibold mt-0.5">
                      +{formatCurrency(rewardAmount)}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-center mt-3 pt-2 border-t border-[var(--hapa-line)]/50">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="hapa-badge" data-intent={statusConfig.intent}>
                    {statusConfig.icon}
                    {transaction.status}
                  </span>
                  {transaction.category && (
                    <span className="text-[9px] text-[var(--hapa-muted)] font-mono flex items-center">
                      <TagIcon className="h-3 w-3 mr-1 text-[var(--hapa-neon-cyan)]" />
                      {transaction.category.toUpperCase()}
                    </span>
                  )}
                  {hc && hc.sizeBytes && (
                    <span className="text-[9px] text-[var(--hapa-muted)] font-mono flex items-center">
                      <CpuChipIcon className="h-3 w-3 mr-1 text-[var(--hapa-neon-magenta)]" />
                      {formatBytes(hc.sizeBytes)}
                    </span>
                  )}
                </div>
                <button 
                  onClick={() => handleOpenDetails(transaction)}
                  className="hapa-btn text-[10px] font-bold uppercase tracking-wider" 
                  data-intent="ghost"
                  style={{ minHeight: '26px', padding: '0 8px' }}
                >
                  View <ArrowRightIcon className="h-3 w-3 ml-1" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Responsive: Desktop Table Layout (shown on larger screens) */}
      <div className="hidden md:block overflow-x-auto relative">
        <table className="hapa-table min-w-full">
          <thead>
            <tr>
              <th scope="col" className="text-left font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Date
              </th>
              <th scope="col" className="text-left font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Merchant / Source
              </th>
              <th scope="col" className="text-left font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Category
              </th>
              <th scope="col" className="text-right font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Amount
              </th>
              <th scope="col" className="text-right font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Data Size
              </th>
              <th scope="col" className="text-left font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Status
              </th>
              <th scope="col" className="text-left font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">
                Card
              </th>
              <th scope="col" className="sticky right-0 bg-[var(--hapa-bg-raised)] z-10">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => {
              const canEarnRewards = rewardsRate > 0 && transaction.status === 'Completed';
              const rewardAmount = canEarnRewards ? transaction.amount * rewardsRate : 0;
              const statusConfig = getStatusConfig(transaction.status);
              const hc = transaction.hypercore;

              return (
                <tr key={transaction.id} className="hover:bg-white/5 transition-all duration-200">
                  <td className="font-mono text-xs text-[var(--hapa-muted)] whitespace-nowrap">
                    {transaction.date}
                  </td>
                  <td className="whitespace-nowrap font-bold text-white flex items-center space-x-3">
                    {hc && hc.uri && (
                      <div className="relative flex-shrink-0" onClick={() => handleOpenDetails(transaction)}>
                        {hc.uri.startsWith('did:hapa:mind') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(157,116,255,0.1)] cursor-pointer hover:border-[var(--hapa-neon-violet)] transition-colors text-[var(--hapa-neon-violet)]">
                            <CpuChipIcon className="h-4 w-4" />
                          </div>
                        ) : hc.uri.startsWith('did:hapa:secondbrain') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(57,255,20,0.1)] cursor-pointer hover:border-[#39ff14] transition-colors text-[#39ff14]">
                            <LightBulbIcon className="h-4 w-4" />
                          </div>
                        ) : hc.uri.startsWith('did:hapa:wiki') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(0,243,255,0.1)] cursor-pointer hover:border-[var(--hapa-neon-cyan)] transition-colors text-[var(--hapa-neon-cyan)]">
                            <BookOpenIcon className="h-4 w-4" />
                          </div>
                        ) : hc.uri.startsWith('did:hapa:card') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(255,157,0,0.1)] cursor-pointer hover:border-[#ff9d00] transition-colors text-[#ff9d00]">
                            <Square2StackIcon className="h-4 w-4" />
                          </div>
                        ) : hc.uri.startsWith('did:hapa:tarot') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(182,36,255,0.1)] cursor-pointer hover:border-[#b624ff] transition-colors text-[#b624ff]">
                            <SparklesIcon className="h-4 w-4" />
                          </div>
                        ) : hc.uri.startsWith('did:hapa:item') ? (
                          <div className="w-8 h-8 rounded border border-[var(--hapa-line)] flex items-center justify-center bg-[rgba(0,255,204,0.1)] cursor-pointer hover:border-[#00ffcc] transition-colors text-[#00ffcc]">
                            <IdentificationIcon className="h-4 w-4" />
                          </div>
                        ) : (
                          <>
                            <img 
                              src={`./media/${(hc.thumbnailUri || hc.uri).replace(/^\/media\//, '')}`} 
                              alt="Thumbnail" 
                              className="w-8 h-8 rounded border border-[var(--hapa-line)] object-cover bg-black/40 cursor-pointer hover:border-[var(--hapa-neon-cyan)] transition-colors"
                            />
                            <div className="absolute bottom-0 right-0 bg-black/70 p-0.5 rounded border border-[var(--hapa-line)]/50">
                              {transaction.amount >= 10 ? (
                                <FilmIcon className="h-2 w-2 text-[var(--hapa-neon-magenta)]" />
                              ) : (
                                <PhotoIcon className="h-2 w-2 text-[var(--hapa-neon-cyan)]" />
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}
                    <div>
                      <span>{transaction.merchantName.toUpperCase()}</span>
                      {(transaction.merchantAddress || transaction.merchantPhone) && (
                        <span className="ml-2 group relative inline-block">
                          <InformationCircleIcon className="h-4 w-4 text-[var(--hapa-muted)] inline-block cursor-help hover:text-[var(--hapa-neon-cyan)] transition-colors" />
                          <div className="absolute hidden group-hover:block bg-neutral-950 text-white text-[10px] font-mono rounded border border-[var(--hapa-line)] py-2 px-3 z-20 whitespace-nowrap -mt-12 -ml-4 shadow-xl">
                            {transaction.merchantAddress && <div className="mb-1"><MapPinIcon className="h-3 w-3 inline mr-1 text-[var(--hapa-neon-cyan)]"/>{transaction.merchantAddress}</div>}
                            {transaction.merchantPhone && <div><PhoneIcon className="h-3 w-3 inline mr-1 text-[var(--hapa-neon-magenta)]"/>{transaction.merchantPhone}</div>}
                          </div>
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="font-mono text-xs text-[var(--hapa-muted)] whitespace-nowrap">
                    {transaction.category.toUpperCase()}
                  </td>
                  <td className="font-mono text-xs text-right whitespace-nowrap font-bold">
                    <div className={transaction.status === 'Refunded' ? 'text-[var(--hapa-neon-rose)]' : 'text-white'}>
                      {transaction.status === 'Refunded' ? '-' : ''}{formatCurrency(transaction.amount)}
                    </div>
                    {canEarnRewards && (
                      <div className="text-[9px] text-[var(--hapa-neon-green)] font-semibold mt-0.5">
                        +{formatCurrency(rewardAmount)} ({rewardsRate * 100}%)
                      </div>
                    )}
                  </td>
                  <td className="font-mono text-xs text-right text-[var(--hapa-muted)] whitespace-nowrap">
                    {hc && hc.sizeBytes ? formatBytes(hc.sizeBytes) : 'N/A'}
                  </td>
                  <td className="whitespace-nowrap">
                    <span className="hapa-badge" data-intent={statusConfig.intent}>
                      {statusConfig.icon}
                      {transaction.status}
                    </span>
                  </td>
                  <td className="font-mono text-xs text-[var(--hapa-muted)] whitespace-nowrap">
                    **** {transaction.cardLast4}
                  </td>
                  <td className="whitespace-nowrap text-right sticky right-0 bg-[var(--hapa-bg-raised)] z-10">
                    <button 
                      onClick={() => handleOpenDetails(transaction)}
                      className="hapa-btn text-xs font-bold uppercase tracking-wider" 
                      data-intent="ghost"
                      style={{ minHeight: '28px', padding: '0 10px' }}
                    >
                      View <ArrowRightIcon className="h-3 w-3 ml-1" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {selectedTx && <MediaTelemetryModal transaction={selectedTx} onClose={handleCloseDetails} />}
    </div>
  );
}

// Media Telemetry Modal Component
function MediaTelemetryModal({ transaction, onClose }) {
  const hc = transaction.hypercore;
  if (!hc) return null;

  const isVideo = transaction.amount >= 10;
  const mediaUrl = `./media/${hc.uri.replace(/^\/media\//, '')}`;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start justify-center z-50 p-4 overflow-y-auto">
      <div className="hapa-panel max-w-3xl w-full my-4" data-variant="notch">
        <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
          <div className="flex items-center space-x-2">
            {hc.uri.startsWith('did:hapa:secondbrain') ? (
              <>
                <LightBulbIcon className="h-4 w-4 text-[#39ff14] animate-pulse" />
                <h2 className="text-xs font-bold font-mono tracking-widest text-[#39ff14] uppercase">
                  SECOND BRAIN NOTE DETAILS
                </h2>
              </>
            ) : hc.uri.startsWith('did:hapa:wiki') ? (
              <>
                <BookOpenIcon className="h-4 w-4 text-[var(--hapa-neon-cyan)] animate-pulse" />
                <h2 className="text-xs font-bold font-mono tracking-widest text-[var(--hapa-neon-cyan)] uppercase">
                  WIKI ARTICLE PROVENANCE
                </h2>
              </>
            ) : hc.uri.startsWith('did:hapa:tarot') ? (
              <>
                <SparklesIcon className="h-4 w-4 text-[#b624ff] animate-pulse" />
                <h2 className="text-xs font-bold font-mono tracking-widest text-[#b624ff] uppercase">
                  TAROT CARD DETAILS
                </h2>
              </>
            ) : hc.uri.startsWith('did:hapa:item') ? (
              <>
                <IdentificationIcon className="h-4 w-4 text-[#00ffcc] animate-pulse" />
                <h2 className="text-xs font-bold font-mono tracking-widest text-[#00ffcc] uppercase">
                  ITEM CARD DETAILS
                </h2>
              </>
            ) : (
              <>
                <CpuChipIcon className={`h-4 w-4 animate-pulse ${hc.uri.startsWith('did:hapa:mind') ? 'text-[var(--hapa-neon-violet)]' : 'text-[var(--hapa-neon-cyan)]'}`} />
                <h2 className={`text-xs font-bold font-mono tracking-widest uppercase ${hc.uri.startsWith('did:hapa:mind') ? 'text-[var(--hapa-neon-violet)]' : 'text-[var(--hapa-neon-cyan)]'}`}>
                  {hc.uri.startsWith('did:hapa:mind') ? 'COGNITIVE CORE AUDIT' : 'TRANSACTION PROVENANCE AUDIT'}
                </h2>
              </>
            )}
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white transition-colors">
            <XMarkIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs text-white">
          {/* Media Viewer */}
          <div className="space-y-3">
            <h4 className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px] font-bold">
              Ledger Attached Asset
            </h4>
            <div className="border border-[var(--hapa-line)] rounded bg-black/40 overflow-hidden flex items-center justify-center p-2" style={{ minHeight: '260px' }}>
              {hc.uri.startsWith('did:hapa:mind') || hc.uri.startsWith('did:hapa:secondbrain') || hc.uri.startsWith('did:hapa:wiki') ? (
                (() => {
                  let badgeColor = 'var(--hapa-neon-violet)';
                  let bgStyle = 'bg-[rgba(157,116,255,0.05)]';
                  let borderStyle = 'border-[rgba(157,116,255,0.2)]';
                  let titlePrefix = 'Mind Node';
                  let Icon = CpuChipIcon;
                  
                  if (hc.uri.startsWith('did:hapa:secondbrain')) {
                    badgeColor = '#39ff14';
                    bgStyle = 'bg-[rgba(57,255,20,0.05)]';
                    borderStyle = 'border-[rgba(57,255,20,0.2)]';
                    titlePrefix = 'Second Brain';
                    Icon = LightBulbIcon;
                  } else if (hc.uri.startsWith('did:hapa:wiki')) {
                    badgeColor = 'var(--hapa-neon-cyan)';
                    bgStyle = 'bg-[rgba(0,243,255,0.05)]';
                    borderStyle = 'border-[rgba(0,243,255,0.2)]';
                    titlePrefix = 'Wiki Document';
                    Icon = BookOpenIcon;
                  } else if (hc.uri.startsWith('did:hapa:card')) {
                    badgeColor = '#ff9d00';
                    bgStyle = 'bg-[rgba(255,157,0,0.05)]';
                    borderStyle = 'border-[rgba(255,157,0,0.2)]';
                    titlePrefix = 'Guild Library Card';
                    Icon = Square2StackIcon;
                  } else if (hc.uri.startsWith('did:hapa:tarot')) {
                    badgeColor = '#b624ff';
                    bgStyle = 'bg-[rgba(182,36,255,0.05)]';
                    borderStyle = 'border-[rgba(182,36,255,0.2)]';
                    titlePrefix = 'Tarot Card';
                    Icon = SparklesIcon;
                  } else if (hc.uri.startsWith('did:hapa:item')) {
                    badgeColor = '#00ffcc';
                    bgStyle = 'bg-[rgba(0,255,204,0.05)]';
                    borderStyle = 'border-[rgba(0,255,204,0.2)]';
                    titlePrefix = 'Item Card';
                    Icon = IdentificationIcon;
                  }

                  return (
                    <div className={`w-full min-h-[260px] border border-[var(--hapa-line)] rounded ${bgStyle} p-4 flex flex-col justify-between font-mono text-[10px] text-left`}>
                      <div className={`flex justify-between items-center border-b ${borderStyle} pb-2 mb-3`}>
                        <span className="font-bold uppercase tracking-wider" style={{ color: badgeColor }}>
                          {titlePrefix}: {hc.recordDetail?.type?.toUpperCase()}
                        </span>
                        <span className="text-neutral-500 font-bold">#{hc.recordDetail?.id}</span>
                      </div>
                      <div className="flex-grow space-y-3 overflow-y-auto max-h-[200px] pr-1">
                        {hc.recordDetail?.summary && (
                          <div>
                            <div className="text-[8px] text-[var(--hapa-muted)] uppercase tracking-wider mb-0.5">Summary</div>
                            <div className="text-white border-l-2 pl-2" style={{ borderColor: badgeColor }}>
                              {hc.recordDetail.summary}
                            </div>
                          </div>
                        )}
                        {hc.recordDetail?.details && Object.entries(hc.recordDetail.details).map(([key, val]) => (
                          <div key={key}>
                            <div className="text-[8px] text-[var(--hapa-muted)] uppercase tracking-wider mb-0.5">
                              {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                            </div>
                            <div className="text-white break-words">{String(val)}</div>
                          </div>
                        ))}
                      </div>
                      <div className={`flex items-center space-x-2 mt-3 pt-2 border-t ${borderStyle} text-[8px] text-[var(--hapa-muted)]`}>
                        <Icon className="h-3 w-3 animate-pulse" style={{ color: badgeColor }} />
                        <span>Simulated record payload; signatures and integrity are unverified.</span>
                      </div>
                    </div>
                  );
                })()
              ) : isVideo ? (
                <video 
                  src={mediaUrl} 
                  controls 
                  className="w-full max-h-[300px] object-contain rounded" 
                />
              ) : (
                <img 
                  src={mediaUrl} 
                  alt={hc.fileName} 
                  className="w-full max-h-[300px] object-contain rounded hover:scale-105 transition-transform duration-300"
                />
              )}
            </div>
            <div className="text-[9px] text-[var(--hapa-muted)] text-center break-all">
              {hc.fileName}
            </div>
          </div>

          {/* Telemetry metadata */}
          <div className="space-y-4">
            <h4 className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px] font-bold">
              Demo record details
            </h4>

            <div className="space-y-2.5 bg-black/20 border border-[var(--hapa-line)]/50 p-4 rounded-lg">
              <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                <span className="text-[var(--hapa-muted)] uppercase text-[10px]">SEQUENCE ID</span>
                <span className="text-[var(--hapa-neon-cyan)] font-bold">#{String(hc.seq).padStart(6, '0')}</span>
              </div>
              <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                <span className="text-[var(--hapa-muted)] uppercase text-[10px]">TRANSACTION TYPE</span>
                <span className="hapa-badge" data-intent="success">INFLOW</span>
              </div>
              <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                <span className="text-[var(--hapa-muted)] uppercase text-[10px]">VALUE CREDITS</span>
                <span className="text-[var(--hapa-neon-green)] font-bold">{formatCurrency(transaction.amount)}</span>
              </div>
              <div className="flex justify-between border-b border(--hapa-line)/20 pb-1.5">
                <span className="text-[var(--hapa-muted)] uppercase text-[10px]">MIME TYPE</span>
                <span>{hc.mimeType || (isVideo ? 'video/mp4' : 'image/png')}</span>
              </div>
              {hc.sizeBytes && (
                <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                  <span className="text-[var(--hapa-muted)] uppercase text-[10px]">FILE SIZE</span>
                  <span>{formatBytes(hc.sizeBytes)}</span>
                </div>
              )}
              {hc.width && hc.height && (
                <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                  <span className="text-[var(--hapa-muted)] uppercase text-[10px]">DIMENSIONS</span>
                  <span>{hc.width} x {hc.height} PX</span>
                </div>
              )}
              {hc.requirementId && (
                <div className="flex justify-between border-b border-[var(--hapa-line)]/20 pb-1.5">
                  <span className="text-[var(--hapa-muted)] uppercase text-[10px]">KIT CLASSIFICATION</span>
                  <span className="text-[var(--hapa-neon-gold)] font-bold">{hc.requirementId.toUpperCase()}</span>
                </div>
              )}
            </div>

            {/* Cryptographic hashes */}
            <div className="space-y-3">
              <h4 className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px] font-bold">
                Simulated record fields
              </h4>
              <div className="space-y-2 p-3 bg-black/40 border border-[var(--hapa-line)] rounded-lg font-mono text-[9px] break-all leading-normal text-[var(--hapa-muted)]">
                <div>
                  <span className="text-white block font-bold mb-0.5">BLOCK HASH:</span>
                  <span className="text-[var(--hapa-neon-cyan)]">{hc.blockHash}</span>
                </div>
                <div>
                  <span className="text-white block font-bold mb-0.5">PREVIOUS HASH:</span>
                  <span>{hc.prevHash}</span>
                </div>
                <div>
                  <span className="text-white block font-bold mb-0.5">UNVERIFIED DEMO FIELD:</span>
                  <span className="text-[var(--hapa-neon-violet)]">{hc.signature}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end p-4 border-t border-[var(--hapa-line)] bg-black/20">
          <button 
            onClick={onClose} 
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4" 
            data-intent="ghost"
            style={{ minHeight: '34px' }}
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
}

export { MediaTelemetryModal };
export default TransactionList;
