import React from 'react';
import { Link } from 'react-router-dom';

function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-180px)] px-4">
      <div className="hapa-panel max-w-sm w-full" data-variant="notch">
        <header className="hapa-panel-head">
          <h4>ACCESS VERIFICATION</h4>
        </header>
        
        <form className="p-6 space-y-5 font-mono text-xs uppercase tracking-wider">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-[var(--hapa-muted)]">EMAIL ADDRESS</label>
            <input
              type="email"
              id="email"
              name="email"
              required
              className="hapa-input w-full"
              placeholder="YOU@EXAMPLE.COM"
              style={{ height: '38px' }}
            />
          </div>
          
          <div className="space-y-2">
            <label htmlFor="password" className="block text-[var(--hapa-muted)]">PASSWORD</label>
            <input
              type="password"
              id="password"
              name="password"
              required
              className="hapa-input w-full"
              placeholder="••••••••"
              style={{ height: '38px' }}
            />
          </div>
          
          <button
            type="submit"
            className="hapa-btn w-full text-xs font-bold uppercase tracking-widest mt-4"
            data-intent="primary"
            style={{ minHeight: '38px' }}
          >
            VERIFY IDENTITY
          </button>
          
          <p className="text-center text-[10px] text-[var(--hapa-muted)] pt-3 border-t border-[var(--hapa-line)]">
            NO REGISTERED TERMINAL?{' '}
            <Link to="/signup" className="font-bold text-[var(--hapa-neon-cyan)] hover:underline ml-1">
              CREATE IDENTITY
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default LoginPage;
