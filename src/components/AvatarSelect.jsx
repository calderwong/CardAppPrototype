import React, { useState, useRef, useEffect, useMemo } from 'react';

export default function AvatarSelect({ selectedId, onChange, avatars, cards, transactions }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  // Helper to resolve profile image
  const getAvatarProfileImage = (avatarId) => {
    const debitCard = cards.find(c => c.avatarId === avatarId && c.cardType === 'debit');
    if (!debitCard) return null;
    const tx = transactions.find(t => t.cardId === debitCard.id && (t.amount === 1.0 || t.amount === 10.0));
    if (tx && tx.hypercore) {
      const uri = tx.hypercore.thumbnailUri || tx.hypercore.uri;
      if (uri) {
        return `./media/${uri.replace(/^\/media\//, '')}`;
      }
    }
    return null;
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const selectedAvatar = useMemo(() => {
    return avatars.find(a => a.id === selectedId) || avatars[0];
  }, [selectedId, avatars]);

  const selectedImg = useMemo(() => {
    return selectedAvatar ? getAvatarProfileImage(selectedAvatar.id) : null;
  }, [selectedAvatar, cards, transactions]);

  // Filter avatars based on search
  const filteredAvatars = useMemo(() => {
    if (!search.trim()) return avatars;
    const query = search.toLowerCase();
    return avatars.filter(av => 
      av.name.toLowerCase().includes(query) || 
      av.id.toLowerCase().includes(query)
    );
  }, [search, avatars]);

  // Formatter for currency
  const formatCurrency = (amount) => {
    const formatted = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
    return `¤${formatted}`;
  };

  return (
    <div className="relative font-mono" ref={containerRef} style={{ zIndex: 100 }}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-3 px-3 py-1.5 rounded bg-[var(--hapa-bg-deep)] border border-[var(--hapa-line)] text-white hover:border-[var(--hapa-neon-cyan)] hover:shadow-[0_0_8px_rgba(0,243,255,0.2)] transition-all uppercase text-left"
        style={{ minWidth: '240px', height: '40px' }}
      >
        {selectedImg ? (
          <img
            src={selectedImg}
            alt={selectedAvatar?.name}
            className="w-7 h-7 rounded-full border border-[var(--hapa-neon-cyan)] object-cover flex-shrink-0"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <div className="w-7 h-7 rounded-full border border-[var(--hapa-neon-cyan)] flex items-center justify-center bg-black/40 text-[10px] text-[var(--hapa-muted)] flex-shrink-0">
            🤖
          </div>
        )}
        <div className="flex-grow min-w-0">
          <div className="font-bold text-xs truncate leading-tight">{selectedAvatar?.name}</div>
          <div className="text-[9px] text-[var(--hapa-neon-gold)] font-bold">{formatCurrency(selectedAvatar?.balance || 0)}</div>
        </div>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`h-4 w-4 text-[var(--hapa-muted)] transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div
          className="absolute left-0 mt-1.5 w-72 rounded-md bg-[var(--hapa-panel)] border border-[var(--hapa-line)] shadow-2xl p-2 space-y-2 flex flex-col"
          style={{ maxHeight: '350px', zIndex: 101 }}
        >
          {/* Search Box */}
          <div className="hapa-field w-full px-2 flex items-center bg-black/40 border border-[var(--hapa-line)] rounded" style={{ height: '30px' }}>
            <input
              type="text"
              placeholder="Search profile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent outline-none text-xs text-white uppercase placeholder-neutral-500"
              autoFocus
            />
          </div>

          {/* Options List */}
          <div className="flex-grow overflow-y-auto space-y-1 pr-1 custom-scrollbar" style={{ maxHeight: '270px' }}>
            {filteredAvatars.map((av) => {
              const img = getAvatarProfileImage(av.id);
              const isSelected = av.id === selectedId;

              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => {
                    onChange(av.id);
                    setIsOpen(false);
                    setSearch('');
                  }}
                  className={`w-full flex items-center space-x-3 p-2 rounded text-left transition-all uppercase text-xs ${
                    isSelected
                      ? 'bg-[var(--hapa-neon-cyan)]/15 border border-[var(--hapa-neon-cyan)] text-white'
                      : 'hover:bg-white/5 border border-transparent text-neutral-300 hover:text-white'
                  }`}
                >
                  {img ? (
                    <img
                      src={img}
                      alt={av.name}
                      className={`w-8 h-8 rounded-full object-cover flex-shrink-0 border ${
                        isSelected ? 'border-[var(--hapa-neon-cyan)]' : 'border-neutral-700'
                      }`}
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full border border-neutral-700 flex items-center justify-center bg-black/40 text-[11px] text-[var(--hapa-muted)] flex-shrink-0">
                      🤖
                    </div>
                  )}
                  <div className="flex-grow min-w-0">
                    <div className="font-bold truncate leading-tight">{av.name}</div>
                    <div className="text-[9px] text-[var(--hapa-muted)] truncate">{av.id}</div>
                  </div>
                  <div className="text-[10px] font-bold text-[var(--hapa-neon-gold)] flex-shrink-0">
                    {formatCurrency(av.balance)}
                  </div>
                </button>
              );
            })}

            {filteredAvatars.length === 0 && (
              <div className="text-center py-4 text-[10px] text-[var(--hapa-muted)] uppercase">
                No profiles found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
