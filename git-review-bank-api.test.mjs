// Source units only. VM dependencies are inert; no listener, Redis or browser.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import path from 'node:path';
import fs from 'node:fs';
import {Writable} from 'node:stream';
import {once} from 'node:events';
import * as data from './src/data/mockData.js';
const repo=process.cwd(),before=process.argv[2];let handler,listen,redisCalls=0;
const context=vm.createContext({http:{createServer(fn){handler=fn;return {listen(...args){listen=args.slice(0,2)}}}},url:{parse:raw=>{const u=new URL(raw,'http://fixture.invalid');return {pathname:u.pathname,query:Object.fromEntries(u.searchParams)}}},createClient(){redisCalls++;throw Error('Unexpected cache connection')},...data,process:{env:{}},console:{log(){},warn(){},error(){}},Date,JSON,parseInt});
let source=fs.readFileSync('./server/api.mjs','utf8').replace(/^import .*?;\n/gm,'');
await vm.runInContext('(async()=>{'+source+'})()',context,{timeout:1000});
assert.deepEqual([...listen],[8888,'127.0.0.1']);assert.equal(redisCalls,0);
const responses={};
for(const endpoint of ['/health','/capabilities','/v1/ledger-data','/v1/avatars','/v1/cards?avatarId=demo-alpha','/v1/transactions?cardId=1','/v1/guild-summary','/unknown']){
 let status,headers,body;const res={writeHead(s,h){status=s;headers=h},end(b){body=JSON.parse(b)}};
 await handler({url:endpoint,method:'GET'},res);assert.equal(body.scope,'simulation-only');assert.equal(body.verified_signatures,false);assert.equal(body.real_banking,false);assert.equal(status,endpoint==='/unknown'?404:200);responses[endpoint]=body;
}
assert.equal(responses['/v1/avatars'].data.length,2);assert.equal(responses['/v1/cards?avatarId=demo-alpha'].data.length,2);assert.equal(responses['/v1/transactions?cardId=1'].data.length,2);
const s=responses['/v1/guild-summary'].data;assert.equal(s.totalDebitBalance,12);assert.equal(s.totalImages,2);assert.equal(s.totalVideos,1);assert.equal(s.totalSizeBytes,400);
console.log(JSON.stringify({ok:true,inert_api_routes:8,redis_connections:0,real_listener:false}));
