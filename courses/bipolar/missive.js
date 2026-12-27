/* Approved letter/folder presentation. Original clinical nodes and grading stay in place. */
(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)];
const patients={cas:{name:'M. K.',number:'01',ordinal:'Premier',count:20},cas2:{name:'Mme A.',number:'02',ordinal:'Deuxième',count:15},cas3:{name:'Mme S.',number:'03',ordinal:'Troisième',count:15}};
let nav,cover=null,ready=false;
const quill='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M15 51C20 24 31 13 52 11c0 19-12 35-31 33M12 55l34-35M23 43l-1-13M30 35l12 1" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function urlCover(id,push){const u=new URL(location.href);u.searchParams.delete('mission');if(id)u.searchParams.set('cover',id);else u.searchParams.delete('cover');history[push?'pushState':'replaceState']({cover:id},'',u.pathname+u.search)}
function showIntro(push=true){cover=null;nav.home(false);urlCover(null,push);refresh(nav.getState());window.scrollTo({top:0,behavior:'instant'})}
function showCover(id,push=true){if(!patients[id])return;cover=id;nav.home(false);urlCover(id,push);refresh(nav.getState());$('#cabDrawer').close();window.scrollTo({top:0,behavior:'instant'})}
function openCover(){const id=cover||'cas';cover=null;nav.openMission(id);const u=new URL(location.href);u.searchParams.delete('cover');history.replaceState({mission:id},'',u.pathname+u.search)}
function makeHome(){
 const intro=$('.hero p')?.textContent||'';
 const hub=$('#bl56Hub');
 const original=$('#cabIntroOriginal');
 hub.innerHTML=`<section id="msfInvitation" class="msf-invitation" aria-label="Missive de bienvenue"><div class="msf-envelope-back" aria-hidden="true"></div><article class="msf-letter"><header>À l’attention du résident</header><h1>Bienvenue dans BipolarLab</h1><p class="msf-letter-rule">Repérer. Reconnaître. Distinguer.<br class="msf-small-break"> Décrire. Définir.</p><p class="msf-intro-original"></p><ul class="msf-levels"><li><strong>N1</strong> · Psychopathologie descriptive</li><li><strong>N2</strong> · Raisonnement diagnostique</li><li><strong>N3</strong> · Prise en charge — à venir</li></ul><p class="msf-signature">Dr Axone</p><div class="msf-letter-actions"><button class="cab-button" data-msf-cover="cas">Ouvrir mon premier dossier →</button><button class="msf-text-button" data-cab-go="resume">Reprendre mon parcours</button></div><span class="msf-letter-fold" aria-hidden="true"></span></article><div class="msf-envelope-left" aria-hidden="true"></div><div class="msf-envelope-right" aria-hidden="true"></div><div class="msf-envelope-bottom" aria-hidden="true"></div><div class="msf-wax" aria-hidden="true">${quill}</div></section>
 <section id="msfArchive" class="msf-archive" aria-label="Dossiers cliniques" hidden><div class="msf-stack"><div id="msfOtherPatients" class="msf-other-patients"></div><div class="msf-cover-sheets" aria-hidden="true"></div><article class="msf-folder-cover"><div class="msf-cover-tab" id="msfCoverTab">DOSSIER 01</div><span class="msf-paperclip" aria-hidden="true"></span><span class="msf-elastic" aria-hidden="true"></span><div class="msf-cover-label"><h1 id="msfPatientName">M. K.</h1><p id="msfPatientSubtitle">Premier dossier clinique</p><hr><p id="msfPatientCount">20 séquences</p><span class="msf-level-stamp">NIVEAU 1</span></div><p class="msf-cover-method">Observer → Discriminer → Rédiger</p><button class="cab-button msf-cover-open" id="msfOpenCover">Ouvrir le dossier →</button></article></div><div class="msf-cover-links"><button class="msf-text-button" data-msf-intro>Relire la missive</button><button class="msf-text-button" data-msf-course>Tout le parcours</button></div></section>
 <section class="msf-home-resources"><details id="msfFullIntro"><summary>La philosophie et les objectifs de BipolarLab</summary><div id="msfIntroContent"></div></details><div class="msf-home-tools"><button class="msf-text-button" data-cab-go="pretest">Me situer · calibration</button><button class="msf-text-button" data-cab-go="mission">Carte de maîtrise</button><button class="msf-text-button" data-cab-go="eci">Épreuve intégrative</button><button class="msf-text-button" data-cab-go="n2-dashboard">Raisonnement diagnostique · N2</button><button class="msf-text-button" data-cab-go="glossaire">Les 50 notions</button></div></section>`;
 $('.msf-intro-original').textContent=intro;
 if(original)$('#msfIntroContent').append(original);
 $('#msfOpenCover').addEventListener('click',openCover);
}
function makeFolders(){all('.case-card').forEach(card=>{
 const left=document.createElement('div');left.className='msf-sheet msf-interview';
 const right=document.createElement('div');right.className='msf-sheet msf-response';
 const head=$('.card-head',card),scene=$('.clinical-scene',card),path=$('.cab-case-path',card);
 left.append(head,scene);
 for(const selector of ['.ask',':scope>.choice-grid',':scope>.micro-feedback','.nuance-box','.cab-open-fiche']){const node=$(selector,card);if(node)right.append(node)}
 card.insertBefore(left,$('.unlock',card));left.after(right);
 const tabs=document.createElement('div');tabs.className='msf-folder-tabs';tabs.setAttribute('aria-label','Feuillets du dossier');tabs.innerHTML='<div><button type="button" data-msf-tab="interview">Entretien</button><button type="button" data-msf-tab="answer">Ma réponse</button><button type="button" data-msf-tab="fiche" disabled>Fiche</button></div><span class="msf-file-index"></span>';
 card.prepend(tabs);
 card.insertAdjacentHTML('afterbegin','<span class="msf-fastener" aria-hidden="true"></span>');
 const foot=document.createElement('footer');foot.className='msf-folder-foot';foot.append(path);foot.insertAdjacentHTML('beforeend','<button class="cab-button" type="button" data-msf-next>Continuer →</button>');card.append(foot);
 const codex=$('.codex',card);codex.insertAdjacentHTML('afterbegin','<span class="msf-paperclip" aria-hidden="true"></span>');
 const legend=document.createElement('div');legend.className='msf-mastery-key';legend.innerHTML='<p>Les termes changent de couleur avec leur maîtrise.</p><ul aria-label="Niveaux de maîtrise"><li><i data-level="0"></i>À travailler</li><li><i data-level="1"></i>Repéré</li><li><i data-level="2"></i>Discriminé</li><li><i data-level="3"></i>Duel réussi</li><li><i data-level="4"></i>Restitué</li></ul>';$('.codex-grid',card).after(legend);
})}
function refresh(s){if(!ready||!s)return;
 if(s.current){cover=null;document.body.dataset.msfView='work';if($('#cabMentor').parentElement!==document.body)document.body.append($('#cabMentor'))}else{document.body.dataset.msfView=cover?'cover':'intro';if($('#cabMentor').parentElement!==$('#bl56Hub'))$('#bl56Hub').insertBefore($('#cabMentor'),$('.msf-home-resources'))}
 $('#msfInvitation').hidden=!!cover;$('#msfArchive').hidden=!cover;
 if(cover){const p=patients[cover];$('#msfPatientName').textContent=p.name;$('#msfPatientSubtitle').textContent=p.ordinal+' dossier clinique';$('#msfPatientCount').textContent=p.count+' séquences';$('#msfCoverTab').textContent='DOSSIER '+p.number;
  const other=Object.entries(patients).filter(([id])=>id!==cover);const key=other.map(([id])=>id).join(':');if($('#msfOtherPatients').dataset.key!==key){$('#msfOtherPatients').dataset.key=key;$('#msfOtherPatients').innerHTML=other.map(([id,x])=>`<button type="button" data-msf-cover="${id}" aria-label="Choisir le dossier de ${x.name}"><span>${x.name}</span></button>`).join('')}
 }
 const card=$('.case-card.bl56-step-active');if(card&&patients[s.current]){const p=patients[s.current],book=card.classList.contains('cab-book-open'),unlocked=!!$('.unlock.show',card),nuance=!!$('.nuance-box.show',card);
  if(card.dataset.msfLastBook!==String(book)){card.dataset.msfLastBook=String(book);if(book)requestAnimationFrame(()=>card.scrollIntoView({block:'start',behavior:'auto'}))}
  $('.msf-file-index',card).textContent=p.name+' · '+String(s.step+1).padStart(2,'0')+' / '+s.count;
  const sheetButton=$('[data-msf-tab="fiche"]',card);sheetButton.disabled=!unlocked;
  for(const b of all('[data-msf-tab]',card))b.setAttribute('aria-current',String(book?b.dataset.msfTab==='fiche':b.dataset.msfTab===(nuance?'answer':'interview')));
  $('[data-msf-next]',card).textContent=book?'Poursuivre le dossier →':'Continuer →';
 }
}
function init(){nav=window.BipolarNavigator;if(!nav)return;document.body.classList.add('msf');makeHome();makeFolders();
 // The original tutor calls this after each correction and on native navigation.
 window.BipolarMissive={refresh};ready=true;
 document.addEventListener('click',e=>{
  const coverButton=e.target.closest('[data-msf-cover]');if(coverButton){e.preventDefault();e.stopImmediatePropagation();showCover(coverButton.dataset.msfCover);return}
  const go=e.target.closest('[data-cab-go]');if(go&&patients[go.dataset.cabGo]){e.preventDefault();e.stopImmediatePropagation();showCover(go.dataset.cabGo);return}
  if(e.target.closest('[data-msf-intro],[data-cab-home],[data-cab-go="home"]')){e.preventDefault();e.stopImmediatePropagation();showIntro();return}
  if(e.target.closest('[data-msf-course]')){$('#cabMenu').click();return}
  if(e.target.closest('#bl56Back')&&patients[nav.getState().current]){e.preventDefault();e.stopImmediatePropagation();showCover(nav.getState().current);return}
  if(e.target.closest('[data-msf-next]')){$('#bl56Next').click();return}
  const tab=e.target.closest('[data-msf-tab]');if(tab){const card=tab.closest('.case-card');if(tab.dataset.msfTab==='fiche'){if(!$('.unlock.show',card))return;$('.cab-open-fiche',card).click();card.scrollIntoView({block:'start',behavior:'auto'})}else{if(card.classList.contains('cab-book-open'))$('.cab-return-question',card).click();const sheet=$(tab.dataset.msfTab==='answer'?'.msf-response':'.msf-interview',card);sheet.scrollIntoView({block:'nearest',behavior:'auto'})}refresh(nav.getState())}
 },true);
 window.addEventListener('popstate',()=>{const params=new URLSearchParams(location.search);cover=params.has('mission')?null:(patients[params.get('cover')]?params.get('cover'):null);refresh(nav.getState())});
 const initial=new URLSearchParams(location.search).get('cover');if(patients[initial]&&!nav.getState().current)showCover(initial,false);else refresh(nav.getState());
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
