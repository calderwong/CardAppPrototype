import React from 'react';
import DemoNotice from './DemoNotice.jsx';
import './HapaLoader.css';
export default function HapaLoader({progress=0}){
 const stage=Number.isFinite(progress)?Math.max(0,Math.min(progress,100)):0;
 return <div className="hapa-loader-overlay font-mono" role="status" aria-live="polite"><section className="hapa-loader-container p-6"><h1>Preparing the demonstration</h1><DemoNotice/><p>Loading demo data or a local cached snapshot. This indicator shows setup stages.</p><progress max="100" value={stage} aria-label="Demonstration setup stage"/><p>{stage}% of setup stages</p></section></div>;
}
