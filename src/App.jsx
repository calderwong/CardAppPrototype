import React, { useState, useEffect, useRef } from 'react'; 
import { HashRouter as Router, Routes, Route, NavLink } from 'react-router-dom'; 
import './App.css';
import Dashboard from './pages/Dashboard.jsx';
import AddCardPage from './pages/AddCardPage.jsx'; 
import CardDetailPage from './pages/CardDetailPage.jsx'; 
import DocumentationPage from './pages/DocumentationPage.jsx'; 
import SettingsPage from './pages/SettingsPage.jsx'; 
import TransactionDetailPage from './pages/TransactionDetailPage.jsx'; 
import GuildAccountsPage from './pages/GuildAccountsPage.jsx';
import AvatarSelect from './components/AvatarSelect.jsx';
import HapaLoader from './components/HapaLoader.jsx';
import DemoNotice from './components/DemoNotice.jsx';
import { getCachedLedgerData, setCachedLedgerData } from './utils/dbCache.js';

// Helper to parse query parameters from both search and hash
const getQueryParam = (name) => {
  const urlParams = new URLSearchParams(window.location.search || window.location.hash.split('?')[1] || '');
  return urlParams.get(name);
};

function App() {
  const [avatars, setAvatars] = useState([]);
  const [cards, setCards] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [selectedAvatarId, setSelectedAvatarId] = useState('');
  const [isEmbedded, setIsEmbedded] = useState(false);

  const wasEmbeddedRef = useRef(false);
  const currentAvatarIdRef = useRef(selectedAvatarId);

  // Sync ref with selected avatar ID state
  useEffect(() => {
    currentAvatarIdRef.current = selectedAvatarId;
  }, [selectedAvatarId]);

  // Initial Bootloader & Cache check
  useEffect(() => {
    const bootstrap = async () => {
      setProgress(10);
      try {
        // 1. Try to fetch from API first
        setProgress(25);
        const endpoints = [
          '/api/v1/ledger-data',
          'http://127.0.0.1:8888/v1/ledger-data'
        ];
        
        let response = null;
        let fetchError = false;
        
        try {
          response = await fetch(endpoints[0]);
        } catch (e) {
          console.warn('[App] Relative fetch failed, trying absolute fallback...', e.message);
          fetchError = true;
        }

        if (fetchError || !response || !response.ok) {
          try {
            response = await fetch(endpoints[1]);
          } catch (e) {
            console.warn('[App] Absolute fetch failed.', e.message);
            throw e;
          }
        }
        
        setProgress(60);
        if (!response || !response.ok) throw new Error(`HTTP status ${response ? response.status : 'failed'}`);
        
        const resJson = await response.json();
        if (!resJson.ok || !resJson.data) throw new Error('Malformed API response');
        
        setProgress(85);
        const { avatars: loadedAvatars, cards: loadedCards, transactions: loadedTx } = resJson.data;
        
        // Cache in IndexedDB
        await setCachedLedgerData({ avatars: loadedAvatars, cards: loadedCards, transactions: loadedTx });
        setProgress(100);
        
        setAvatars(loadedAvatars);
        setCards(loadedCards);
        setTransactions(loadedTx);
        
        const urlAvatarId = getQueryParam('avatarId');
        if (urlAvatarId && loadedAvatars.some(av => av.id === urlAvatarId)) {
          setSelectedAvatarId(urlAvatarId);
        } else if (loadedAvatars.length > 0) {
          setSelectedAvatarId(loadedAvatars[0].id);
        }
        
        setTimeout(() => {
          setLoading(false);
        }, 400);

      } catch (err) {
        console.warn('[App] Failed to fetch live ledger data from API. Trying IndexedDB cache...', err.message);
        
        // Fallback 1: Try to load from IndexedDB cache
        setProgress(50);
        const cached = await getCachedLedgerData();
        if (cached && cached.avatars && cached.cards && cached.transactions) {
          setProgress(100);
          setAvatars(cached.avatars);
          setCards(cached.cards);
          setTransactions(cached.transactions);
          
          const urlAvatarId = getQueryParam('avatarId');
          if (urlAvatarId && cached.avatars.some(av => av.id === urlAvatarId)) {
            setSelectedAvatarId(urlAvatarId);
          } else if (cached.avatars.length > 0) {
            setSelectedAvatarId(cached.avatars[0].id);
          }
          
          setTimeout(() => {
            setLoading(false);
          }, 350);
          console.log('[App] Loaded ledger database from local IndexedDB cache');
          return;
        }

        console.log('[App] Cache miss or failed. Loading bundle backup...');
        // Fallback 2: Dynamic import fallback so that the large mockData file is only loaded when API & Cache are down
        setProgress(70);
        const backup = await import('./data/mockData.js');
        setProgress(100);
        
        setAvatars(backup.mockAvatars);
        setCards(backup.mockCards);
        setTransactions(backup.mockTransactions);
        
        const urlAvatarId = getQueryParam('avatarId');
        if (urlAvatarId && backup.mockAvatars.some(av => av.id === urlAvatarId)) {
          setSelectedAvatarId(urlAvatarId);
        } else if (backup.mockAvatars.length > 0) {
          setSelectedAvatarId(backup.mockAvatars[0].id);
        }
        
        setTimeout(() => {
          setLoading(false);
        }, 400);
      }
    };
    
    bootstrap();
  }, []);

  // Sync with URL query parameters for embedded views (e.g. within Hapa Avatar Builder)
  useEffect(() => {
    const handleUrlSync = () => {
      const urlAvatarId = getQueryParam('avatarId');
      const embeddedFlag = getQueryParam('embed') === 'true';
      
      if (embeddedFlag) {
        wasEmbeddedRef.current = true;
      }

      // If the app was launched in embedded mode, but the new hash route doesn't have the parameters,
      // rewrite the hash to append/preserve them. This keeps the layout responsive/full-height.
      if (wasEmbeddedRef.current && !embeddedFlag) {
        const currentHash = window.location.hash || '#/';
        const avatarIdToUse = urlAvatarId || currentAvatarIdRef.current || avatars[0]?.id || '';
        
        const hashParts = currentHash.split('?');
        const path = hashParts[0];
        const queryStr = hashParts[1] || '';
        const searchParams = new URLSearchParams(queryStr);
        searchParams.set('avatarId', avatarIdToUse);
        searchParams.set('embed', 'true');
        
        const newHash = `${path}?${searchParams.toString()}`;
        window.location.hash = newHash;
        return;
      }
      
      setIsEmbedded(embeddedFlag);

      if (urlAvatarId && avatars.some(av => av.id === urlAvatarId)) {
        setSelectedAvatarId(urlAvatarId);
      }
    };

    handleUrlSync();
    window.addEventListener('hashchange', handleUrlSync);
    return () => window.removeEventListener('hashchange', handleUrlSync);
  }, [avatars]);

  // Function to add a new card
  const addCard = (newCardData) => {
    setCards(prevCards => [
      ...prevCards,
      { 
        ...newCardData, 
        id: prevCards.length > 0 ? Math.max(...prevCards.map(c => c.id)) + 1 : 1,
        avatarId: selectedAvatarId,
        fullNumber: `${newCardData.type === 'Amex' ? '3777 777777 ' : newCardData.number.substring(0,4) + ' **** **** '}${newCardData.last4 || newCardData.number.slice(-4)}`,
        balance: 0.0,
        limit: newCardData.cardType === 'credit' ? 7643.0 : 0
      }
    ]);
  };

  const handleSelectAvatarFromGuild = (avatarId) => {
    setSelectedAvatarId(avatarId);
  };

  const displayedCards = cards.filter(c => c.avatarId === selectedAvatarId);

  if (loading) {
    return <HapaLoader progress={progress} />;
  }

  return (
    <Router>
      <div className="min-h-screen" style={{ color: 'var(--hapa-ink)', fontFamily: 'var(--hapa-font)', paddingBottom: isEmbedded ? '0' : '3rem' }}>
        
        <DemoNotice />
        {/* Hapa Topbar Header - Hidden in Embedded mode */}
        {!isEmbedded && (
          <header className="topbar">
            <div className="brand">
              HAPA AVATAR BANK
              <small>Simulated ledger interface</small>
            </div>

            {/* Avatar Profile Selector Dropdown */}
            <div className="flex items-center space-x-2 font-mono text-xs ml-4">
              <span className="text-[var(--hapa-muted)] uppercase tracking-wider">Active Profile:</span>
              <AvatarSelect
                selectedId={selectedAvatarId}
                onChange={setSelectedAvatarId}
                avatars={avatars}
                cards={cards}
                transactions={transactions}
              />
            </div>
            
            {/* Navigation */}
            <nav style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '16px' }}>
              {/* Navigation Links */}
              <div className="flex space-x-2">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider ${isActive ? 'active font-bold' : ''}`}
                  data-intent="ghost"
                  style={{ minHeight: '32px', padding: '0 12px' }}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/guild"
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider ${isActive ? 'active font-bold' : ''}`}
                  data-intent="ghost"
                  style={{ minHeight: '32px', padding: '0 12px' }}
                >
                  Guild
                </NavLink>
                <NavLink
                  to="/documentation"
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider`}
                  data-intent="warning"
                  style={{ minHeight: '32px', padding: '0 12px' }}
                >
                  Docs
                </NavLink>
                <NavLink 
                  to="/settings" 
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider`}
                  data-intent="primary"
                  style={{ minHeight: '32px', padding: '0 12px' }}
                >
                  Settings
                </NavLink>
              </div>
            </nav>
          </header>
        )}

        {/* Responsive layout main container */}
        <main className={isEmbedded ? "p-0" : "p-6 max-w-[1400px] mx-auto"}>
          {isEmbedded && (
            <div className="flex items-center justify-between mb-6 border-b border-[var(--hapa-line)] pb-3 flex-shrink-0">
              <div className="flex space-x-2">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider ${isActive ? 'active font-bold' : ''}`}
                  data-intent="primary"
                  style={{ minHeight: '28px', padding: '0 12px' }}
                >
                  Avatar Dashboard
                </NavLink>
                <NavLink
                  to="/guild"
                  className={({ isActive }) => `hapa-btn text-xs font-bold uppercase tracking-wider ${isActive ? 'active font-bold' : ''}`}
                  data-intent="primary"
                  style={{ minHeight: '28px', padding: '0 12px' }}
                >
                  Guild Dashboard
                </NavLink>
              </div>
              <div className="flex items-center space-x-2 font-mono text-xs">
                <span className="text-[var(--hapa-muted)] uppercase tracking-wider">Active Profile:</span>
                <AvatarSelect
                  selectedId={selectedAvatarId}
                  onChange={setSelectedAvatarId}
                  avatars={avatars}
                  cards={cards}
                  transactions={transactions}
                />
              </div>
            </div>
          )}
          <Routes>
            <Route path="/" element={<Dashboard cards={displayedCards} transactions={transactions} />} />
            <Route path="/guild" element={<GuildAccountsPage avatars={avatars} cards={cards} transactions={transactions} onSelectAvatar={handleSelectAvatarFromGuild} />} />
            <Route path="/add-card" element={<AddCardPage onAddCard={addCard} />} /> 
            <Route path="/card/:id" element={<CardDetailPage cards={cards} setCards={setCards} transactions={transactions} />} />
            <Route path="/transaction/:id" element={<TransactionDetailPage transactions={transactions} cards={cards} />} />
            <Route path="/documentation" element={<DocumentationPage />} />        
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>

        {/* Footer - Hidden in Embedded mode */}
        {!isEmbedded && (
          <footer className="p-6 text-center text-sm mt-12 relative" style={{ background: 'var(--hapa-panel)', borderTop: '1px solid var(--hapa-line)' }}>
            <div className="mb-6 flex justify-center items-start">
              <div className="hapa-chat relative flex items-start max-w-xl mx-auto">
                <div className="hc-msg" data-side="them" style={{ '--hc-accent': 'var(--hapa-neon-gold)' }}>
                  <span className="hc-avatar" data-state="speaking" style={{ fontSize: '18px' }}>
                    🍌
                  </span>
                  <div className="hc-stack">
                    <span className="hc-name" style={{ textAlign: 'left' }}>Banana AI</span>
                    <div className="hc-bubble" style={{ textAlign: 'left' }}>
                      "You gotta' be kidding me, WHO is going to pay $1M/yr for this? No idea, Harry, but you got a ways to go before you're a wizard like me ;)"
                    </div>
                    <span className="hc-time" style={{ textAlign: 'left' }}>*inside_joke</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="font-mono text-xs tracking-wider uppercase opacity-60">2026 Card Management Prototype — NeonBlade Standard</div>
          </footer>
        )}
      </div>
    </Router>
  );
}

export default App;
