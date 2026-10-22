import React, { useState, useEffect } from 'react';

const SettingsPage = () => {
  const [mapboxToken, setMapboxToken] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  useEffect(() => {
    const storedToken = localStorage.getItem('mapboxAccessToken');
    if (storedToken) {
      setMapboxToken(storedToken);
    }
  }, []);

  const handleSaveToken = (e) => {
    e.preventDefault();
    if (mapboxToken.trim()) {
      localStorage.setItem('mapboxAccessToken', mapboxToken.trim());
      setSavedMessage('Token saved successfully!');
      setTimeout(() => setSavedMessage(''), 3000);
    } else {
      localStorage.removeItem('mapboxAccessToken');
      setSavedMessage('Token removed.');
      setTimeout(() => setSavedMessage(''), 3000);
    }
  };

  const handleInputChange = (e) => {
    setMapboxToken(e.target.value);
    if (savedMessage) {
      setSavedMessage('');
    } 
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-lg">
      <h1 className="hapa-title mb-6">SETTINGS</h1>
      
      <div className="hapa-panel" data-variant="notch">
        <header className="hapa-panel-head">
          <h4>MAPBOX CONFIGURATION</h4>
        </header>
        
        <div className="p-6 space-y-4">
          <p className="font-mono text-[10px] text-[var(--hapa-muted)] uppercase tracking-wider leading-relaxed">
            Enter your Mapbox Access Token below. This is required for the travel notification destination autocomplete and map features. 
            You can get a free token from <a href="https://www.mapbox.com/" target="_blank" rel="noopener noreferrer" className="text-[var(--hapa-neon-cyan)] hover:underline font-bold">mapbox.com</a>.
          </p>
          
          <form onSubmit={handleSaveToken} className="space-y-5 font-mono text-xs uppercase tracking-wider">
            <div className="space-y-2">
              <label htmlFor="mapboxToken" className="block text-[var(--hapa-muted)]">Mapbox Access Token</label>
              <input 
                type="text" 
                id="mapboxToken"
                value={mapboxToken}
                onChange={handleInputChange}
                placeholder="PK.EYJ1..."
                className="hapa-input w-full font-mono text-[10px] text-white"
                style={{ height: '36px' }}
              />
            </div>
            
            <div className="flex items-center justify-between pt-2">
               <button 
                  type="submit"
                  className="hapa-btn text-xs font-bold uppercase tracking-widest px-5"
                  data-intent="primary"
                  style={{ minHeight: '36px' }}
               >
                  Save Token
               </button>
               {savedMessage && (
                  <span className="hapa-badge font-mono" data-intent="success">{savedMessage.toUpperCase()}</span>
               )} 
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
