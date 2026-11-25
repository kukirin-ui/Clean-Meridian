#!/usr/bin/env node
'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const window={};
vm.runInNewContext(fs.readFileSync('shared/web/meridian-schema-runtime.js','utf8'),{window});
vm.runInNewContext(fs.readFileSync('shared/web/meridian-openai-contract.js','utf8'),{window});
const C=window.MeridianOpenAIContract; let n=0;
function check(v,msg){assert.ok(v,msg);n++;}
const valid={id:'cmpl-x',choices:[{index:0,message:{role:'assistant',content:'ok'},finish_reason:'stop'}],usage:{prompt_tokens:2,completion_tokens:1,total_tokens:3}};
check(C.available,'contract validator is available');
check(C.validate(valid).ok,'normal completion envelope passes');
const toolEnvelope={choices:[{message:{content:null,tool_calls:[{id:'call-1',type:'function',function:{name:'run_command',arguments:{command:'echo hi'}}}]}}]};
check(C.validate(toolEnvelope).ok,'tool-call completion passes');
check(!C.validate({choices:[]}).ok,'empty choices fail');
check(!C.validate({choices:[{}]}).ok,'choice missing message fails');
check(!C.validate({choices:[{message:{tool_calls:[{id:'x',type:'function',function:{name:'',arguments:'{}'}}]}}]}).ok,'empty tool name fails');
check(!C.validate({choices:[{message:{content:'x'.repeat(2097153)}}]}).ok,'oversized content rejected');
check(!C.validate({choices:[{message:{tool_calls:[{id:'x',type:'function',function:{name:'x',arguments:2}}]}}]}).ok,'non-string/non-object arguments rejected');
console.log('openai-envelope-contract PASS: '+n+' checks');
