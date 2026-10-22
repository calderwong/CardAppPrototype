// Static source markup assertions; not browser/visual/accessibility acceptance.
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import assert from 'node:assert/strict';
import HapaLoader from './src/components/HapaLoader.jsx';
import DemoNotice from './src/components/DemoNotice.jsx';
import {MediaTelemetryModal} from './src/components/TransactionList.jsx';
import CardTransactionListWidget from './src/components/CardDetailPage/CardTransactionListWidget.jsx';
import {mockTransactions} from './src/data/mockData.js';
const notice=renderToStaticMarkup(<DemoNotice/>);assert.match(notice,/Demonstration only/);assert.match(notice,/simulated/);assert.match(notice,/No verified signatures/);
for(const progress of [-1,0,50,101,NaN,Infinity]){
 const html=renderToStaticMarkup(<HapaLoader progress={progress}/>);assert.match(html,/Demonstration only/);assert.match(html,/setup stages/);assert.doesNotMatch(html,/NaN|Infinity|KEYPAIR|HANDSHAKE|MERKLE|ED25519|INTEGRITY VERIFIED/);
 assert(html.includes('value="'+(Number.isFinite(progress)?Math.max(0,Math.min(progress,100)):0)+'"'));
}
for(const uri of ['did:hapa:mind:fixture','did:hapa:secondbrain:fixture','did:hapa:tarot:fixture','did:hapa:item:fixture']){
 const transaction={...mockTransactions[0],hypercore:{...mockTransactions[0].hypercore,uri}};
 const html=renderToStaticMarkup(<MediaTelemetryModal transaction={transaction} onClose={()=>{}}/>);
 assert.match(html,/UNVERIFIED DEMO FIELD/);assert.doesNotMatch(html,/Cryptographically verified|CARD INTEGRITY|NOTE INTEGRITY/);
}
assert.match(renderToStaticMarkup(<CardTransactionListWidget transactions={[]}/>),/Demo audit log/);
console.log(JSON.stringify({ok:true,static_markup_cases:12,visual_acceptance:false}));
