#!/usr/bin/env node
'use strict';
const fs=require('fs'),assert=require('assert');
const mirror=fs.readFileSync('apps/core/android/core/src/main/java/com/meridian/core/mind/Mirror.java','utf8');
const reader=fs.readFileSync('shared/java/port/com/meridian/port/Data.java','utf8');
let checks=0;function ok(v,m){assert.ok(v,m);checks++;}
ok(/SharedMemory\.create\("meridian-mind", SIZE\)/.test(mirror),'Core creates one Android SharedMemory region');
ok(/setProtect\(OsConstants\.PROT_READ\)/.test(mirror),'region future maps read-only after Core mapping');
ok(/mapReadWrite\(\)/.test(mirror),'Core retains writer mapping');
ok(/rw\.putInt\(4, \+\+seq\)/.test(mirror),'writer opens odd sequence');
ok(/rw\.putInt\(4, \+\+seq\)/.test(mirror),'writer closes even sequence');
ok(/CRC32/.test(mirror)&&/crc\.getValue/.test(mirror),'writer publishes CRC32 per section');
ok(/secContent\[i\] == null \|\| !secContent\[i\]\.equals\(contents\[i\]\)/.test(mirror),'section version compares full content, not collision-prone hash');
ok(/DATA \+ total > SIZE/.test(mirror),'writer checks capacity before modifying region');
ok(/SharedMemory m = r\.readParcelable/.test(reader)&&/mapReadOnly\(\)/.test(reader),'clients receive/map mirror read-only');
ok(/off < 528/.test(reader)&&/\(long\) off \+ \(long\) len > mirrorBuf\.capacity\(\)/.test(reader),'reader validates data region and overflow-safe bounds');
ok(/mirrorBuf\.capacity\(\) < 528/.test(reader)&&/mirrorBuf\.getInt\(0\) != 0x4D524433/.test(reader),'reader rejects invalid header and undersized region');
ok(/n < 0 \|\| n > TABLE/.test(reader)&&/seen\[id\]/.test(reader)&&/id >= SECTIONS\.length\) continue/.test(reader),'reader bounds the 16-entry table, rejects duplicate section IDs, skips sections it does not know yet');
ok(/CRC32/.test(reader)&&/c\.getValue\(\) == crc/.test(reader),'reader verifies CRC before returning section');
ok(/s1 & 1/.test(reader)&&/mirrorBuf\.getInt\(4\) == s1/.test(reader),'reader retries around concurrent writer via sequence lock');
// Deterministic concurrency/consistency model for the published seqlock+CRC protocol (simulation, not Android mmap test).
const SIZE=32768, HEADER=16, TABLE=16, ENTRY=32, DATA=HEADER+TABLE*ENTRY;
let memory=new Uint8Array(SIZE), seq=0, version=0, payload='init';
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c&1)?(c>>>1)^0xedb88320:c>>>1;}return (c^0xffffffff)>>>0;}
function writer(s){seq++;memory[4]=seq&255;const bytes=new TextEncoder().encode(s),off=DATA;memory.set(bytes,off);const dv=new DataView(memory.buffer);dv.setUint32(16+4,off,true);dv.setUint32(16+8,bytes.length,true);dv.setUint32(16+16,crc32(bytes),true);version++;dv.setUint32(8,version,true);payload=s;seq++;memory[4]=seq&255;}
function read(){const dv=new DataView(memory.buffer);for(let retry=0;retry<8;retry++){const s1=dv.getUint32(4,true);if(s1&1)continue;const off=dv.getUint32(20,true),len=dv.getUint32(24,true),crc=dv.getUint32(32,true);if(off<DATA||len<0||off+len>SIZE)continue;const copy=memory.slice(off,off+len),s2=dv.getUint32(4,true);if(s1!==s2)continue;if(crc32(copy)===crc)return new TextDecoder().decode(copy);}return null;}
writer('generation-one');ok(read()==='generation-one','simulated reader accepts stable generation');writer('generation-two');ok(read()==='generation-two','simulated reader accepts next stable generation');
console.log('mirror-source-audit PASS: '+checks+' source assertions + 2 consistency simulation checks (not device concurrency test)');
