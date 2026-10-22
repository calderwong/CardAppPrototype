import React from 'react';
import {
  BanknotesIcon,
  CalendarDaysIcon,
  ReceiptPercentIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const PaymentSummaryWidget = ({ cardData, formatCurrency, formatDate }) => {

  const {
    statementBalance = 0,
    minPayment = 0,
    paymentDueDate = null,
    autopayStatus = false,
    lastPaymentDate = null,
    lastPaymentAmount = 0
  } = cardData || {};

  return (
    <div className="hapa-panel" data-variant="notch">
      <header className="hapa-panel-head">
        <h4>Payment Summary</h4>
      </header>
      
      <div className="p-5 space-y-4">
        {/* Statement Balance */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <ReceiptPercentIcon className="h-4 w-4 mr-2" />
            <span className="font-mono text-xs uppercase tracking-wider">Statement Balance</span>
          </div>
          <span className="font-mono font-bold text-white">{formatCurrency(statementBalance)}</span>
        </div>
        
        {/* Autopay Status */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <ClockIcon className="h-4 w-4 mr-2" />
            <span className="font-mono text-xs uppercase tracking-wider">Autopay Status</span>
          </div>
          <span className="hapa-badge" data-intent={autopayStatus ? 'success' : 'danger'}>
            {autopayStatus ? (
              <CheckCircleIcon className="h-3 w-3 mr-1" />
            ) : (
              <XCircleIcon className="h-3 w-3 mr-1" />
            )}
            {autopayStatus ? 'ACTIVE' : 'INACTIVE'}
          </span>
        </div>
        
        {/* Minimum Payment */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <BanknotesIcon className="h-4 w-4 mr-2" />
            <span className="font-mono text-xs uppercase tracking-wider">Minimum Payment</span>
          </div>
          <span className="font-mono font-bold text-white">{formatCurrency(minPayment)}</span>
        </div>
        
        {/* Last Payment */}
        <div className="flex justify-between items-center text-sm">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <InformationCircleIcon className="h-4 w-4 mr-2" />
            <span className="font-mono text-xs uppercase tracking-wider">Last Payment</span>
          </div>
          {lastPaymentDate ? (
            <span className="font-mono font-bold text-white">
              {formatCurrency(lastPaymentAmount)} <span className="text-[var(--hapa-muted)] text-[10px] font-normal">ON {formatDate(lastPaymentDate).toUpperCase()}</span>
            </span>
          ) : (
            <span className="font-mono text-xs text-[var(--hapa-muted)] italic">NO RECENT PAYMENTS</span>
          )}
        </div>
        
        {/* Payment Due Date */}
        <div className="flex justify-between items-center text-sm pt-2 border-t border-[var(--hapa-line)]">
          <div className="flex items-center text-[var(--hapa-muted)]">
            <CalendarDaysIcon className="h-4 w-4 mr-2" />
            <span className="font-mono text-xs uppercase tracking-wider">Due Date</span>
          </div>
          <span className="font-mono font-bold text-[var(--hapa-neon-gold)]">
            {paymentDueDate ? formatDate(paymentDueDate).toUpperCase() : 'N/A'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummaryWidget;
