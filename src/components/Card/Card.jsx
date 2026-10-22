import React from 'react';
import { CreditCardIcon } from '@heroicons/react/24/solid';

// Helper to format currency
const formatCurrency = (amount) => {
  const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  return `¤${formatted}`;
};

// Hapa Design System styled Credit/Debit Card component
function Card({ cardData }) { 
  const { 
    last4, 
    cardHolder, 
    cardType = 'Default', // 'debit' or 'credit'
    avatarId,
    balance = 0,
    limit = 0,
    status = 'Active',
    type = 'Default', // Visa / Mastercard
    profileImage
  } = cardData || {};

  const name = cardHolder || cardData?.holder || "Card Holder Name";
  const isDebit = cardType.toLowerCase() === 'debit';

  // Map cardType to Hapa semantic accents:
  // Visa -> protocol (cyan), Mastercard -> avatar (magenta), Amex -> resource (gold), default -> node (blue)
  let hapaCardType = 'node';
  switch (type.toLowerCase()) {
    case 'visa':
      hapaCardType = 'protocol';
      break;
    case 'mastercard':
      hapaCardType = 'avatar';
      break;
    case 'amex':
      hapaCardType = 'resource';
      break;
    default:
      hapaCardType = 'node';
      break;
  }

  // Map status to Hapa card states:
  // Active -> active (pulsing glow, rotating beam), Locked -> blocked (flickering/steady red outline)
  let hapaState = 'idle';
  if (status === 'Active') {
    hapaState = 'active';
  } else if (status === 'Locked' || status === 'Disabled') {
    hapaState = 'blocked';
  }

  // Generate Hypercore DID
  const hypercoreDID = `did:hapa:hypercore:${avatarId || 'reserve'}`;

  return (
    <article 
      className="hapa-card relative p-5 flex flex-col justify-between hover:scale-105 hover:-translate-y-1 transition-all duration-200 ease-out cursor-pointer"
      data-card-type={hapaCardType}
      data-granularity="standard"
      data-state={hapaState}
      data-priority="2"
      style={{ width: '340px', height: '190px' }}
    >
      {/* State Light for color-blind accessibility & styling */}
      <span className="hc-state-light" aria-hidden="true"></span>

      {/* Top section: Chip & Logo */}
      <div className="flex justify-between items-start">
        {/* EMV Chip Placeholder */}
        <div className="w-10 h-8 bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-md flex items-center justify-center opacity-85 shadow-inner">
           <CreditCardIcon className="w-6 h-6 text-neutral-900" />
        </div>
        
        {/* Card Logo & Type */}
        <div className="flex items-center space-x-2 text-right">
          {profileImage && (
            <img 
              src={`./media/${profileImage}`} 
              alt={name}
              className="w-9 h-9 rounded border border-white/20 object-cover flex-shrink-0"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
          )}
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest bg-black/45 px-2 py-0.5 rounded border border-white/10 block mb-0.5">
              {isDebit ? 'DEBIT NODE' : 'CREDIT NODE'}
            </span>
            <span className="font-mono text-[9px] uppercase tracking-wider text-neutral-400 font-bold block">
              {type}
            </span>
          </div>
        </div>
      </div>

      {/* Middle section: Hypercore DID (Replaces Card Number) */}
      <div className="text-center font-mono text-[11px] tracking-wider my-2 font-bold text-[var(--hapa-neon-cyan)] bg-black/50 py-1.5 px-2 rounded border border-[var(--hapa-line)]/50 truncate select-all" title={hypercoreDID}>
        {hypercoreDID}
      </div>

      {/* Bottom section: Holder and Balance/Limit (Replaces Expiry) */}
      <div className="flex justify-between text-xs items-end font-mono">
        <div className="min-w-0">
          <span className="text-[9px] uppercase tracking-wider block opacity-60 text-neutral-400">Holder</span>
          <span className="font-bold tracking-wide uppercase text-xs block truncate" style={{ maxWidth: '140px' }}>{name}</span> 
        </div>
        <div className="text-right min-w-0 flex-shrink-0 ml-2">
          {isDebit ? (
            <>
              <span className="text-[9px] uppercase tracking-wider block opacity-60 text-[var(--hapa-neon-green)] font-bold">Balance</span>
              <span className="font-bold text-sm tracking-wide block text-white">{formatCurrency(balance)}</span>
            </>
          ) : (
            <>
              <span className="text-[9px] uppercase tracking-wider block opacity-60 text-[var(--hapa-neon-magenta)] font-bold">Available Credit</span>
              <span className="font-bold text-sm tracking-wide block text-white">{formatCurrency(limit - balance)}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default Card;
