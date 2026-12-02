const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
// fond : réseau léger, un nœud détaché
(()=>{const c=$('#bg'),x=c.getContext('2d');let W,H,P=[],m={x:-999,y:-999},a=0,on=true;
const rs=()=>{W=c.width=innerWidth;H=c.height=innerHeight;P=Array.from({length:Math.min(45,W*H/32000|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3}))};
addEventListener('resize',rs);addEventListener('mousemove',e=>{m.x=e.clientX;m.y=e.clientY});document.addEventListener('visibilitychange',()=>{on=!document.hidden;if(on)t()});rs();
function t(){if(!on)return;x.clearRect(0,0,W,H);
P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);if(d<110&&d>0){p.x+=dx/d;p.y+=dy/d}});
x.lineWidth=1;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<130){x.strokeStyle=`rgba(45,212,191,${.15*(1-d/130)})`;x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke()}}
x.fillStyle='rgba(56,189,248,.5)';P.forEach(p=>{x.beginPath();x.arc(p.x,p.y,2,0,7);x.fill()});
a+=.02;x.setLineDash([4,4]);x.strokeStyle='rgba(251,113,133,.8)';x.beginPath();x.arc(W*.9+Math.cos(a)*12,H*.18+Math.sin(a*1.3)*9,9,0,7);x.stroke();x.setLineDash([]);
if(!reduce)requestAnimationFrame(t)}t()})();
// animations rejouées à chaque ouverture d'onglet
const cnt=el=>{const to=+el.dataset.n,s=el.dataset.s||'',t0=performance.now();if(reduce){el.textContent=to.toLocaleString('fr-FR')+s;return}(function f(t){const k=Math.min(1,(t-t0)/1100);el.textContent=Math.round(to*(1-Math.pow(1-k,3))).toLocaleString('fr-FR')+s;if(k<1)requestAnimationFrame(f)})(t0)};
function play(root){$$('[data-n]',root).forEach(cnt);
$$('.arc,.rg',root).forEach(a=>{a.style.transition='none';a.setAttribute('stroke-dasharray','0 999')});
$$('[data-w]',root).forEach(b=>{b.style.transition='none';b.style.width='0'});
requestAnimationFrame(()=>requestAnimationFrame(()=>{$$('.arc,.rg',root).forEach(a=>{a.style.transition='';a.setAttribute('stroke-dasharray',a.dataset.d)});$$('[data-w]',root).forEach(b=>{b.style.transition='';b.style.width=b.dataset.w+'%'})}))}
// onglets
const tabs=$$('.tabs button'),panels=$$('.panel');
function show(id,push){const p=$('#p-'+id)||panels[0];id=p.id.slice(2);tabs.forEach(b=>b.classList.toggle('on',b.dataset.t===id));panels.forEach(q=>q.classList.toggle('on',q===p));scrollTo({top:0});if(push)history.replaceState(null,'','#'+id);play(p);if(id==='resume')story()}
tabs.forEach(b=>b.onclick=()=>show(b.dataset.t,1));
// sous-onglets (tâches)
$$('.sub button').forEach(b=>b.onclick=()=>{const g=b.parentElement;$$('button',g).forEach(x=>x.classList.toggle('on',x===b));$$('.subp').forEach(p=>p.classList.toggle('on',p.id==='s-'+b.dataset.s))});
// résumé animé : machine à écrire + rotation des constats
let tw=0,rot=0;
function story(){const el=$('#type');if(!el)return;clearTimeout(tw);const lines=JSON.parse(el.dataset.l);let i=0,j=0,del=false;
(function k(){const s=lines[i];if(reduce){el.textContent=s;return}
el.textContent=s.slice(0,j);if(!del&&j<s.length){j++;tw=setTimeout(k,28)}else if(!del){del=true;tw=setTimeout(k,2200)}else if(j>0){j-=2;if(j<0)j=0;tw=setTimeout(k,10)}else{del=false;i=(i+1)%lines.length;tw=setTimeout(k,250)}})();
const its=$$('.find .it'),ds=$$('.dots i');clearInterval(rot);let n=0;const go=()=>{its.forEach((q,z)=>q.classList.toggle('on',z===n));ds.forEach((q,z)=>q.classList.toggle('on',z===n));n=(n+1)%its.length};go();if(!reduce)rot=setInterval(go,4200)}
// cases à cocher (cet appareil)
$$('.task input').forEach(c=>{let v=0;try{v=localStorage.getItem('ob_'+c.dataset.k)}catch(e){}if(v==='1'){c.checked=true;c.closest('.task').classList.add('done')}
c.onchange=()=>{c.closest('.task').classList.toggle('done',c.checked);try{localStorage.setItem('ob_'+c.dataset.k,c.checked?'1':'0')}catch(e){}}});
// tableau : filtre + recherche
const rows=$$('#t tbody tr'),f=$('#f'),q=$('#q');let cur='Tous';
const ap=()=>{const s=q.value.toLowerCase();rows.forEach(r=>r.style.display=((cur==='Tous'||r.dataset.m===cur)&&r.textContent.toLowerCase().includes(s))?'':'none')};
['Tous',...new Set(rows.map(r=>r.dataset.m))].forEach((m,i)=>{const b=document.createElement('button');b.textContent=m;if(!i)b.className='on';b.onclick=()=>{$$('button',f).forEach(x=>x.className='');b.className='on';cur=m;ap()};f.insertBefore(b,q)});q.oninput=ap;
// tilt léger
$$('.tilt').forEach(c=>{c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;c.style.transform=`perspective(700px) rotateY(${px*6}deg) rotateX(${-py*6}deg)`});c.addEventListener('mouseleave',()=>c.style.transform='')});
show(location.hash.slice(1)||'resume');
// ---- listes À faire / Historique : filtres par personne, séance, regroupement ----
(()=>{const OB=window.OB;if(!OB)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const codeRe=new RegExp('\\b('+Object.keys(OB.codes).filter(k=>OB.codes[k]).join('|').replace(/\./g,'\\.')+')\\b','g');
window.linkify=t=>esc(t).replace(codeRe,(m)=>`<a href="${esc(OB.codes[m])}" target="_blank" rel="noopener" class="cl">${m}</a>`);
const fr=d=>{if(!d)return'';const m=d.match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/);return m?`${m[3]}/${m[2]}${m[4]?' '+m[4]:''}`:d};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'],MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const dayLabel=d=>{if(!d)return'Date non renseignée';const m=d.slice(0,10).split('-').map(Number);const dt=new Date(m[0],m[1]-1,m[2]);return `${JOURS[dt.getDay()]} ${m[2]} ${MOIS[m[1]-1]} ${m[0]}`};
const person=p=>`<span class="pt" style="--c:${OB.col[p]||'#94a3b8'}">${esc(p)}</span>`;
const chip=s=>`<span class="chip ${s==='À faire'?'ko':s==='Préparé'?'info':s==='Fait'?'ok':'warn'}">${esc(s)}</span>`;
const who=x=>x.m.length?x.m:(x.team?['Équipe']:[x.q]);
function vis(x,w,pid){if(pid==='open'&&(x.st==='Fait'||x.t==='h'))return false;if(pid==='done'&&x.st!=='Fait')return false;if(w==='Tous')return true;return x.m.includes(w)||(x.team&&!x.m.length)}
function row(x){const ps=who(x).map(person).join('');const dt=x.st==='Fait'&&x.f?`<span class="dt">${fr(x.f)}</span>`:'';const note=x.t==='h'?'':x.r;
 return `<div class="task go${x.st==='Fait'?' done':''}" data-o="${x.t==='h'?'h:'+x.k.slice(1):x.t+':'+x.k}"><div><div class="tt"><span class="tag">${esc(x.s)}</span>${ps}${dt}${esc(x.a)}</div>${note?`<small>${window.linkify(note.length>170?note.slice(0,170)+'…':note)}</small>`:''}</div>${chip(x.st)}</div>`}
function render(f){const pid=f.dataset.pid,st=f._s||(f._s={w:'Tous',s:'Toutes',g:'s'});
 const base=OB.items.filter(x=>vis(x,st.w,pid)),all=OB.items.filter(x=>(pid==='open'?x.t!=='h':true)&&(st.w==='Tous'||x.m.includes(st.w)||(x.team&&!x.m.length)));
 const chips=['Toutes',...OB.seances].map(s=>{const tot=all.filter(x=>s==='Toutes'||x.s===s),dn=tot.filter(x=>x.st==='Fait').length;if(s!=='Toutes'&&!tot.length)return'';
  const lab=pid==='open'?`${tot.length-dn}`:`${dn}`;return `<button data-s="${esc(s)}" class="${st.s===s?'on':''}">${esc(s)} <b>${lab}</b>${tot.length?`<i style="--p:${Math.round(dn/tot.length*100)}%"></i>`:''}</button>`}).join('');
 f.querySelector('[data-chips]').innerHTML=chips;
 const items=base.filter(x=>st.s==='Toutes'||x.s===st.s);
 const key=st.g==='s'?x=>x.s:st.g==='d'?x=>x.f?x.f.slice(0,10):'':x=>who(x)[0];
 const groups=new Map();items.forEach(x=>{const k=key(x);(groups.get(k)||groups.set(k,[]).get(k)).push(x)});
 let ks=[...groups.keys()];if(st.g==='s')ks.sort((a,b)=>OB.seances.indexOf(a)-OB.seances.indexOf(b));else if(st.g==='d')ks.sort().reverse();
 const lab=k=>st.g==='d'?dayLabel(k):k;
 let h='';ks.forEach(k=>{let its=groups.get(k);if(pid==='done')its=its.slice().sort((a,b)=>(b.f||'').localeCompare(a.f||''));
  h+=`<div class="gh">${esc(lab(k))} <span>${its.length}</span></div>`+its.map(row).join('')});
 f.querySelector('[data-lst]').innerHTML=h||`<div class="empty">${pid==='open'?'Plus rien à faire pour ce filtre.':'Rien de fait pour ce filtre.'}</div>`;
 const n=items.length;f.querySelector('[data-cnt]').textContent=pid==='open'?`${n} à faire`:`${n} élément${n>1?'s':''} fait${n>1?'s':''}`;
 let L=f.querySelector('.drv');if(L)L.remove();
 if(st.w!=='Tous'){const ls=(OB.liens||[]).filter(l=>l.personne===st.w||l.personne==='Tous');if(ls.length){L=document.createElement('div');L.className='card drv';L.innerHTML=`<strong>Liens Drive utiles pour ${esc(st.w)}</strong><div class="lk">`+ls.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')+'</div>';f.appendChild(L)}}}
document.querySelectorAll('.flt').forEach(f=>{render(f);
 f.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const st=f._s;
  if(b.dataset.p){st.w=b.dataset.p;st.s='Toutes';f.querySelectorAll('.sub button').forEach(x=>x.classList.toggle('on',x===b))}
  else if(b.dataset.s)st.s=b.dataset.s;
  else if(b.dataset.g){st.g=b.dataset.g;f.querySelectorAll('.grp button').forEach(x=>x.classList.toggle('on',x===b))}
  else return;render(f)})});
})();
// ---- fiches détaillées : tout est cliquable ----
(()=>{const OB=window.OB;if(!OB)return;const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dr=document.createElement('div');dr.id='dr';dr.innerHTML='<div class="drb"></div><aside class="drp" role="dialog" aria-modal="true" aria-label="Détail"><button class="drx" aria-label="Fermer">×</button><div class="drc"></div></aside>';document.body.appendChild(dr);
const close=()=>dr.classList.remove('on');dr.querySelector('.drb').onclick=close;dr.querySelector('.drx').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const L={};const row=(k,v)=>v?`<div class="df"><span>${k}</span><div>${v}</div></div>`:'';
const chip=s=>`<span class="chip ${s==='À faire'?'ko':s==='Préparé'?'info':s==='Fait'?'ok':'warn'}">${esc(s)}</span>`;
const stOf=o=>o.st;
const fr=d=>{if(!d)return'';const m=d.match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/);return m?`${m[3]}/${m[2]}/${m[1]}${m[4]?' à '+m[4]:''}`:d};
const dossier=s=>OB.sea[s]?`<a href="${esc(OB.sea[s])}" target="_blank" rel="noopener">Dossier Drive de la séance ${esc(s.replace('S',''))}</a>`:'';
function open(h){dr.querySelector('.drc').innerHTML=h;dr.classList.add('on');dr.querySelector('.drp').scrollTop=0}
function plan(k){const p=OB.items.find(x=>x.k===k);if(!p)return;const s=p.st;
 open(`<small class="drk">${esc(p.s)}${p.c?' · '+esc(p.c)+' min':''}</small><h3>${esc(p.a)}</h3>${chip(s)}`+row('Qui',esc(p.q))+row('Production attendue',esc(p.pr))+row('Point de départ',esc(p.d))+row('Critère de fin',esc(p.cr))+row('Résultat constaté',linkify(p.r))+(s==='Fait'?row('Fait le',fr(p.f)||'date non renseignée'):'')+row('Dossier',dossier(p.s)))}
function extra(k){const x=OB.items.find(y=>y.k===k);if(!x)return;open(`<small class="drk">Tâche ajoutée · ${esc(x.q)}</small><h3>${esc(x.a)}</h3>${chip(x.st)}`+row('Note',linkify(x.r))+(x.st==='Fait'?row('Fait le',fr(x.f)):''))}
function seance(s){const rs=OB.items.filter(p=>p.s===s&&p.t==='p');open(`<small class="drk">Avancement</small><h3>${esc(s)} · ${rs.filter(p=>p.st==='Fait').length}/${rs.length} faites</h3>`+row('Dossier',dossier(s))+`<div class="drl">`+rs.map(p=>`<div class="drr go" data-o="p:${p.k}">${chip(p.st)}<div><b>${esc(p.q)}</b> ${esc(p.a)}</div></div>`).join('')+`</div>`)}
function src(t){const r=OB.src.find(x=>x.titre===t);if(!r)return;open(`<small class="drk">${esc(r.type)} · ${esc(r.theme)}</small><h3>${esc(r.titre)}</h3>`+row('Auteurs',esc(r.auteurs))+row('Année',esc(r.annee))+row('Publié par le projet',r.publication_projet==='oui'?'Oui':'Non')+row('Lecture',esc(r.lecture))+row('Référent',esc(r.referent))+(r.url?row('Lien',`<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.url)}</a>`):''))}
function conf(c){const r=OB.conf.find(x=>x.controle===c);if(!r)return;const rel=OB.items.filter(p=>p.t==='p'&&p.r.toLowerCase().includes(c.toLowerCase().split(' ')[0])).slice(0,4);
 open(`<small class="drk">Contrôle de conformité</small><h3>${esc(r.controle)}</h3><span class="chip ${({'Présent':'ok','Partiel':'warn','Absent':'ko','Ouvert':'ko','Constat':'info'})[r.statut]||'info'}">${esc(r.statut)}</span>`+row('Constat',esc(r.constat))+row('Source',linkify(r.source))+row('Référent',esc(r.referent))+(rel.length?row('Actions liées',rel.map(p=>`<a href="#" class="go" data-o="p:${p.k}">${esc(p.s)} · ${esc(p.a.slice(0,70))}</a>`).join('<br>')):''))}
function histo(i){const h=OB.items.find(x=>x.k==='h'+i);if(!h)return;open(`<small class="drk">Suivi · ${esc(h.r)}</small><h3>${esc(h.a)}</h3>`+row('Qui',esc(h.q))+row('Quand',fr(h.f)))}
function go(o){const [t,k]=[o.slice(0,o.indexOf(':')),o.slice(o.indexOf(':')+1)];({p:plan,x:extra,t:seance,s:src,c:conf,h:histo})[t]&&({p:plan,x:extra,t:seance,s:src,c:conf,h:histo})[t](k)}
document.addEventListener('click',e=>{
 if(e.target.closest('select,button,input,.drp .df a,.lk a'))return;
 const o=e.target.closest('[data-o]');if(o){e.preventDefault();go(o.dataset.o);return}
 const g=e.target.closest('[data-go]');if(g){const t=document.querySelector(`.tabs button[data-t="${g.dataset.go}"]`);if(t)t.click();return}
 const pe=e.target.closest('[data-person]');if(pe){const t=document.querySelector('.tabs button[data-t="afaire"]');t&&t.click();const b=document.querySelector(`.sub button[data-s="${pe.dataset.person}"]`);b&&b.click()}});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-o],[data-go],[data-person]')){e.preventDefault();e.target.click()}});
// rendre cliquables les éléments générés par les autres scripts
window.OBdetail={mark:()=>{document.querySelectorAll('[data-o],[data-go],[data-person]').forEach(x=>{x.tabIndex=0;x.setAttribute('role','button')})}};
OBdetail.mark();new MutationObserver(OBdetail.mark).observe(document.body,{childList:true,subtree:true});
})();

// mise à jour automatique toutes les 5 minutes (contenu publié depuis l'Excel du Drive)
(()=>{const g=()=>{const m=document.querySelector('meta[name="gen"]');return m?m.content:''};const start=g();
setInterval(async()=>{try{const r=await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'});const t=await r.text();const m=t.match(/<meta name="gen" content="([^"]*)"/);if(m&&m[1]!==start)location.reload()}catch(e){}},300000)})();

(function(){const pf=document.querySelector('.pf');if(!pf)return;
 pf.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=b.dataset.pp;
  pf.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  document.querySelectorAll('.pc').forEach(c=>{const w=c.dataset.who;c.style.display=(n==='Tous'||w.includes(n)||/Tous|Chacun/.test(w))?'':'none'});
  document.querySelectorAll('.ph').forEach(h=>{let el=h.nextElementSibling,any=false;while(el&&!el.classList.contains('ph')){if(el.style.display!=='none')any=true;el=el.nextElementSibling}h.style.display=any?'':'none'})})})();
