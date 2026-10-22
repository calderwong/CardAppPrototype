import React from 'react';
import { BanknotesIcon, ReceiptPercentIcon, ArrowDownTrayIcon, ClockIcon, BuildingLibraryIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';

function RewardsSummaryWidget({ 
  cardData, 
  formatCurrency, 
  formatDate,
  setShowWithdrawModal, 
  showWithdrawalSuccess,
  totalRewardsEarned
}) {

  const sortedWithdrawalHistory = cardData.rewardsWithdrawalHistory
    ? [...cardData.rewardsWithdrawalHistory].sort((a, b) => new Date(b.date) - new Date(a.date))
    : [];

  return (
    <div className="hapa-panel" data-variant="notch" style={{ borderColor: 'color-mix(in srgb, var(--hapa-neon-green) 35%, transparent)' }}>
      <header className="hapa-panel-head" style={{ borderBottomColor: 'color-mix(in srgb, var(--hapa-neon-green) 20%, transparent)' }}>
        <h4 style={{ color: 'var(--hapa-neon-green)' }}>Rewards Summary</h4>
      </header>
      
      <div className="p-5 space-y-4">
        {/* Success Message */}
        {showWithdrawalSuccess && (
          <div className="hapa-badge w-full py-2 flex items-center justify-start" data-intent="success">
            <CheckCircleIcon className="h-4 w-4 mr-2" />
            <span>Rewards successfully withdrawn!</span>
          </div>
        )}
        
        {/* Current Balance */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <BanknotesIcon className="h-4 w-4 mr-2 text-[var(--hapa-neon-green)]" />
            <span className="font-mono text-xs uppercase tracking-wider">Current Balance</span>
          </div>
          <span className="font-mono font-bold text-lg text-[var(--hapa-neon-green)]">
            {formatCurrency(cardData.rewardsBalance || 0)}
          </span>
        </div>
        
        {/* Rewards Rate */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <ReceiptPercentIcon className="h-4 w-4 mr-2 text-[var(--hapa-neon-blue)]" />
            <span className="font-mono text-xs uppercase tracking-wider">Rewards Rate</span>
          </div>
          <span className="font-mono font-bold text-white">
            {(cardData.rewardsRate * 100).toFixed(1)}%
          </span>
        </div>
        
        {/* Total Potential Earned */}
        <div className="font-mono text-[10px] text-[var(--hapa-muted)] uppercase tracking-wider leading-relaxed pt-2 border-t border-[var(--hapa-line)]">
          <span>Potential rewards from transactions: </span>
          <span className="text-white font-bold">~{formatCurrency(totalRewardsEarned)}</span>
        </div>

        {/* Withdraw Button */}
        <div className="pt-2">
          <button
            onClick={() => setShowWithdrawModal(true)}
            disabled={!cardData.rewardsBalance || cardData.rewardsBalance <= 0}
            className="hapa-btn w-full text-xs font-bold uppercase tracking-wider flex items-center justify-center"
            data-intent="success"
            style={{ minHeight: '36px' }}
          >
            <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
            Withdraw Rewards
          </button>
        </div>

        {/* Withdrawal History Section */}
        <div className="pt-4 border-t border-[var(--hapa-line)]">
          <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] mb-3 font-bold flex items-center">
            <ClockIcon className="h-4 w-4 mr-2" />
            Withdrawal History
          </h4>
          
          {sortedWithdrawalHistory.length > 0 ? (
            <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {sortedWithdrawalHistory.map((withdrawal) => (
                <li key={withdrawal.id} className="flex items-center justify-between text-xs border-b border-[var(--hapa-line)]/50 pb-2 font-mono">
                  <div className="flex items-center text-white">
                    <BuildingLibraryIcon className="h-3 w-3 mr-2 text-[var(--hapa-muted)] flex-shrink-0" />
                    <span>
                      <span className="font-bold text-[var(--hapa-neon-green)]">{formatCurrency(withdrawal.amount)}</span>
                      <span className="text-[var(--hapa-muted)] text-[10px] uppercase"> to {withdrawal.destinationAccount}</span>
                    </span>
                  </div>
                  <span className="text-[var(--hapa-muted)] whitespace-nowrap ml-1 text-[10px]">{format(new Date(withdrawal.date), 'MMM d, yy').toUpperCase()}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-mono text-[10px] text-[var(--hapa-muted)] uppercase tracking-wider italic">No withdrawals yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default RewardsSummaryWidget;
