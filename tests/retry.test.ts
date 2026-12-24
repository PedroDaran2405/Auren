import test from 'node:test';
import assert from 'node:assert/strict';
import { AurenApi } from '../packages/api-client/src/index';
const down=()=>new Response('<html>503</html>',{status:503,headers:{'content-type':'text/html'}});
const ok=()=>new Response('{"ok":true}',{status:200,headers:{'content-type':'application/json'}});
const api=(answers:(()=>Response)[],calls:{n:number})=>new AurenApi({baseUrl:'https://example.test/',fetcher:async()=>{const a=answers[Math.min(calls.n,answers.length-1)]!;calls.n++;return a();}});
test('sign-in start and reads survive a momentary web server failure',async()=>{
 for(const [path,method] of [['/auth/start','POST'],['/registration','GET']] as const){const calls={n:0};assert.deepEqual(await api([down,down,ok],calls).request(path,method,method==='POST'?{}:undefined),{ok:true});assert.equal(calls.n,3);}
});
test('writes are never repeated after a server failure',async()=>{
 const calls={n:0};await assert.rejects(api([down,ok],calls).request('/community','POST',{}),/no respondió/);assert.equal(calls.n,1);
});
test('answers from WordPress itself are not retried',async()=>{
 const calls={n:0};await assert.rejects(api([()=>new Response('{"code":"lms_unavailable"}',{status:503,headers:{'content-type':'application/json'}})],calls).request('/courses'));assert.equal(calls.n,1);
});
