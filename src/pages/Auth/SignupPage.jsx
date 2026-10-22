import React from 'react';
import { Link } from 'react-router-dom';

function SignupPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-180px)] px-4">
      <div className="hapa-panel max-w-sm w-full" data-variant="notch">
        <header className="hapa-panel-head">
          <h4>IDENTITY REGISTRATION</h4>
        </header>
        
        <form className="p-6 space-y-5 font-mono text-xs uppercase tracking-wider">
          <div className="space-y-2">
            <label htmlFor="name" className="block text-[var(--hapa-muted)]">FULL NAME</label>
            <input
              type="text"
              id="name"
              name="name"
              required
              className="hapa-input w-full"
              placeholder="YOUR NAME"
              style={{ height: '38px' }}
            />
          </div>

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

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="block text-[var(--hapa-muted)]">CONFIRM PASSWORD</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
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
            CREATE IDENTITY
          </button>
          
          <p className="text-center text-[10px] text-[var(--hapa-muted)] pt-3 border-t border-[var(--hapa-line)]">
            ALREADY REGISTERED?{' '}
            <Link to="/login" className="font-bold text-[var(--hapa-neon-cyan)] hover:underline ml-1">
              ACCESS TERMINAL
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default SignupPage;
