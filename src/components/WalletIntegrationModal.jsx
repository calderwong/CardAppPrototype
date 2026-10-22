import React, { useState, useEffect } from 'react';
import {
  XMarkIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowPathIcon,
  DevicePhoneMobileIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  CreditCardIcon,
} from '@heroicons/react/24/outline';

const WalletIntegrationModal = ({ 
  isOpen, 
  onClose, 
  walletType, 
  cardData,
  onAddComplete
}) => {
  const [stage, setStage] = useState('initial'); // initial, verifying, scanning, success, error
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStage('initial');
      setProgress(0);
      setErrorMessage('');
    }
  }, [isOpen]);

  const startIntegration = () => {
    setStage('verifying');
    setProgress(0);
    
    const verificationInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(verificationInterval);
          setStage('scanning');
          startScanProgress();
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };
  
  const startScanProgress = () => {
    setProgress(0);
    
    const scanInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(scanInterval);
          if (Math.random() > 0.2) { // 80% success
            setStage('success');
          } else {
            setStage('error');
            setErrorMessage('VERIFICATION FAILURE: ACCREDITATION TERMINATION FROM PROVIDER.');
          }
          return 100;
        }
        return prev + 5;
      });
    }, 200);
  };
  
  const renderInitialStage = () => (
    <div className="p-6 text-center space-y-5 font-mono text-xs uppercase tracking-wider text-white">
      <DevicePhoneMobileIcon className={`h-12 w-12 mx-auto mb-2 ${walletType === 'Apple Pay' ? 'text-white' : 'text-[var(--hapa-neon-blue)]'} animate-bounce`} />
      <h3 className="text-sm font-bold text-white">
        INTEGRATE WITH {walletType.toUpperCase()}
      </h3>
      <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
        This will securely add your card ending in <span className="text-[var(--hapa-neon-cyan)] font-bold">{cardData?.last4}</span> to your device for contactless payments.
      </p>
      
      <div className="hapa-panel p-4" data-variant="notch" style={{ borderColor: 'var(--hapa-line)' }}>
        <div className="flex items-start text-left">
          <ShieldCheckIcon className="h-8 w-8 text-[var(--hapa-neon-cyan)] mr-3 flex-shrink-0" />
          <div>
            <h4 className="font-bold text-white mb-1">ENCRYPTED TUNNEL</h4>
            <p className="text-[9px] text-[var(--hapa-muted)] leading-relaxed normal-case">
              Your credentials are fully encrypted and transmitted directly. Raw card data is never cached or stored locally.
            </p>
          </div>
        </div>
      </div>
      
      <div className="space-y-3 pt-2">
        <button
          onClick={startIntegration}
          className="hapa-btn w-full text-xs font-bold uppercase tracking-wider"
          data-intent="primary"
          style={{ minHeight: '36px' }}
        >
          Initialize Integration
        </button>
        
        <button
          onClick={onClose}
          className="hapa-btn w-full text-xs font-bold uppercase tracking-wider"
          data-intent="ghost"
          style={{ minHeight: '36px' }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
  
  const renderVerifyingStage = () => (
    <div className="p-6 text-center space-y-5 font-mono text-xs uppercase tracking-wider text-white">
      <ShieldCheckIcon className="h-12 w-12 mx-auto text-[var(--hapa-neon-cyan)] animate-pulse" />
      <h3 className="text-sm font-bold text-white">
        DECRYPTING CREDENTIALS
      </h3>
      <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
        Verifying details with payment provider networks...
      </p>
      
      {/* Progress bar */}
      <div className="w-full bg-neutral-900 border border-[var(--hapa-line)] rounded-full h-3 overflow-hidden p-[2px]">
        <div 
          className="bg-[var(--hapa-neon-cyan)] h-full rounded-full transition-all duration-300 shadow-[0_0_10px_var(--hapa-neon-cyan)]" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <div className="flex flex-col space-y-2 text-left bg-black/30 p-3 rounded-lg border border-[var(--hapa-line)]/50">
        <div className="flex items-center text-[10px]">
          <CheckCircleIcon className="h-4 w-4 text-[var(--hapa-neon-green)] mr-2" />
          <span>Card authenticity validated</span>
        </div>
        <div className="flex items-center text-[10px]">
          {progress >= 40 ? (
            <CheckCircleIcon className="h-4 w-4 text-[var(--hapa-neon-green)] mr-2" />
          ) : (
            <ArrowPathIcon className="h-4 w-4 text-[var(--hapa-muted)] mr-2 animate-spin" />
          )}
          <span>Checking provider eligibility</span>
        </div>
        <div className="flex items-center text-[10px]">
          {progress >= 70 ? (
            <CheckCircleIcon className="h-4 w-4 text-[var(--hapa-neon-green)] mr-2" />
          ) : (
            <ArrowPathIcon className="h-4 w-4 text-[var(--hapa-muted)] mr-2 animate-spin" />
          )}
          <span>Opening secure tunnel</span>
        </div>
      </div>
    </div>
  );
  
  const renderScanningStage = () => (
    <div className="p-6 text-center space-y-5 font-mono text-xs uppercase tracking-wider text-white">
      <div className="mb-2 relative">
        <QrCodeIcon className="h-20 w-20 mx-auto text-white animate-pulse" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-full h-[1px] bg-[var(--hapa-neon-cyan)] animate-ping"></div>
        </div>
      </div>
      
      <h3 className="text-sm font-bold text-white">
        LINKING DEVICE
      </h3>
      <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
        {walletType === 'Apple Pay' 
          ? 'Confirm notification prompt on your Apple Device to proceed.'
          : 'Confirm verification prompt on your Android Device to proceed.'}
      </p>
      
      {/* Progress bar */}
      <div className="w-full bg-neutral-900 border border-[var(--hapa-line)] rounded-full h-3 overflow-hidden p-[2px]">
        <div 
          className="bg-[var(--hapa-neon-cyan)] h-full rounded-full transition-all duration-200"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      
      <button
        onClick={onClose}
        className="hapa-btn w-full text-xs font-bold uppercase tracking-wider"
        data-intent="ghost"
        style={{ minHeight: '34px' }}
      >
        Cancel
      </button>
    </div>
  );
  
  const renderSuccessStage = () => (
    <div className="p-6 text-center space-y-5 font-mono text-xs uppercase tracking-wider text-white">
      <CheckCircleIcon className="h-12 w-12 mx-auto text-[var(--hapa-neon-green)] animate-bounce" />
      <h3 className="text-sm font-bold text-[var(--hapa-neon-green)]">
        INTEGRATION SUCCESSFUL
      </h3>
      <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
        Your card ending in {cardData?.last4} has been connected to {walletType}.
      </p>
      
      {/* Card visualization */}
      <div className="hapa-card mx-auto max-w-[240px] text-left" data-card-type={cardData?.type === 'Visa' ? 'protocol' : cardData?.type === 'Mastercard' ? 'avatar' : 'resource'}>
        <div className="hc-glow-sweep"></div>
        <div className="hc-meta">
          <span className="hc-network">{cardData?.type?.toUpperCase()}</span>
          <span className="hapa-badge" data-intent="success">READY</span>
        </div>
        <div className="hc-number text-sm font-mono mt-4">•••• •••• •••• {cardData?.last4}</div>
        <div className="hc-details mt-4 text-[9px]">
          <div>
            <span className="text-[var(--hapa-muted)] block text-[7px]">CARDHOLDER</span>
            <span className="font-bold text-white uppercase">{cardData?.cardHolder}</span>
          </div>
          <div className="text-right">
            <span className="text-[var(--hapa-muted)] block text-[7px]">EXPIRES</span>
            <span className="font-bold text-white font-mono">{cardData?.expiry}</span>
          </div>
        </div>
      </div>
      
      <button
        onClick={() => {
          onAddComplete(walletType);
          onClose();
        }}
        className="hapa-btn w-full text-xs font-bold uppercase tracking-wider"
        data-intent="success"
        style={{ minHeight: '36px' }}
      >
        Complete Registration
      </button>
    </div>
  );
  
  const renderErrorStage = () => (
    <div className="p-6 text-center space-y-5 font-mono text-xs uppercase tracking-wider text-white">
      <ExclamationCircleIcon className="h-12 w-12 mx-auto text-[var(--hapa-neon-red)]" />
      <h3 className="text-sm font-bold text-[var(--hapa-neon-red)]">
        INTEGRATION REJECTED
      </h3>
      <p className="text-[10px] text-[var(--hapa-muted)] normal-case leading-relaxed">
        {errorMessage || `An unexpected error occurred during linking with ${walletType}.`}
      </p>
      
      <div className="hapa-panel p-4 text-left bg-black/30 border border-[var(--hapa-neon-red)]/30 rounded-lg">
        <h4 className="font-bold text-[var(--hapa-neon-red)] mb-2">TROUBLESHOOTING PROTOCOLS:</h4>
        <ul className="text-[9px] text-[var(--hapa-muted)] list-disc pl-4 space-y-1.5 leading-relaxed normal-case">
          <li>Ensure digital wallet authorization is enabled by bank issuer</li>
          <li>Check internet connection and ping credentials</li>
          <li>Verify client app security checksum</li>
          <li>Call customer service at 1-800-555-CARD with error trace</li>
        </ul>
      </div>
      
      <div className="flex space-x-3 pt-2">
        <button
          onClick={startIntegration}
          className="hapa-btn flex-1 text-xs font-bold uppercase tracking-wider"
          data-intent="ghost"
          style={{ minHeight: '36px' }}
        >
          Try Again
        </button>
        <button
          onClick={onClose}
          className="hapa-btn flex-1 text-xs font-bold uppercase tracking-wider"
          data-intent="danger"
          style={{ minHeight: '36px' }}
        >
          Close
        </button>
      </div>
    </div>
  );
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="hapa-panel max-w-md w-full" data-variant="notch">
        {/* Header */}
        <header className="hapa-panel-head flex justify-between items-center px-4 py-2 border-b border-[var(--hapa-line)]">
          <div className="flex items-center">
            <DevicePhoneMobileIcon className={`h-4 w-4 mr-2 ${walletType === 'Apple Pay' ? 'text-white' : 'text-[var(--hapa-neon-blue)]'}`} />
            <h2 className="text-xs font-bold font-mono tracking-widest text-[var(--hapa-neon-cyan)] uppercase">{walletType} Integration</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-neutral-500 hover:text-white transition-colors"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </header>
        
        {/* Stages */}
        {stage === 'initial' && renderInitialStage()}
        {stage === 'verifying' && renderVerifyingStage()}
        {stage === 'scanning' && renderScanningStage()}
        {stage === 'success' && renderSuccessStage()}
        {stage === 'error' && renderErrorStage()}
      </div>
    </div>
  );
};

export default WalletIntegrationModal;
