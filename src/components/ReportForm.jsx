import React, { useState, useMemo } from 'react';

import {
  ExclamationTriangleIcon,
  FlagIcon,
  XMarkIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
  CalendarDaysIcon,
  MapPinIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

function ReportForm({
  onSubmit,
  onClose,
  reportType,
  setReportType,
  keepNumber,
  setKeepNumber,
  disputedTransactions,
  handleDisputeChange,
  cardId,
  transactions
}) {
  const [step, setStep] = useState(1);
  const [lastTransactionDate, setLastTransactionDate] = useState('');
  const [lastTransactionLocation, setLastTransactionLocation] = useState('');
  const [additionalDetails, setAdditionalDetails] = useState('');
  const [contactPreference, setContactPreference] = useState('email');
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    sameAsBilling: true
  });
  const [loading, setLoading] = useState(false);

  const cardTransactions = useMemo(() => {
    return (transactions || []).filter(t => t.cardId === cardId);
  }, [cardId, transactions]);

  const today = useMemo(() => {
    return format(new Date(), 'yyyy-MM-dd');
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      onSubmit({
        ...e,
        reportDetails: {
          reportType,
          keepNumber: reportType === 'lost' ? keepNumber : false,
          lastTransactionDate,
          lastTransactionLocation,
          additionalDetails,
          contactPreference,
          shippingAddress: shippingAddress.sameAsBilling ? 'Use billing address on file' : shippingAddress,
          disputedTransactions: reportType === 'stolen' ? disputedTransactions : {}
        }
      });
      setLoading(false);
    }, 1500);
  };

  const nextStep = () => {
    setStep(prev => Math.min(prev + 1, 3));
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  // Step 1: Initial report type selection and basic details
  const renderStep1 = () => (
    <div className="space-y-4 font-mono text-xs uppercase tracking-wider text-white">
      {/* Report Type Selection */}
      <div>
        <label className="block text-[var(--hapa-muted)] mb-2 font-bold">What happened to your card?</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setReportType('lost')}
            className={`flex items-start p-4 rounded-lg border text-left transition-colors ${
              reportType === 'lost' 
                ? 'border-[var(--hapa-neon-gold)] bg-black/40' 
                : 'border-[var(--hapa-line)] hover:bg-neutral-800/40 bg-black/20'
            }`}
          >
            <ExclamationTriangleIcon className="h-5 w-5 text-[var(--hapa-neon-gold)] mr-3 flex-shrink-0" />
            <div>
              <div className="font-bold text-white">Lost Card</div>
              <p className="text-[10px] text-[var(--hapa-muted)] mt-1 normal-case leading-relaxed">
                I can't find my card but don't believe it was stolen.
              </p>
            </div>
          </button>
          
          <button
            type="button"
            onClick={() => setReportType('stolen')}
            className={`flex items-start p-4 rounded-lg border text-left transition-colors ${
              reportType === 'stolen' 
                ? 'border-[var(--hapa-neon-red)] bg-black/40' 
                : 'border-[var(--hapa-line)] hover:bg-neutral-800/40 bg-black/20'
            }`}
          >
            <FlagIcon className="h-5 w-5 text-[var(--hapa-neon-red)] mr-3 flex-shrink-0" />
            <div>
              <div className="font-bold text-white">Stolen Card</div>
              <p className="text-[10px] text-[var(--hapa-muted)] mt-1 normal-case leading-relaxed">
                I believe my card was stolen or used fraudulently.
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Last transaction details */}
      <div className="space-y-2">
        <label className="block text-[var(--hapa-muted)]">When did you last use your card?</label>
        <div className="flex items-center relative">
          <CalendarDaysIcon className="h-4 w-4 text-[var(--hapa-muted)] absolute left-3" />
          <input
            type="date"
            max={today}
            value={lastTransactionDate}
            onChange={(e) => setLastTransactionDate(e.target.value)}
            className="hapa-input w-full pl-9"
            style={{ height: '36px' }}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-[var(--hapa-muted)]">Where did you last use your card?</label>
        <div className="flex items-center relative">
          <MapPinIcon className="h-4 w-4 text-[var(--hapa-muted)] absolute left-3" />
          <input
            type="text"
            placeholder="MERCHANT OR LOCATION"
            value={lastTransactionLocation}
            onChange={(e) => setLastTransactionLocation(e.target.value)}
            className="hapa-input w-full pl-9"
            style={{ height: '36px' }}
          />
        </div>
      </div>

      {/* Conditional Fields: Lost Card */}
      {reportType === 'lost' && (
        <div className="p-4 bg-black/30 rounded-lg border border-[var(--hapa-line)]">
          <div className="flex items-start">
            <InformationCircleIcon className="h-4 w-4 text-[var(--hapa-neon-cyan)] mr-3 flex-shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-white">Replacement Option</h4>
              <div className="flex items-center">
                <input 
                  type="checkbox" 
                  id="keepNumber"
                  checked={keepNumber}
                  onChange={(e) => setKeepNumber(e.target.checked)}
                  className="hapa-checkbox"
                />
                <label htmlFor="keepNumber" className="ml-2 text-xs text-white cursor-pointer font-bold">
                  Keep same card number
                </label>
              </div>
              <p className="text-[10px] text-[var(--hapa-muted)] leading-relaxed normal-case">
                Note: Keeping the same number may take longer to process and is subject to security checks.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  // Step 2: Details specific to report type
  const renderStep2 = () => (
    <div className="space-y-4 font-mono text-xs uppercase tracking-wider text-white">
      {/* Report type specific content */}
      {reportType === 'stolen' ? (
        <div>
          <div className="flex items-center mb-3">
            <ShieldCheckIcon className="h-4 w-4 text-[var(--hapa-neon-cyan)] mr-2" />
            <h3 className="text-xs font-bold text-white">Suspicious Transactions</h3>
          </div>
          <p className="text-[10px] text-[var(--hapa-muted)] normal-case mb-3 leading-relaxed">
            Select any transactions that you do not recognize or suspect are fraudulent.
          </p>
          <div className="max-h-52 overflow-y-auto border border-[var(--hapa-line)] rounded-lg p-1 bg-black/40">
            {(cardTransactions && cardTransactions.length > 0) ? (
              <table className="hapa-table w-full text-[10px]">
                <thead>
                  <tr className="border-b border-[var(--hapa-line)] text-[9px] text-[var(--hapa-muted)] uppercase">
                    <th className="px-2 py-1.5 text-left w-10">DISPUTE</th>
                    <th className="px-2 py-1.5 text-left">DATE</th>
                    <th className="px-2 py-1.5 text-left">MERCHANT</th>
                    <th className="px-2 py-1.5 text-right">AMOUNT</th>
                  </tr>
                </thead>
                <tbody>
                  {cardTransactions.map((tx) => (
                    <tr 
                      key={tx.id} 
                      className={`border-b border-[var(--hapa-line)]/50 hover:bg-black/30 cursor-pointer ${
                        disputedTransactions[tx.id] ? 'bg-[rgba(255,77,109,0.1)]' : ''
                      }`}
                      onClick={() => handleDisputeChange(tx.id)}
                    >
                      <td className="px-2 py-1.5">
                        <input 
                          type="checkbox" 
                          checked={!!disputedTransactions[tx.id]}
                          onChange={() => handleDisputeChange(tx.id)}
                          className="hapa-checkbox"
                          onClick={(e) => e.stopPropagation()}
                        />
                      </td>
                      <td className="px-2 py-1.5 font-mono text-[var(--hapa-muted)]">{tx.date.toUpperCase()}</td>
                      <td className="px-2 py-1.5">
                        <div className="font-bold text-white truncate max-w-[120px]">{tx.merchantName.toUpperCase()}</div>
                      </td>
                      <td className="px-2 py-1.5 text-right font-bold font-mono">
                        <span className={tx.amount < 0 ? 'text-[var(--hapa-neon-red)]' : 'text-[var(--hapa-neon-green)]'}>
                          {tx.amount < 0 ? '-' : ''}${Math.abs(tx.amount).toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="py-6 text-center text-[var(--hapa-muted)]">
                No transactions recorded.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="border border-[var(--hapa-neon-gold)]/40 bg-[rgba(246,201,109,0.05)] rounded-lg p-4">
            <div className="flex">
              <ExclamationTriangleIcon className="h-4 w-4 text-[var(--hapa-neon-gold)] mr-3 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-white mb-1">Process Outline</h4>
                <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
                  Continue checking for your card while we process this request. If you locate the card, you can cancel this report.
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-[var(--hapa-muted)]">Loss Details (optional)</label>
            <textarea
              value={additionalDetails}
              onChange={(e) => setAdditionalDetails(e.target.value)}
              placeholder="WHEN AND WHERE DO YOU THINK YOU LOST THE CARD?"
              rows={3}
              className="hapa-input w-full p-3 font-mono text-xs uppercase"
            ></textarea>
          </div>
        </div>
      )}

      {/* Contact preference */}
      <div className="space-y-2 pt-2 border-t border-[var(--hapa-line)]">
        <label className="block text-[var(--hapa-muted)]">Preferred Contact Protocol</label>
        <div className="grid grid-cols-3 gap-2">
          {['email', 'phone', 'text'].map((pref) => (
            <label 
              key={pref} 
              className={`flex items-center justify-center p-2.5 border rounded-lg cursor-pointer transition-colors ${
                contactPreference === pref 
                  ? 'border-[var(--hapa-neon-cyan)] bg-black/40 text-white font-bold' 
                  : 'border-[var(--hapa-line)] hover:bg-neutral-800/40 text-[var(--hapa-muted)]'
              }`}
            >
              <input
                type="radio"
                name="contactPreference"
                value={pref}
                checked={contactPreference === pref}
                onChange={() => setContactPreference(pref)}
                className="hapa-radio mr-2"
              />
              <span className="text-[10px] font-bold uppercase">{pref}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  // Step 3: Shipping and confirmation
  const renderStep3 = () => (
    <div className="space-y-4 font-mono text-xs uppercase tracking-wider text-white">
      <div className="border border-[var(--hapa-neon-green)]/40 bg-[rgba(57,255,20,0.05)] rounded-lg p-4">
        <div className="flex">
          <CheckCircleIcon className="h-4 w-4 text-[var(--hapa-neon-green)] mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-white mb-1">Final Approval</h4>
            <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
              Confirm shipping destination for your replacement physical card.
            </p>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center">
          <input 
            type="checkbox" 
            id="sameAsBilling"
            checked={shippingAddress.sameAsBilling}
            onChange={(e) => setShippingAddress({...shippingAddress, sameAsBilling: e.target.checked})}
            className="hapa-checkbox"
          />
          <label htmlFor="sameAsBilling" className="ml-2 text-xs font-bold text-white cursor-pointer">
            Deliver to billing address on file
          </label>
        </div>
        
        {!shippingAddress.sameAsBilling && (
          <div className="p-4 border border-[var(--hapa-line)] rounded-lg space-y-3 bg-black/25">
            <div>
              <label className="block text-[var(--hapa-muted)] mb-1 text-[10px]">Street Address</label>
              <input
                type="text"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({...shippingAddress, street: e.target.value})}
                className="hapa-input w-full uppercase"
                style={{ height: '34px' }}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[var(--hapa-muted)] mb-1 text-[10px]">City</label>
                <input
                  type="text"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress({...shippingAddress, city: e.target.value})}
                  className="hapa-input w-full uppercase"
                  style={{ height: '34px' }}
                />
              </div>
              
              <div>
                <label className="block text-[var(--hapa-muted)] mb-1 text-[10px]">State</label>
                <input
                  type="text"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({...shippingAddress, state: e.target.value})}
                  className="hapa-input w-full uppercase"
                  style={{ height: '34px' }}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-[var(--hapa-muted)] mb-1 text-[10px]">Zip Code</label>
              <input
                type="text"
                value={shippingAddress.zipCode}
                onChange={(e) => setShippingAddress({...shippingAddress, zipCode: e.target.value})}
                className="hapa-input w-full font-mono"
                style={{ height: '34px' }}
              />
            </div>
          </div>
        )}
      </div>
      
      <div className="bg-black/40 border border-[var(--hapa-line)] rounded-lg p-4 space-y-2">
        <h4 className="text-xs font-bold text-[var(--hapa-neon-cyan)] mb-2">Report Summary</h4>
        <dl className="space-y-2 text-[10px]">
          <div className="flex justify-between border-b border-[var(--hapa-line)]/30 pb-1.5">
            <dt className="text-[var(--hapa-muted)]">Report Type:</dt>
            <dd className="text-white font-bold">{reportType}</dd>
          </div>
          {reportType === 'stolen' && (
            <div className="flex justify-between border-b border-[var(--hapa-line)]/30 pb-1.5">
              <dt className="text-[var(--hapa-muted)]">Disputed Items:</dt>
              <dd className="text-white font-bold">{Object.values(disputedTransactions).filter(Boolean).length}</dd>
            </div>
          )}
          {reportType === 'lost' && (
            <div className="flex justify-between border-b border-[var(--hapa-line)]/30 pb-1.5">
              <dt className="text-[var(--hapa-muted)]">Keep Same Number:</dt>
              <dd className="text-white font-bold">{keepNumber ? 'YES' : 'NO'}</dd>
            </div>
          )}
          <div className="flex justify-between border-b border-[var(--hapa-line)]/30 pb-1.5">
            <dt className="text-[var(--hapa-muted)]">Contact Preference:</dt>
            <dd className="text-white font-bold">{contactPreference}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--hapa-muted)]">Shipping:</dt>
            <dd className="text-white font-bold">{shippingAddress.sameAsBilling ? 'BILLING ADDRESS' : 'CUSTOM ADDRESS'}</dd>
          </div>
        </dl>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch(step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return renderStep1();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="hapa-panel max-w-lg w-full" data-variant="notch">
        {/* Header */}
        <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
          <h3 className="text-xs font-bold text-white flex items-center tracking-widest font-mono uppercase">
            {reportType === 'lost' ? (
              <ExclamationTriangleIcon className="h-4 w-4 text-[var(--hapa-neon-gold)] mr-2" />
            ) : (
              <FlagIcon className="h-4 w-4 text-[var(--hapa-neon-red)] mr-2" />
            )}
            REPORT CARD {reportType === 'lost' ? 'LOST' : 'STOLEN'}
          </h3>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-white transition-colors"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </header>

        <div className="p-5">
          {/* Progress steps */}
          <div className="mb-6 font-mono text-[9px] uppercase tracking-wider">
            <div className="flex justify-between items-center relative z-10">
              {[1, 2, 3].map((stepNumber) => (
                <div key={stepNumber} className="flex flex-col items-center">
                  <div className={`flex items-center justify-center w-7 h-7 rounded-full border transition-all ${
                    step === stepNumber 
                      ? 'border-[var(--hapa-neon-cyan)] bg-black text-[var(--hapa-neon-cyan)] font-bold shadow-[0_0_10px_rgba(0,243,255,0.3)]' 
                      : step > stepNumber 
                      ? 'border-[var(--hapa-neon-green)] bg-[var(--hapa-neon-green)] text-black font-bold' 
                      : 'border-[var(--hapa-line)] bg-neutral-900 text-[var(--hapa-muted)]'
                  }`}>
                    {step > stepNumber ? (
                      <CheckCircleIcon className="h-4 w-4 text-black" />
                    ) : (
                      stepNumber
                    )}
                  </div>
                  <div className="text-[8px] mt-1 text-center font-bold text-[var(--hapa-muted)] max-w-[64px] truncate">
                    {stepNumber === 1 && 'DETAILS'}
                    {stepNumber === 2 && (reportType === 'stolen' ? 'DISPUTES' : 'INFO')}
                    {stepNumber === 3 && 'SHIPPING'}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="relative mt-2">
              <div className="absolute left-0 right-0 h-[2px] top-1/2 -translate-y-1/2 bg-neutral-800">
                <div 
                  className="h-full bg-[var(--hapa-neon-cyan)] transition-all duration-300 ease-in-out" 
                  style={{ width: `${(step - 1) * 50}%` }}
                ></div>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step content */}
            {renderStepContent()}
            
            {/* Navigation buttons */}
            <div className="flex justify-between pt-3 border-t border-[var(--hapa-line)]">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="hapa-btn text-xs font-bold uppercase tracking-wider px-4 flex items-center justify-center"
                  data-intent="ghost"
                  style={{ minHeight: '34px' }}
                >
                  <ArrowLeftIcon className="h-4 w-4 mr-1.5" />
                  Back
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="hapa-btn text-xs font-bold uppercase tracking-wider px-4 flex items-center justify-center"
                  data-intent="ghost"
                  style={{ minHeight: '34px' }}
                >
                  Cancel
                </button>
              )}
              
              {step < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="hapa-btn text-xs font-bold uppercase tracking-wider px-4 flex items-center justify-center"
                  data-intent="primary"
                  style={{ minHeight: '34px' }}
                >
                  Continue
                  <ArrowRightIcon className="h-4 w-4 ml-1.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="hapa-btn text-xs font-bold uppercase tracking-wider px-4 flex items-center justify-center"
                  data-intent={reportType === 'stolen' ? 'danger' : 'warning'}
                  style={{ minHeight: '34px' }}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      PROCESSING...
                    </>
                  ) : (
                    <>
                      Submit Report
                      <CheckCircleIcon className="h-4 w-4 ml-1.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReportForm;
