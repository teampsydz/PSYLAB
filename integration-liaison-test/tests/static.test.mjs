import {siteRootURL} from './paths.mjs';
import {readFileSync,writeFileSync,readdirSync,statSync,existsSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {Script} from 'node:vm';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),site=fileURLToPath(siteRootURL),checks=[];
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const check=(ok,name)=>{if(!ok)throw Error(name);checks.push(name);console.log('PASS '+name)};
const manifest=JSON.parse(readFileSync(join(root,'source-manifest.json')));
const changed=new Set(manifest.changed_files);
let unchanged=0;
for(const [name,digest]of Object.entries(manifest.baseline_hashes)){check(existsSync(join(site,name)),'source file retained: '+name);if(!changed.has(name)){if(hash(readFileSync(join(site,name)))!==digest)throw Error('Unrelated file changed: '+name);unchanged++}}
check(unchanged===164,'164 original platform files remain byte-identical');
check(changed.size===7,'only seven existing files changed for integration and test configuration');
const player=readFileSync(join(site,'arcade/liaison-link/index.html'),'utf8');
const encoded=player.match(/id="liaisonSource">([\s\S]*?)<\/script>/)[1];
const game=Buffer.from(JSON.parse(encoded),'base64');
check(hash(game)===manifest.game_source_sha256,'entire supplied V5.3 game payload is byte-identical');
const scripts=[...game.toString().matchAll(/<script>([\s\S]*?)<\/script>/g)];
check(scripts.length===4,'four original game scripts retained');
scripts.forEach(([_,code],i)=>new Script(code,{filename:'original-game-'+(i+1)+'.js'}));
check(true,'all four original game scripts parse');
const refs=JSON.parse(readFileSync(join(site,'arcade/reference-missions-v53.json')));
check(refs.length===12&&new Set(refs.map(m=>m.id)).size===12,'twelve distinct original mission references available as optional drafts');
const files=[];function walk(dir){for(const name of readdirSync(dir)){if(dir===site&&['integration-liaison-test','.git'].includes(name))continue;const path=join(dir,name);if(statSync(path).isDirectory())walk(path);else files.push(path)}}walk(site);
check(files.every(p=>!/[\\/](__qa|vendor|node_modules)[\\/]/.test(p)&&!p.endsWith('.wasm')),'deliverable site contains no fake accounts or QA engine');
const additions=['arcade/ll-config.js','arcade/ll-api.js','arcade/ll-sync.js','arcade/ll-bank.js','arcade/ll-profile.js','arcade/ll-hub-bridge.js','arcade/liaison-link/player.js','arcade/liaison-link/scoped-storage.js'];
for(const name of additions)new Script(readFileSync(join(site,name),'utf8'),{filename:name});
check(true,'all eight integration JavaScript files parse');
for(const name of ['arcade/index.html','arcade/bank.html','arcade/liaison-link/index.html','profile.html']){
 const html=readFileSync(join(site,name),'utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,m=>m.slice(0,m.indexOf('>')+1)+'</script>');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);check(ids.length===new Set(ids).size,'unique HTML identifiers: '+name);
 const paths=[...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(v=>!/^([a-z]+:|\/\/|#)/i.test(v));
 for(const relative of paths)if(!existsSync(resolve(dirname(join(site,name)),relative.split(/[?#]/)[0])))throw Error('Missing dependency '+name+' -> '+relative);
 check(true,'local script and style dependencies resolve: '+name);
}
const cfg=readFileSync(join(site,'psylab-config.js'),'utf8');
const configContext={window:{}};
new Script(cfg,{filename:'psylab-config.js'}).runInNewContext(configContext);
const publicConfig=configContext.window.PSYLAB_CONFIG||{},publicKey=publicConfig.publishableKey||publicConfig.anonKey||'';
const testRef=(publicConfig.url||'').match(/^https:\/\/([a-z0-9]{20})\.supabase\.co$/)?.[1];
let publicKeyValid=publicKey.startsWith('sb_publishable_');
if(!publicKeyValid&&publicKey.split('.').length===3){try{const claims=JSON.parse(Buffer.from(publicKey.split('.')[1],'base64url'));publicKeyValid=claims.role==='anon'&&claims.ref===testRef}catch{}}
check(publicConfig.environment==='test'&&((!publicConfig.url&&!publicKey)||(testRef&&testRef!=='wvtwnnxgdvvikfbgmmfk'&&publicKeyValid)),'test configuration is empty or uses a distinct Supabase project with a public key');
const profile=readFileSync(join(site,'profile.html'),'utf8');
check(profile.includes('profile-v68.js')&&profile.includes('arcade/ll-profile.js'),'original profile behavior and additive Liaison card both present');
writeFileSync(new URL('./static-results.json',import.meta.url),JSON.stringify({passed:checks.length,failed:0,scope:'Source preservation, original game integrity, new dependencies and syntax; not end-to-end testing of other modules',siteFiles:files.length,unchangedOriginalFiles:unchanged,changedExistingFiles:[...changed],checks},null,2));
