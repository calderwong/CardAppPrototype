import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeftIcon, 
  BuildingStorefrontIcon, 
  MapPinIcon, 
  PhoneIcon, 
  CalendarDaysIcon,
  CreditCardIcon,
  TagIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  XCircleIcon,
  ShieldExclamationIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';


const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

const formatDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};


function TransactionDetailPage({ transactions, cards }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    try {
      const foundTransaction = (transactions || []).find(t => t.id === Number(id));
      if (!foundTransaction) {
        setError('Transaction not found');
        setLoading(false);
        return;
      }

      setTransaction(foundTransaction);
      
      const foundCard = (cards || []).find(c => c.id === foundTransaction.cardId);
      setCard(foundCard);
      
      setLoading(false);
    } catch (err) {
      setError('Error loading transaction details');
      setLoading(false);
    }
  }, [id, transactions, cards]);

  const getStatusDisplay = (status) => {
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
          icon: <ArrowPathIcon className="h-4 w-4 mr-1.5" />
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

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[var(--hapa-neon-cyan)]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="hapa-panel" data-variant="notch" style={{ borderColor: 'var(--hapa-neon-red)' }}>
          <header className="hapa-panel-head">
            <h4 style={{ color: 'var(--hapa-neon-red)' }}>ERROR</h4>
          </header>
          <div className="p-5 font-mono text-xs uppercase tracking-wider text-white space-y-4">
            <p>{error}</p>
            <button
              onClick={() => navigate(-1)}
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="danger"
              style={{ minHeight: '34px' }}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="max-w-4xl mx-auto p-4 space-y-6">
        <div className="hapa-panel" data-variant="notch" style={{ borderColor: 'var(--hapa-neon-gold)' }}>
          <header className="hapa-panel-head">
            <h4 style={{ color: 'var(--hapa-neon-gold)' }}>TRANSACTION NOT FOUND</h4>
          </header>
          <div className="p-5 font-mono text-xs uppercase tracking-wider text-white space-y-4">
            <p>The requested transaction could not be resolved.</p>
            <button
              onClick={() => navigate(-1)}
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="warning"
              style={{ minHeight: '34px' }}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statusDisplay = getStatusDisplay(transaction.status);

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Header with back button */}
      <div className="flex items-center space-x-3 mb-2">
        <button
          onClick={() => navigate(-1)}
          className="text-neutral-400 hover:text-white transition-colors"
          aria-label="Go back"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <h1 className="hapa-title m-0">TRANSACTION RECORD</h1>
      </div>

      {/* Transaction Summary Card */}
      <div className="hapa-panel" data-variant="notch">
        <div className="p-5 space-y-4 font-mono text-xs uppercase tracking-wider">
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-base font-bold text-white mb-1">
                {transaction.merchantName.toUpperCase()}
              </h2>
              <p className="text-[10px] text-[var(--hapa-muted)]">
                {formatDate(transaction.date).toUpperCase()}
              </p>
            </div>
            <div className="text-right">
              <div className={`text-base font-bold font-mono ${
                transaction.status === 'Refunded' ? 'text-[var(--hapa-neon-violet)]' : 'text-white'
              }`}>
                {transaction.status === 'Refunded' ? '-' : ''}{formatCurrency(transaction.amount)}
              </div>
              {card && card.rewardsRate > 0 && transaction.status === 'Completed' && (
                <div className="text-[10px] text-[var(--hapa-neon-green)] font-bold mt-1">
                  +{formatCurrency(transaction.amount * card.rewardsRate)} REWARD
                </div>
              )}
            </div>
          </div>
          
          <div className="flex items-center">
            <span className="hapa-badge" data-intent={statusDisplay.intent}>
              {statusDisplay.icon}
              {transaction.status.toUpperCase()}
            </span>
          </div>
          
          {/* Display additional information based on status */}
          {transaction.status === 'Declined' && transaction.declineReason && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-[10px] text-[var(--hapa-neon-red)] flex items-start">
              <ShieldExclamationIcon className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold mb-1">DECLINED REASON</div>
                <div className="normal-case text-[var(--hapa-muted)]">{transaction.declineReason}</div>
              </div>
            </div>
          )}
          
          {transaction.status === 'Refunded' && (
            <div className="p-3 bg-[var(--hapa-neon-violet)]/10 border border-[var(--hapa-neon-violet)]/30 rounded text-[10px] text-[var(--hapa-neon-violet)] flex items-start">
              <InformationCircleIcon className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold mb-1">REFUND INFORMATION</div>
                {transaction.originalTransactionDate && (
                  <div>ORIGINAL DATE: {formatDate(transaction.originalTransactionDate).toUpperCase()}</div>
                )}
                {transaction.refundReason && (
                  <div>REASON: {transaction.refundReason.toUpperCase()}</div>
                )}
              </div>
            </div>
          )}
          
          {transaction.status === 'Processing' && transaction.processingDetails && (
            <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded text-[10px] text-[var(--hapa-neon-blue)] flex items-start">
              <ClockIcon className="h-4 w-4 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-bold mb-1">PROCESSING STATUS</div>
                <div className="normal-case text-[var(--hapa-muted)]">{transaction.processingDetails}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {/* Merchant Details */}
        <div className="hapa-panel" data-variant="notch">
          <header className="hapa-panel-head flex items-center">
            <BuildingStorefrontIcon className="h-4 w-4 mr-2 text-[var(--hapa-muted)]" />
            <h4>MERCHANT INFORMATION</h4>
          </header>
          <div className="p-4 space-y-3 font-mono text-[10px] uppercase tracking-wider text-white">
            <div>
              <p className="text-[var(--hapa-muted)]">NAME</p>
              <p className="font-bold text-white">{transaction.merchantName.toUpperCase()}</p>
            </div>
            
            {transaction.merchantAddress && (
              <div>
                <p className="text-[var(--hapa-muted)] flex items-center">
                  <MapPinIcon className="h-3 w-3 mr-1 text-[var(--hapa-muted)]" />
                  ADDRESS
                </p>
                <p className="text-white">{transaction.merchantAddress.toUpperCase()}</p>
              </div>
            )}
            
            {transaction.merchantPhone && (
              <div>
                <p className="text-[var(--hapa-muted)] flex items-center">
                  <PhoneIcon className="h-3 w-3 mr-1 text-[var(--hapa-muted)]" />
                  PHONE
                </p>
                <p className="text-white font-mono">{transaction.merchantPhone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Transaction Details */}
        <div className="hapa-panel" data-variant="notch">
          <header className="hapa-panel-head flex items-center">
            <CurrencyDollarIcon className="h-4 w-4 mr-2 text-[var(--hapa-muted)]" />
            <h4>TRANSACTION METRICS</h4>
          </header>
          <div className="p-4 space-y-3 font-mono text-[10px] uppercase tracking-wider text-white">
            <div>
              <p className="text-[var(--hapa-muted)] flex items-center">
                <CalendarDaysIcon className="h-3 w-3 mr-1 text-[var(--hapa-muted)]" />
                TIMESTAMP
              </p>
              <p className="text-white">{formatDate(transaction.date).toUpperCase()}</p>
            </div>
            
            <div>
              <p className="text-[var(--hapa-muted)] flex items-center">
                <TagIcon className="h-3 w-3 mr-1 text-[var(--hapa-muted)]" />
                CATEGORY
              </p>
              <p className="text-white">{transaction.category.toUpperCase()}</p>
            </div>
            
            <div>
              <p className="text-[var(--hapa-muted)] flex items-center">
                <CreditCardIcon className="h-3 w-3 mr-1 text-[var(--hapa-muted)]" />
                ACCEDITED NODE
              </p>
              <div className="flex items-center space-x-2">
                <span className="text-white">
                  {card ? `${card.cardType.toUpperCase()} ****${transaction.cardLast4}` : `****${transaction.cardLast4}`}
                </span>
                {card && (
                  <Link to={`/card/${card.id}`} className="text-[var(--hapa-neon-cyan)] hover:underline font-bold">
                    VIEW NODE
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Map Section */}
      {transaction.latitude && transaction.longitude && (
        <div className="hapa-panel" data-variant="notch">
          <header className="hapa-panel-head flex items-center">
            <MapPinIcon className="h-4 w-4 mr-2 text-[var(--hapa-muted)]" />
            <h4>SPATIAL COORDINATES</h4>
          </header>
          <div className="p-4">
            <div className="h-48 bg-black/40 rounded-lg flex items-center justify-center border border-[var(--hapa-line)] font-mono text-xs uppercase text-[var(--hapa-muted)]">
              <span>LAT: {transaction.latitude} / LNG: {transaction.longitude}</span>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--hapa-line)]">
        <button
          onClick={() => navigate(-1)}
          className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
          data-intent="ghost"
          style={{ minHeight: '34px' }}
        >
          Back
        </button>
        
        {transaction.status === 'Completed' && (
          <>
            <button
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="danger"
              style={{ minHeight: '34px' }}
            >
              Report Issue
            </button>
            <button
              className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
              data-intent="primary"
              style={{ minHeight: '34px' }}
            >
              Export Receipt
            </button>
          </>
        )}
        
        {transaction.status === 'Pending' && (
          <button
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
            data-intent="warning"
            style={{ minHeight: '34px' }}
          >
            Check Status
          </button>
        )}
        
        {transaction.status === 'Declined' && (
          <button
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
            data-intent="danger"
            style={{ minHeight: '34px' }}
          >
            Contact Support
          </button>
        )}
        
        {transaction.status === 'Processing' && (
          <button
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
            data-intent="primary"
            style={{ minHeight: '34px' }}
          >
            Check Status
          </button>
        )}
        
        {transaction.status === 'Refunded' && (
          <button
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4"
            data-intent="primary"
            style={{ minHeight: '34px' }}
          >
            Refund Details
          </button>
        )}
      </div>
    </div>
  );
}

export default TransactionDetailPage;
