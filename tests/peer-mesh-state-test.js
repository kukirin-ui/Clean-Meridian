#!/usr/bin/env node
'use strict';
const fs=require('fs'), vm=require('vm'), assert=require('assert'); const window={};
vm.runInNewContext(fs.readFileSync('shared/web/meridian-peer-mesh-state.js','utf8'),{window});
let time=1000; const M=window.MeridianPeerMeshState.create({nodeId:'node-a',protocolVersion:2,leaseMs:5000,priority:10,now:()=>time}); let n=0;
function check(c,msg){assert.ok(c,msg);n++;}
check(M.beginHandshake('node-b','challenge-1'),'challenge start');
check(!M.completeHandshake({nodeId:'node-b',challenge:'challenge-1',protocolVersion:2,priority:20},null).ok,'unauthenticated handshake refused');
check(M.beginHandshake('node-b','challenge-2'),'new challenge after failed auth');
check(M.completeHandshake({nodeId:'node-b',challenge:'challenge-2',protocolVersion:2,priority:20,capabilities:['chat','vectors']},()=>true).ok,'authenticated handshake accepted');
check(M.leader()==='node-b','highest priority peer elected');
check(M.heartbeat('node-b',1).ok,'heartbeat refreshes lease');
check(!M.heartbeat('node-b',1).ok,'replay heartbeat rejected');
check(!M.heartbeat('node-b',0).ok,'stale heartbeat rejected');
time+=6000; check(M.expire().includes('node-b'),'lease expiration transitions peer offline');
check(M.leader()==='node-a','leader failover to local node');
check(!M.beginHandshake('node-a','self-challenge'),'self peer rejected');
check(!M.beginHandshake('node-c','challenge-2'),'challenge replay rejected');
check(!M.beginHandshake('node-c',''),'empty challenge rejected');
console.log('peer-mesh-state PASS: '+n+' checks');
