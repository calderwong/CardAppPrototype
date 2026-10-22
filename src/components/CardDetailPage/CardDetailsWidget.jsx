import React, { useState } from 'react';
import {
  CreditCardIcon,
  LockClosedIcon,
  CalendarDaysIcon,
  EyeIcon,
  EyeSlashIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ShieldCheckIcon,
  XMarkIcon,
  KeyIcon,
  DevicePhoneMobileIcon,
} from '@heroicons/react/24/outline';
const CardDetailsWidget = ({ 
  cardData, 
  showSensitive, 
  copiedField, 
  toggleSensitive, 
  handleCopyToClipboard, 
  formatCardNumber,
  onAddToWallet
}) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState(false);

  const {
    cardHolder,
    fullCardNumber,
    last4,
    status,
    cvv,
    expiry
  } = cardData || {};

  const handleRevealRequest = (field) => {
    if (showSensitive[field] === 'revealed') {
      toggleSensitive(field, 'hidden');
      return;
    }
    
    if (showSensitive[field] === 'hidden') {
      toggleSensitive(field, 'prompting');
    }
  };

  const handleVerifyCode = (field) => {
    if (verificationCode.length === 6 && /^\d+$/.test(verificationCode)) {
      setVerificationError(false);
      setVerificationCode('');
      toggleSensitive(field, 'verifying'); 
      setTimeout(() => {
        toggleSensitive(field, 'revealed');
      }, 1500);
    } else {
      setVerificationError(true);
    }
  };

  const renderVerificationModal = (field) => {
    return (
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg p-4">
        <div className="hapa-panel max-w-xs w-full" data-variant="notch" style={{ border: '1px solid var(--hapa-neon-cyan)', boxShadow: '0 0 20px rgba(0, 243, 255, 0.2)' }}>
          <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
            <h4 className="font-mono text-xs uppercase tracking-widest font-bold text-[var(--hapa-neon-cyan)]">Verify Identity</h4>
            <button 
              onClick={() => toggleSensitive(field, 'hidden')}
              className="text-neutral-500 hover:text-white transition-colors"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </header>
          
          <div className="p-4 text-center">
            <KeyIcon className="h-10 w-10 text-[var(--hapa-neon-cyan)] mx-auto mb-2 animate-pulse" />
            <p className="text-xs text-[var(--hapa-muted)] mb-3">
              Verification required to access sensitive records.
            </p>
            
            <div className="mb-4">
              <input
                type="text"
                placeholder="6-DIGIT CODE"
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value)}
                maxLength={6}
                className={`hapa-input w-full text-center font-mono text-base tracking-widest ${verificationError ? 'border-red-500' : ''}`}
                style={{ height: '36px' }}
              />
              {verificationError && (
                <p className="text-[var(--hapa-neon-red)] font-mono text-[9px] mt-1 uppercase tracking-wider">Invalid code</p>
              )}
            </div>
            
            <button
              onClick={() => handleVerifyCode(field)}
              className="hapa-btn w-full text-xs font-bold uppercase tracking-wider"
              data-intent="primary"
              style={{ minHeight: '32px' }}
            >
              Confirm
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderVerifyingState = (field) => {
    return (
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-10 rounded-lg">
        <div className="hapa-panel p-4" data-variant="notch">
          <div className="flex space-x-2 items-center text-[var(--hapa-neon-cyan)]">
            <ShieldCheckIcon className="h-5 w-5 animate-pulse" />
            <span className="font-mono text-xs uppercase tracking-wider">Decrypting...</span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="hapa-panel relative" data-variant="notch">
      <header className="hapa-panel-head">
        <h4>Card Details</h4>
      </header>
      
      <div className="p-5">
        {/* Basic Info */}
        <div className="mb-6 pb-3 border-b border-[var(--hapa-line)] space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--hapa-muted)] uppercase text-xs font-mono tracking-wider">Cardholder</span>
            <span className="font-bold text-white uppercase">{cardHolder || ''}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--hapa-muted)] uppercase text-xs font-mono tracking-wider">Card Ending In</span>
            <span className="font-mono font-bold text-white">**** {last4 || '----'}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="text-[var(--hapa-muted)] uppercase text-xs font-mono tracking-wider">Status</span>
            <span className="hapa-badge" data-intent={status === 'Active' ? 'success' : 'danger'}>
              {status}
            </span>
          </div>
        </div>

        {/* Sensitive Info */}
        <div className="space-y-4 relative mb-6 font-mono text-xs border-b border-[var(--hapa-line)] pb-4">
          {/* Card Number */}
          <div className="flex justify-between items-center relative">
            <div className="flex items-center text-[var(--hapa-muted)]">
              <CreditCardIcon className="h-4 w-4 mr-2" />
              <span className="uppercase tracking-wider">Number</span>
            </div>
            <div className="flex items-center space-x-3 text-white">
              <span className={`${showSensitive.number === 'revealed' ? 'font-mono' : 'blur-[3.5px] select-none'}`}>
                {showSensitive.number === 'revealed' ? formatCardNumber(fullCardNumber) : '•••• •••• •••• ' + (last4 || '••••')}
              </span>
              <button 
                onClick={() => handleRevealRequest('number')} 
                className="text-neutral-400 hover:text-white transition-colors"
              >
                {showSensitive.number === 'revealed' ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
              {showSensitive.number === 'revealed' && (
                <button 
                  onClick={() => handleCopyToClipboard(fullCardNumber, 'number')} 
                  className="text-neutral-400 hover:text-white transition-colors" 
                  title="Copy Card Number"
                >
                  {copiedField === 'number' ? (
                    <CheckIcon className="h-4 w-4 text-[var(--hapa-neon-green)]" />
                  ) : (
                    <ClipboardDocumentIcon className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
            {showSensitive.number === 'prompting' && renderVerificationModal('number')}
            {showSensitive.number === 'verifying' && renderVerifyingState('number')}
          </div>
          
          {/* CVV */}
          <div className="flex justify-between items-center relative">
            <div className="flex items-center text-[var(--hapa-muted)]">
              <LockClosedIcon className="h-4 w-4 mr-2" />
              <span className="uppercase tracking-wider">CVV</span>
            </div>
            <div className="flex items-center space-x-3 text-white">
              <span className={`${showSensitive.cvv === 'revealed' ? '' : 'blur-[3.5px] select-none'}`}>
                {showSensitive.cvv === 'revealed' ? cvv : '•••'}
              </span>
              <button 
                onClick={() => handleRevealRequest('cvv')} 
                className="text-neutral-400 hover:text-white transition-colors"
              >
                {showSensitive.cvv === 'revealed' ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
              {showSensitive.cvv === 'revealed' && (
                <button 
                  onClick={() => handleCopyToClipboard(cvv, 'cvv')} 
                  className="text-neutral-400 hover:text-white transition-colors" 
                  title="Copy CVV"
                >
                  {copiedField === 'cvv' ? (
                    <CheckIcon className="h-4 w-4 text-[var(--hapa-neon-green)]" />
                  ) : (
                    <ClipboardDocumentIcon className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
            {showSensitive.cvv === 'prompting' && renderVerificationModal('cvv')}
            {showSensitive.cvv === 'verifying' && renderVerifyingState('cvv')}
          </div>
          
          {/* Expiry Date */}
          <div className="flex justify-between items-center relative">
            <div className="flex items-center text-[var(--hapa-muted)]">
              <CalendarDaysIcon className="h-4 w-4 mr-2" />
              <span className="uppercase tracking-wider">Expires</span>
            </div>
            <div className="flex items-center space-x-3 text-white">
              <span className={`${showSensitive.expiry === 'revealed' ? '' : 'blur-[3.5px] select-none'}`}>
                {showSensitive.expiry === 'revealed' ? expiry : '••/••'}
              </span>
              <button 
                onClick={() => handleRevealRequest('expiry')} 
                className="text-neutral-400 hover:text-white transition-colors"
              >
                {showSensitive.expiry === 'revealed' ? (
                  <EyeSlashIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
              </button>
              {showSensitive.expiry === 'revealed' && (
                <button 
                  onClick={() => handleCopyToClipboard(expiry, 'expiry')} 
                  className="text-neutral-400 hover:text-white transition-colors" 
                  title="Copy Expiry Date"
                >
                  {copiedField === 'expiry' ? (
                    <CheckIcon className="h-4 w-4 text-[var(--hapa-neon-green)]" />
                  ) : (
                    <ClipboardDocumentIcon className="h-4 w-4" />
                  )}
                </button>
              )}
            </div>
            {showSensitive.expiry === 'prompting' && renderVerificationModal('expiry')}
            {showSensitive.expiry === 'verifying' && renderVerifyingState('expiry')}
          </div>
        </div>

        {/* Card Actions Section */}
        <div>
          <h4 className="font-mono text-xs uppercase tracking-wider text-[var(--hapa-muted)] mb-3 font-bold">Digital Wallets</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => onAddToWallet('Apple Pay')}
              className="hapa-btn text-xs font-bold uppercase tracking-wider flex items-center justify-center"
              data-intent="ghost"
              style={{ minHeight: '34px' }}
            >
              <DevicePhoneMobileIcon className="h-4 w-4 mr-1.5 text-white" />
              Apple Wallet
            </button>
            
            <button
              onClick={() => onAddToWallet('Google Pay')}
              className="hapa-btn text-xs font-bold uppercase tracking-wider flex items-center justify-center"
              data-intent="ghost"
              style={{ minHeight: '34px' }}
            >
              <DevicePhoneMobileIcon className="h-4 w-4 mr-1.5 text-[var(--hapa-neon-blue)]" />
              Google Wallet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardDetailsWidget;
