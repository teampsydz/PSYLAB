import {siteRootURL} from './paths.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
const source=readFileSync(new URL('arcade/ll-api.js',siteRootURL),'utf8'),checks=[];
const user={id:'30000000-0000-4000-8000-000000000001',user_metadata:{role:'admin'}};
function fixture({cfg={},base={},location={},answer={}}={}){
 let calls=0;
 const window={location:{hostname:'127.0.0.1',origin:'http://127.0.0.1:4173',...location},PSYLAB_CONFIG:{environment:'test',url:'https://test-ref.supabase.co',...base},PSYLAB_LL_CONFIG:{enabled:true,environment:'test',productionProjectRefs:['wvtwnnxgdvvikfbgmmfk'],allowedOrigins:[],...cfg}};
 runInNewContext(source,{window,URL});
 const client={rpc:async()=>{calls++;return {data:{environment:'test',user_id:user.id,roles:[],...answer},error:null}}};
 return {window,client,api:new window.PSYLAB_LL_API(client,user),get calls(){return calls}};
}
const check=(ok,name)=>{assert.ok(ok,name);checks.push(name);console.log('PASS '+name)};
const rejects=async(f,name)=>{await assert.rejects(()=>f.api.init());check(!f.api.online,name)};
let f=fixture({cfg:{enabled:false}});await f.api.init();check(f.calls===0&&!f.api.online,'disabled integration makes no backend request');
await rejects(fixture({base:{environment:'production'}}),'production base configuration rejected');
await rejects(fixture({location:{hostname:'psylab.pages.dev',origin:'https://psylab.pages.dev'}}),'production site origin rejected by default');
await rejects(fixture({base:{url:'https://wvtwnnxgdvvikfbgmmfk.supabase.co'}}),'known production database reference rejected');
await rejects(fixture({base:{url:''}}),'missing test project URL reported');
await rejects(fixture({answer:{environment:'production'}}),'server environment must confirm test mode');
await rejects(fixture({answer:{user_id:'different-account'}}),'server account mismatch rejected');
f=fixture();await f.api.init();check(!f.api.staff&&!f.api.has('admin'),'user metadata cannot confer administrative rights');
f=fixture({answer:{roles:['teacher','invented-role']}});await f.api.init();check(f.api.has('teacher')&&!f.api.has('reviewer')&&f.api.roles.length===1,'capabilities come from recognized server roles');
f=fixture({location:{hostname:'liaison-central-test.psylab.pages.dev',origin:'https://liaison-central-test.psylab.pages.dev'}});await f.api.init();check(f.api.online,'Cloudflare PSYLAB preview origin accepted with test backend');
f=fixture({location:{hostname:'test.example.org',origin:'https://test.example.org'},cfg:{allowedOrigins:['https://test.example.org']}});await f.api.init();check(f.api.online,'explicit test origin can be configured');
f.api.close();await assert.rejects(()=>f.api.progress());check(!f.api.staff,'closed session cannot read progress or retain privileges');
writeFileSync(new URL('./api-results.json',import.meta.url),JSON.stringify({passed:checks.length,failed:0,scope:'Test origin/database/account guards and server-derived capability behavior',checks},null,2));
