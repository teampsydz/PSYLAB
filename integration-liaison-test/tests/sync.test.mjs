import {siteRootURL} from './paths.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {Script,createContext} from 'node:vm';
const context=createContext({globalThis:{},setTimeout,clearTimeout,JSON,console});
new Script(readFileSync(new URL('arcade/ll-sync.js',siteRootURL),'utf8')).runInContext(context);
const Sync=context.globalThis.PSYLAB_LL_SYNC,key='psylab-liaison-mentor-v53';let count=0;const checks=[];
function check(ok,label){assert.ok(ok,label);count++;checks.push(label);console.log('PASS '+label)}
function store(){const map=new Map();return {getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),map}}
function api(){return {user:{id:'learner-a'},rows:[],calls:[],fail:false,async progress(){if(this.fail)throw Error('offline');return structuredClone(this.rows)},async saveProgress(saveKey,payload,expected){if(this.fail)throw Error('offline');let r=this.rows.find(v=>v.save_key===saveKey);if(r&&r.version!==expected&&JSON.stringify(r.payload)!==JSON.stringify(payload))return {ok:false,reason:'conflict',version:r.version};if(!r){r={save_key:saveKey,payload:{},version:0};this.rows.push(r)}r.payload=structuredClone(payload);r.version++;this.calls.push({key:saveKey,payload:structuredClone(payload),expected});return {ok:true,version:r.version}}}}
{
 const s=store(),a=api();a.rows=[{save_key:key,payload:{observe:[0],cases:[]},version:2}];let sync=new Sync(a,s);await sync.prepare();check(JSON.parse(s.getItem(sync.prefix+key)).observe[0]===0,'new device restores cloud progress before game starts');check(a.calls.length===0,'restore does not write an empty progress record');sync.close();
}
{
 const s=store(),a=api();const sync=new Sync(a,s);s.setItem(sync.prefix+key,JSON.stringify({observe:[0],cases:[]}));await sync.prepare();check(a.calls.length===1&&a.rows[0].version===1,'existing local progress uploads when cloud is empty');
 a.fail=true;s.setItem(sync.prefix+key,JSON.stringify({observe:[0,1],cases:[]}));sync.queue(key);await sync.flush();check(sync.summary().pending===1&&sync.summary().error,'offline edits remain queued locally');
 a.fail=false;await sync.flush();check(a.rows[0].payload.observe.length===2&&sync.summary().pending===0,'queued edits upload after connectivity returns');sync.close();
 const resumed=new Sync(a,s);await resumed.prepare();check(resumed.summary().conflicts.length===0,'acknowledged metadata survives controller recreation');resumed.close();
}
{
 const s=store(),a=api(),sync=new Sync(a,s);s.setItem(sync.prefix+key,JSON.stringify({observe:[0],cases:[]}));await sync.prepare();
 a.rows[0]={save_key:key,payload:{cases:[],observe:[0]},version:2};await sync.prepare();check(sync.summary().conflicts.length===0,'JSONB key ordering does not create a false conflict');
 s.setItem(sync.prefix+key,JSON.stringify({observe:[0,1],cases:[]}));sync.queue(key);a.rows[0]={save_key:key,payload:{observe:[0,2],cases:[]},version:3};await sync.flush();check(sync.summary().conflicts.includes(key),'another device revision blocks silent overwrite');check(a.rows[0].payload.observe[1]===2,'server data preserved during conflict');
 await sync.resolve(key,'remote');check(sync.local(key).observe[1]===2,'explicit cloud choice restores selected server version');check([...s.map.keys()].some(k=>k.includes('conflict-backup')),'replaced local version retained in a recovery copy');sync.close();
}
{
 const s=store(),a=api(),sync=new Sync(a,s);s.setItem(sync.prefix+key,JSON.stringify({observe:[0],cases:[]}));a.rows=[{save_key:key,payload:{observe:[2],cases:[]},version:4}];await sync.prepare();check(sync.summary().conflicts.includes(key),'legacy local and cloud versions require a human choice');await sync.resolve(key,'local');check(a.rows[0].payload.observe[0]===0&&a.rows[0].version===5,'explicit local choice uses latest server revision precondition');sync.close();
}
{
 const s=store(),a=api(),sync=new Sync(a,s);sync.queue('sb-secret-auth');check(sync.summary().pending===0,'only the three game progress stores may synchronize');sync.close();s.setItem(sync.prefix+key,'{"cases":[]}');sync.queue(key);await sync.flush();check(a.calls.length===0,'closed session cannot enqueue or save progress');
}
{
 const s=store(),a=api(),sync=new Sync(a,s);let release;a.saveProgress=async()=>new Promise(resolve=>{release=resolve});s.setItem(sync.prefix+key,JSON.stringify({observe:[0]}));sync.queue(key);const saving=sync.flush();s.setItem(sync.prefix+key,JSON.stringify({observe:[0,1]}));release({ok:true,version:1});await saving;check(sync.summary().pending===1,'typing during a save does not lose the newer local snapshot');sync.close();
}
const report={passed:count,failed:0,checks};writeFileSync(new URL('./sync-results.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:count,failed:0}));
