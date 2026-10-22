import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CreditCardIcon, LockClosedIcon, LockOpenIcon,
  EyeIcon, EyeSlashIcon,
  ArrowRightIcon, ArrowDownTrayIcon, XMarkIcon,
  CheckCircleIcon, BanknotesIcon, FlagIcon,
  ExclamationTriangleIcon, LockClosedIcon as LockClosedSolidIcon,
  GlobeAltIcon, CalendarDaysIcon, ClockIcon,
  ArrowLeftIcon, ChevronLeftIcon, ChevronRightIcon,
  SparklesIcon, ArrowPathIcon, PlusIcon,
  CurrencyDollarIcon, ReceiptPercentIcon,
  ChevronDownIcon, ChevronUpIcon,
  QuestionMarkCircleIcon
} from '@heroicons/react/24/outline';
const mockBankAccounts = [
  { id: 'acc1', name: 'Guild Checking', accountNumber: '*********1234', balance: 54320.50 },
  { id: 'acc2', name: 'Guild Reserve Savings', accountNumber: '*********5678', balance: 120500.00 }
];
import TransactionList from '../components/TransactionList';
import ConfirmationModal from '../components/ConfirmationModal';
import TravelNotificationModal from '../components/TravelNotificationModal';
import TravelMap from '../components/TravelMap';
import { Switch } from '@headlessui/react';
import ReportForm from '../components/ReportForm';
import { format } from 'date-fns';
import Card from '../components/Card/Card';
import LabelValueDisplay from '../components/common/LabelValueDisplay';
import CardDetailsWidget from '../components/CardDetailPage/CardDetailsWidget';
import PaymentSummaryWidget from '../components/CardDetailPage/PaymentSummaryWidget';
import RewardsSummaryWidget from '../components/CardDetailPage/RewardsSummaryWidget';
import TransactionDashboardWidget from '../components/CardDetailPage/TransactionDashboardWidget';
import TravelNotificationsWidget from '../components/CardDetailPage/TravelNotificationsWidget';
import CardTransactionListWidget from '../components/CardDetailPage/CardTransactionListWidget';
import WalletIntegrationModal from '../components/WalletIntegrationModal';

function CardDetailPage({ cards, setCards, transactions }) {
  const { id } = useParams();
  const cardIdKey = isNaN(Number(id)) ? id : Number(id);

  // Helper function to format dates consistently
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    try {
      return format(new Date(dateStr), 'MMM d, yyyy');
    } catch (error) {
      console.error("Error formatting date:", error);
      return dateStr;
    }
  };

  const paymentSectionRef = useRef(null);

  // --- State Declarations ---
  const [isLocked, setIsLocked] = useState(false);
  const [isOnlineFrozen, setIsOnlineFrozen] = useState(false);
  const [isAtmFrozen, setIsAtmFrozen] = useState(false);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportType, setReportType] = useState('lost');
  const [keepNumber, setKeepNumber] = useState(false);
  const [disputedTransactions, setDisputedTransactions] = useState({});
  const [reportSubmitted, setReportSubmitted] = useState(false);
  const [temporaryCardNumber, setTemporaryCardNumber] = useState('');
  const [disputeCount, setDisputeCount] = useState(0);
  const [showTravelModal, setShowTravelModal] = useState(false);
  const [travelNotifications, setTravelNotifications] = useState([]);
  const [copiedField, setCopiedField] = useState(null);
  const [revealStatus, setRevealStatus] = useState({ number: 'hidden', cvv: 'hidden', expiry: 'hidden' });
  const [paymentTypeToSchedule, setPaymentTypeToSchedule] = useState('Minimum');
  const [autoPaySelection, setAutoPaySelection] = useState('Minimum');
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [selectedWithdrawalAccount, setSelectedWithdrawalAccount] = useState(mockBankAccounts[0]?.id || '');
  const [showWithdrawalSuccess, setShowWithdrawalSuccess] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [hasScheduledPayment, setHasScheduledPayment] = useState(false);
  const [scheduledPaymentAmount, setScheduledPaymentAmount] = useState(0);
  const [scheduledPaymentDate, setScheduledPaymentDate] = useState('');
  const [autoPayEnabled, setAutoPayEnabled] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedAutopayAccount, setSelectedAutopayAccount] = useState('');
  const [selectedPaymentAccount, setSelectedPaymentAccount] = useState('');
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [selectedWalletType, setSelectedWalletType] = useState('');
  const [walletIntegrationStatus, setWalletIntegrationStatus] = useState([]);
  const [showMobileFormModal, setShowMobileFormModal] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // --- Calculate Derived Data ---
  const cardData = useMemo(() => {
    if (cardIdKey === undefined || cardIdKey === null || cardIdKey === '') return null;
    return cards.find(c => c.id === cardIdKey);
  }, [cardIdKey, cards]);

  const totalRewardsEarned = useMemo(() => {
    if (!cardData || !cardData.rewardsRate || cardData.rewardsRate <= 0) {
      return 0;
    }
    return (transactions || [])
      .filter(t => t.cardId === cardData.id && t.status === 'Completed')
      .reduce((sum, transaction) => sum + (transaction.amount * cardData.rewardsRate), 0);
  }, [cardData, transactions]);

  // Format currency with the Hapa Universal Currency Symbol "¤"
  const formatCurrency = (amount) => {
    if (amount === undefined || amount === null) return '¤0.00';
    return `¤${Number(amount).toFixed(2)}`;
  };

  const getCardProperty = (property, defaultValue = null) => {
    if (!cardData) return defaultValue;
    if (property.includes('.')) {
      const parts = property.split('.');
      let current = cardData;
      for (const part of parts) {
        if (current === undefined || current === null || current[part] === undefined) {
          return defaultValue;
        }
        current = current[part];
      }
      return current;
    }
    return cardData[property] !== undefined ? cardData[property] : defaultValue;
  };

  // --- Effect to Sync State with cardData ---
  useEffect(() => {
    if (!cardData) return;

    setRevealStatus({ number: 'hidden', cvv: 'hidden', expiry: 'hidden' });
    setCopiedField(null);
    setShowReportForm(false);
    
    const isCurrentlyLocked = cardData.status !== 'Active';
    setIsLocked(isCurrentlyLocked);
    setIsOnlineFrozen(cardData.onlineFrozen || false);
    setIsAtmFrozen(cardData.atmFrozen || false);
    setTravelNotifications(cardData.travelNotifications || []);
    
    setReportType('lost');
    setKeepNumber(false);
    setDisputedTransactions({});
    setReportSubmitted(false);
    setTemporaryCardNumber('');
    setDisputeCount(0);
    
    setPaymentTypeToSchedule('Minimum');
    setSelectedAccount(mockBankAccounts[0]?.id || '');
    setSelectedPaymentAccount(mockBankAccounts[0]?.id || '');
    setHasScheduledPayment(cardData.hasScheduledPayment || false);
    setScheduledPaymentAmount(cardData.scheduledPaymentAmount || 0);
    setScheduledPaymentDate(cardData.scheduledPaymentDate || '');
    setAutoPayEnabled(cardData.autoPayEnabled || false);
    setAutoPaySelection(cardData.autoPayType || 'Minimum');
    setShowPaymentModal(false);
    setSelectedAutopayAccount(cardData.autopayAccountId || mockBankAccounts[0]?.id || '');
    
    setSelectedWithdrawalAccount(mockBankAccounts[0]?.id || '');
    setShowWithdrawalModal(false);
    setShowWithdrawalSuccess(false);
  }, [cardData, cardIdKey]);

  // --- Loading / Not Found State ---
  if (!cardData) {
    return (
      <div className="container mx-auto p-4 text-center font-mono text-xs uppercase text-white">
        <Link to="/" className="hapa-btn text-xs inline-flex items-center mb-4" data-intent="ghost">
          <ArrowLeftIcon className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Link>
        <p className="text-sm text-[var(--hapa-muted)] mt-6">
          {!cardIdKey ? 'Invalid Card ID.' : 'Loading card details or card not found...'}
        </p>
      </div>
    );
  }

  const handleDisputeChange = (txId) => {
    setDisputedTransactions(prev => ({
      ...prev,
      [txId]: !prev[txId]
    }));
  };

  const handleReveal = (field) => {
    setRevealStatus(prev => ({ ...prev, [field]: 'prompting' }));
  };

  const handleConfirm = (field) => {
    setRevealStatus(prev => ({ ...prev, [field]: 'verifying' }));
    setTimeout(() => {
      setRevealStatus(prev => ({ ...prev, [field]: 'revealed' }));
    }, 1500);
  };

  const handleCancelReveal = (field) => {
    setRevealStatus(prev => ({ ...prev, [field]: 'hidden' }));
  };

  const toggleSensitive = (field, targetState = null) => {
    setRevealStatus(prev => {
      if (targetState) {
        return { ...prev, [field]: targetState };
      }
      const current = prev[field];
      const next = current === 'revealed' ? 'hidden' : 'prompting';
      return { ...prev, [field]: next };
    });
  };

  const handleCopyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const handleScrollToPayments = () => {
    if (paymentSectionRef.current) {
      paymentSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const formatCardNumber = (numStr) => {
    if (!numStr) return '';
    return numStr.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim();
  };

  const getArrivalDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return format(d, 'EEEE, MMMM d, yyyy');
  };

  const handleSubmitReport = (event) => {
    event.preventDefault();
    const disputes = Object.keys(disputedTransactions).filter(id => disputedTransactions[id]);
    setDisputeCount(disputes.length);
    const tempNum = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
    setTemporaryCardNumber(formatCardNumber(tempNum));
    setReportSubmitted(true);
    setShowReportForm(false);
  };

  const handleSaveTravelNotification = (newNotification) => {
    const updatedNotifications = [...travelNotifications, newNotification];
    setTravelNotifications(updatedNotifications);
    setCards(prevCards => prevCards.map(c => 
      c.id === cardData.id ? { ...c, travelNotifications: updatedNotifications } : c
    ));
    setShowTravelModal(false);
  };

  const formatDateRange = (start, end) => {
    if (!start || !end) return '';
    return `${format(new Date(start), 'MMM d')} - ${format(new Date(end), 'MMM d, yyyy')}`;
  };

  const handleSchedulePayment = () => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === cardData.id) {
        return {
          ...c,
          hasScheduledPayment: true,
          scheduledPayment: {
            amount: paymentTypeToSchedule === 'Minimum' ? c.minPayment : c.statementBalance,
            type: paymentTypeToSchedule,
            date: c.dueDate,
            accountId: selectedPaymentAccount
          }
        };
      }
      return c;
    }));
    setShowPaymentSuccess(true);
    setTimeout(() => {
      setShowPaymentSuccess(false);
    }, 4000);
  };

  const handleCancelScheduledPayment = () => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === cardData.id) {
        const updated = { ...c };
        delete updated.scheduledPayment;
        updated.hasScheduledPayment = false;
        return updated;
      }
      return c;
    }));
  };

  const handleToggleAutoPay = () => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === cardData.id) {
        return {
          ...c,
          autoPayEnabled: !c.autoPayEnabled,
          autoPayType: autoPaySelection,
          autoPayAccountId: selectedAutopayAccount || mockBankAccounts[0]?.id
        };
      }
      return c;
    }));
  };

  const handleAutoPayTypeChange = (type) => {
    setAutoPaySelection(type);
    if (getCardProperty('autoPayEnabled')) {
      setCards(prevCards => prevCards.map(c => 
        c.id === cardData.id ? { ...c, autoPayType: type } : c
      ));
    }
  };

  const handleAutopayAccountChange = (accountId) => {
    setSelectedAutopayAccount(accountId);
    if (getCardProperty('autoPayEnabled')) {
      setCards(prevCards => prevCards.map(c => 
        c.id === cardData.id ? { ...c, autoPayAccountId: accountId } : c
      ));
    }
  };

  const handleAddToWallet = (walletType) => {
    setSelectedWalletType(walletType);
    setShowWalletModal(true);
  };

  const handleWalletIntegrationComplete = (walletType) => {
    setWalletIntegrationStatus(prev => [...prev, walletType]);
    setShowWalletModal(false);
  };

  const handleWithdrawConfirm = () => {
    setCards(prevCards => prevCards.map(c => {
      if (c.id === cardData.id) {
        const currentBalance = c.rewardsBalance || 0;
        const updatedHistory = c.rewardsWithdrawalHistory ? [...c.rewardsWithdrawalHistory] : [];
        updatedHistory.push({
          id: Date.now(),
          amount: currentBalance,
          date: new Date().toISOString(),
          accountId: selectedWithdrawalAccount,
          status: 'Completed'
        });
        return {
          ...c,
          rewardsBalance: 0.0,
          rewardsWithdrawalHistory: updatedHistory
        };
      }
      return c;
    }));
    setShowWithdrawalModal(false);
    setShowWithdrawalSuccess(true);
    setTimeout(() => {
      setShowWithdrawalSuccess(false);
    }, 3000);
  };

  const cardTransactions = (transactions || []).filter(t => t.cardId === cardData.id);

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto font-sans text-white">
      {/* Breadcrumbs */}
      <nav className="mb-6 font-mono text-[10px] uppercase tracking-widest text-[var(--hapa-muted)]" aria-label="Breadcrumb">
        <ol className="list-none p-0 inline-flex items-center space-x-2">
          <li className="flex items-center">
            <Link to="/" className="hover:text-[var(--hapa-neon-cyan)] transition-colors">DASHBOARD</Link>
            <span className="mx-2 text-neutral-600">/</span>
          </li>
          <li className="flex items-center">
            <span className="text-white font-bold">CARD DETAILS</span>
          </li>
        </ol>
      </nav>

      {/* Report Submitted Message */}
      {reportSubmitted && (
        <div className="hapa-panel mb-8" data-variant="notch" style={{ borderColor: 'var(--hapa-neon-green)' }}>
          <header className="hapa-panel-head">
            <h4 style={{ color: 'var(--hapa-neon-green)' }}>Report Submitted Successfully</h4>
          </header>
          <div className="p-5 space-y-4 font-mono text-xs uppercase tracking-wider">
            <p className="text-sm text-white">
              Your card ending in <span className="text-[var(--hapa-neon-cyan)] font-bold">{getCardProperty('last4')}</span> has been reported as <strong className="text-[var(--hapa-neon-red)]">{reportType === 'lost' ? 'Lost' : 'Stolen'}</strong>.
              {reportSubmitted && reportType === 'stolen' && disputeCount > 0 &&
                ` ${disputeCount} transaction${disputeCount > 1 ? 's are' : ' is'} being disputed.`
              }
              {reportSubmitted && reportType === 'stolen' && disputeCount === 0 &&
                ` No transactions were marked for dispute.`
              }
            </p>
            <p className="text-sm text-white">
              A replacement card is being processed and will arrive by approximately <strong className="text-[var(--hapa-neon-gold)]">{getArrivalDate()}</strong>.
            </p>

            <div className="hapa-panel mt-6 p-5" data-variant="notch" style={{ borderColor: 'var(--hapa-line)' }}>
              <h5 className="font-bold text-[var(--hapa-neon-cyan)] mb-2">Your Temporary Virtual Card</h5>
              <p className="font-mono text-lg tracking-widest text-white mb-2 bg-black/40 px-4 py-2 rounded inline-block border border-[var(--hapa-line)]">{temporaryCardNumber}</p>
              <p className="text-[10px] text-[var(--hapa-muted)] leading-relaxed">
                Please use this temporary card number for purchases before your physical card arrives by mail.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* --- Default View (Before Submission) --- */}
      {!reportSubmitted && (
        <div>
          {/* Row 1: Card Image & Card Details with flexible column widths */}
          <div className="flex flex-wrap mb-6">
            {/* Column 1: Card Image + Quick Access - Fixed width based on card dimensions */}
            <div className="w-full md:w-[340px] md:pr-6 mb-6 md:mb-0">
              <div className="mb-4">
                <Card cardData={cardData} />
              </div>
              
              {/* Quick Access Panel */}
              {getCardProperty('accountType') === 'Credit' && (
                <div className="hapa-panel mb-4" data-variant="notch">
                  <header className="hapa-panel-head">
                    <h4>Quick Access</h4>
                  </header>
                  <div className="p-4 space-y-3 font-mono text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px]">Card Holder</span>
                      <span className="font-bold text-white uppercase">{getCardProperty('cardHolder')}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px]">Card Number</span>
                      <span className="font-bold text-white">**** {getCardProperty('last4')}</span>
                    </div>
                    <button
                      onClick={handleScrollToPayments}
                      className="hapa-btn w-full text-xs font-bold uppercase tracking-wider mt-2"
                      data-intent="primary"
                      style={{ minHeight: '30px' }}
                    >
                      Payment Details
                    </button>
                  </div>
                </div>
              )}
              
              {/* Travel Notifications */}
              <div className="mb-4">
                <TravelNotificationsWidget
                  travelNotifications={travelNotifications}
                  formatDateRange={formatDateRange}
                />
              </div>
            </div>
            
            {/* Column 2: Flexible content that wraps around the card */}
            <div className="flex-1 min-w-0">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="lg:col-span-2">
                  <CardDetailsWidget
                    cardData={cardData}
                    showSensitive={revealStatus} 
                    copiedField={copiedField}
                    toggleSensitive={toggleSensitive}
                    handleCopyToClipboard={handleCopyToClipboard}
                    formatCardNumber={formatCardNumber}
                    onReportLost={() => {
                      setReportType('lost');
                      setShowReportForm(true);
                    }}
                    onReportStolen={() => {
                      setReportType('stolen');
                      setShowReportForm(true);
                    }}
                    onAddToWallet={handleAddToWallet}
                  />
                </div>
                
                <div className="lg:col-span-1">
                  <PaymentSummaryWidget
                    cardData={cardData}
                    formatCurrency={formatCurrency}
                    formatDate={formatDate}
                  />
                </div>
                
                {getCardProperty('rewardsRate', 0) > 0 && (
                  <div className="lg:col-span-1">
                    <RewardsSummaryWidget
                      cardData={cardData}
                      formatCurrency={formatCurrency}
                      formatDate={formatDate}
                      setShowWithdrawModal={setShowWithdrawalModal}
                      showWithdrawalSuccess={showWithdrawalSuccess}
                      totalRewardsEarned={totalRewardsEarned}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Row 2: Full-width Transaction Dashboard */}
          <div className="mb-6">
            <TransactionDashboardWidget 
              cards={cards} 
              filterCardId={cardIdKey}
            />
          </div>

          {/* Separator */}
          <hr className="my-6 border-[var(--hapa-line)]" />

          {/* Transaction List */}
          <CardTransactionListWidget
            transactions={cardTransactions}
            rewardsRate={getCardProperty('rewardsRate', 0)}
          />

          {/* Credit Card Payment Section */}
          {getCardProperty('accountType') === 'Credit' && (
            <div ref={paymentSectionRef} className="hapa-panel mt-8" data-variant="notch">
              <header className="hapa-panel-head">
                <h4>Credit Card Payments</h4>
              </header>
              
              <div className="p-5 space-y-6">
                {/* Payment Summary Recap */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-black/30 rounded-lg border border-[var(--hapa-line)] font-mono text-xs">
                  <div className="flex justify-between md:flex-col items-center md:items-start gap-1 p-2 bg-black/20 rounded">
                    <span className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px]">Minimum Payment</span>
                    <span className="text-sm font-bold text-[var(--hapa-neon-red)]">{formatCurrency(getCardProperty('minPayment', 0))}</span>
                  </div>
                  <div className="flex justify-between md:flex-col items-center md:items-start gap-1 p-2 bg-black/20 rounded">
                    <span className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px]">Statement Balance</span>
                    <span className="text-sm font-bold text-[var(--hapa-neon-blue)]">{formatCurrency(getCardProperty('statementBalance', 0))}</span>
                  </div>
                  <div className="flex justify-between md:flex-col items-center md:items-start gap-1 p-2 bg-black/20 rounded">
                    <span className="text-[var(--hapa-muted)] uppercase tracking-wider text-[10px]">Payment Due</span>
                    <span className="text-sm font-bold text-[var(--hapa-neon-gold)]">{formatDate(getCardProperty('dueDate')).toUpperCase()}</span>
                  </div>
                </div>

                {/* Scheduled Payment Info */}
                {getCardProperty('scheduledPayment') ? (
                  <div className="p-4 bg-black/30 border border-[var(--hapa-line)] rounded-lg text-xs font-mono text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-1">
                      <p className="uppercase"><span className="text-[var(--hapa-muted)]">Payment Scheduled:</span> <span className="font-bold text-[var(--hapa-neon-cyan)]">{formatCurrency(getCardProperty('scheduledPayment.amount', 0))}</span> ({getCardProperty('scheduledPayment.type')})</p>
                      <p className="uppercase"><span className="text-[var(--hapa-muted)]">Date:</span> {formatDate(getCardProperty('scheduledPayment.date')).toUpperCase()}</p>
                      <p className="uppercase"><span className="text-[var(--hapa-muted)]">Account:</span> ...{mockBankAccounts.find(acc => acc.id === getCardProperty('scheduledPayment.accountId'))?.accountNumber.slice(-4) || 'N/A'}</p>
                    </div>
                    <button onClick={handleCancelScheduledPayment} className="hapa-btn text-[10px] font-bold uppercase tracking-wider" data-intent="danger" style={{ minHeight: '28px' }}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  showPaymentSuccess && (
                    <div className="hapa-badge w-full py-2 flex items-center justify-start" data-intent="success">
                      <CheckCircleIcon className="h-4 w-4 mr-2" />
                      <span>Payment successfully scheduled!</span>
                    </div>
                  )
                )}

                {/* Make Payment / Schedule Payment Section */}
                {!getCardProperty('scheduledPayment') && !showPaymentSuccess && (
                  <div className="hapa-panel p-4" data-variant="notch">
                    <header className="hapa-panel-head">
                      <h5 className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-neon-cyan)]">Schedule a Payment</h5>
                    </header>
                    
                    <div className="p-4 space-y-4">
                      <p className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">Select amount to pay by {formatDate(getCardProperty('dueDate')).toUpperCase()}:</p>
                      <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-6 font-mono text-xs text-white">
                        <label className="inline-flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            name="paymentType"
                            value="Minimum"
                            checked={paymentTypeToSchedule === 'Minimum'}
                            onChange={(e) => setPaymentTypeToSchedule(e.target.value)}
                            className="hapa-radio"
                          />
                          <span className="uppercase">
                            Minimum: <span className="font-bold text-[var(--hapa-neon-red)]">{formatCurrency(getCardProperty('minPayment', 0))}</span>
                          </span>
                        </label>
                        <label className="inline-flex items-center space-x-2 cursor-pointer">
                          <input
                            type="radio"
                            name="paymentType"
                            value="Statement Balance"
                            checked={paymentTypeToSchedule === 'Statement Balance'}
                            onChange={(e) => setPaymentTypeToSchedule(e.target.value)}
                            className="hapa-radio"
                          />
                          <span className="uppercase">
                            Statement Balance: <span className="font-bold text-[var(--hapa-neon-blue)]">{formatCurrency(getCardProperty('statementBalance', 0))}</span>
                          </span>
                        </label>
                      </div>

                      <div className="max-w-xs font-mono text-xs">
                        <label htmlFor="bankAccount" className="block text-[var(--hapa-muted)] uppercase tracking-wider mb-2">Pay From:</label>
                        <select
                          id="bankAccount"
                          name="bankAccount"
                          value={selectedPaymentAccount}
                          onChange={(e) => setSelectedPaymentAccount(e.target.value)}
                          className="hapa-input w-full"
                          style={{ height: '36px' }}
                        >
                          <option value="">SELECT BANK ACCOUNT</option>
                          {mockBankAccounts.map((account) => (
                            <option key={account.id} value={account.id}>
                              {account.name.toUpperCase()} (...{account.accountNumber.slice(-4)})
                            </option>
                          ))}
                        </select>
                      </div>

                      <button
                        onClick={handleSchedulePayment}
                        disabled={!selectedPaymentAccount || !paymentTypeToSchedule}
                        className="hapa-btn text-xs font-bold uppercase tracking-wider flex items-center justify-center"
                        data-intent="primary"
                        style={{ minHeight: '36px' }}
                      >
                        <CalendarDaysIcon className="h-4 w-4 mr-2" />
                        Schedule Payment
                      </button>
                    </div>
                  </div>
                )}

                {/* Autopay Setup Section */}
                <div className="mt-6 pt-6 border-t border-[var(--hapa-line)]">
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] font-bold">Automatic Payments</h4>
                    <div className="flex items-center space-x-3 font-mono">
                      <span className="hapa-badge" data-intent={getCardProperty('autoPayEnabled', false) ? 'success' : 'danger'}>
                        AUTOPAY: {getCardProperty('autoPayEnabled', false) ? 'ON' : 'OFF'}
                      </span>
                      <Switch
                        checked={getCardProperty('autoPayEnabled', false)}
                        onChange={handleToggleAutoPay}
                        className={`${getCardProperty('autoPayEnabled', false) ? 'bg-[var(--hapa-neon-cyan)]' : 'bg-neutral-800'}
                          relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none cursor-pointer`}
                      >
                        <span className="sr-only">Toggle Automatic Payments</span>
                        <span
                          className={`${getCardProperty('autoPayEnabled', false) ? 'translate-x-5' : 'translate-x-1'}
                            inline-block h-3 w-3 transform rounded-full bg-white transition-transform`}
                        />
                      </Switch>
                    </div>
                  </div>

                  <div className="p-4 bg-black/20 border border-[var(--hapa-line)] rounded-lg space-y-4">
                    <p className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)]">Automatically pay:</p>
                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-6 font-mono text-xs text-white">
                      <label className="inline-flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="autoPaySelection"
                          value="Minimum"
                          checked={autoPaySelection === 'Minimum'}
                          onChange={(e) => handleAutoPayTypeChange(e.target.value)}
                          className="hapa-radio"
                        />
                        <span className="uppercase">
                          Minimum Payment (<span className="font-bold text-[var(--hapa-neon-red)]">{formatCurrency(getCardProperty('minPayment', 0))}</span>)
                        </span>
                      </label>
                      <label className="inline-flex items-center space-x-2 cursor-pointer">
                        <input
                          type="radio"
                          name="autoPaySelection"
                          value="Statement Balance"
                          checked={autoPaySelection === 'Statement Balance'}
                          onChange={(e) => handleAutoPayTypeChange(e.target.value)}
                          className="hapa-radio"
                        />
                        <span className="uppercase">
                          Statement Balance (<span className="font-bold text-[var(--hapa-neon-blue)]">{formatCurrency(getCardProperty('statementBalance', 0))}</span>)
                        </span>
                      </label>
                    </div>

                    <div className="max-w-xs font-mono text-xs mt-4">
                      <label htmlFor="autopayBankAccount" className="block text-[var(--hapa-muted)] uppercase tracking-wider mb-2">From Account:</label>
                      <select
                        id="autopayBankAccount"
                        name="autopayBankAccount"
                        value={selectedAutopayAccount}
                        onChange={(e) => handleAutopayAccountChange(e.target.value)}
                        className="hapa-input w-full"
                        style={{ height: '36px' }}
                      >
                        <option value="">SELECT BANK ACCOUNT</option>
                        {mockBankAccounts.map((account) => (
                          <option key={account.id} value={account.id}>
                            {account.name.toUpperCase()} (...{account.accountNumber.slice(-4)})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals Section */}
      {showReportForm && (
        <ReportForm
          onSubmit={handleSubmitReport}
          onClose={() => setShowReportForm(false)}
          reportType={reportType}
          setReportType={setReportType}
          keepNumber={keepNumber}
          setKeepNumber={setKeepNumber}
          disputedTransactions={disputedTransactions}
          handleDisputeChange={handleDisputeChange}
          cardId={cardIdKey}
        />
      )}

      <WalletIntegrationModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        walletType={selectedWalletType}
        cardData={cardData}
        onAddComplete={handleWalletIntegrationComplete}
      />

      {showTravelModal && (
        <TravelNotificationModal
          onClose={() => setShowTravelModal(false)}
          onSave={handleSaveTravelNotification}
        />
      )}

      <ConfirmationModal
        isOpen={showWithdrawalModal}
        onClose={() => setShowWithdrawalModal(false)}
        onConfirm={handleWithdrawConfirm}
        title="Withdraw Rewards Balance"
        confirmText="CONFIRM"
        confirmButtonClass="hapa-btn"
        iconType="success"
      >
        <div className="font-mono text-xs space-y-4 uppercase tracking-wider text-white">
          <p>
            Confirm withdrawal of rewards balance:{" "}
            <strong className="text-[var(--hapa-neon-green)]">{formatCurrency(getCardProperty('rewardsBalance', 0))}</strong>
          </p>

          <div>
            <label htmlFor="bankAccountSelect" className="block text-[var(--hapa-muted)] uppercase tracking-wider mb-2">Withdraw To:</label>
            <select
              id="bankAccountSelect"
              name="bankAccountSelect"
              value={selectedWithdrawalAccount}
              onChange={(e) => setSelectedWithdrawalAccount(e.target.value)}
              className="hapa-input w-full"
              style={{ height: '36px' }}
            >
              {mockBankAccounts.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name.toUpperCase()} (...{account.accountNumber.slice(-4)})
                </option>
              ))}
            </select>
          </div>
        </div>
      </ConfirmationModal>
    </div>
  );
}

export default CardDetailPage;