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
// ---- tâches dynamiques + synchronisation Excel ----
(()=>{const OB=window.OB;if(!OB)return;const OKS=['Fait','En cours','À faire','Préparé'];
const K='ob_st2';let ov={};try{ov=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(ov))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const st=(o)=>ov[o.k]||o.st;
const chip=s=>s==='À faire'?'ko':s==='Préparé'?'info':s==='Fait'?'ok':'warn';
function counts(){const c={'Fait':0,'En cours':0,'À faire':0,'Préparé':0};OB.plan.forEach(p=>{c[st(p)]=(c[st(p)]||0)+1});return c}
function row(o,tag,title,note,link){const s=st(o);const opts=['À faire','En cours','Fait'].map(x=>`<option${x===s?' selected':''}>${x}</option>`).join('');
return `<div class="task go${s==='Fait'?' done':''}" data-o="${o.k[0]==='x'?'x':'p'}:${o.k}"><div><div class="tt"><span class="tag">${esc(tag)}</span>${esc(title)}</div><small>${esc(note||'')}${link?` · <a href="${esc(link)}" target="_blank" rel="noopener" style="color:var(--sky)">dossier de la séance</a>`:''}</small></div><select class="stsel ${chip(s)}" data-k="${o.k}" aria-label="Statut">${opts}</select></div>`}
function visible(o,m){if(o.p!==undefined)return o.p===m;if(m==='Tous')return o.team&&!o.m.length;return o.m.includes(m)||(o.team&&!o.m.length)}
function render(){
 let open=0;
 document.querySelectorAll('.subp').forEach(sp=>{const m=sp.dataset.p;let h='',n=0;
  OB.plan.forEach(p=>{if(!visible(p,m))return;const s=st(p);if(s==='Fait'&&!ov[p.k])return;const own=p.m.includes(m);h+=row(p,p.s+(own||m==='Tous'?'':' · équipe'),p.a,p.r,OB.sea[p.s]);if(s!=='Fait')n++});
  OB.extra.forEach(x=>{if(!visible(x,m))return;const s=st(x);if(s==='Fait'&&!ov[x.k])return;h+=row(x,'ajout',x.t,x.n);if(s!=='Fait')n++});
  sp.querySelector('.tb').innerHTML=h||'<small>Rien d\'ouvert.</small>';sp.querySelector('.cn').textContent=`(${n} à traiter)`});
 OB.plan.forEach(p=>{if(st(p)!=='Fait')open++});OB.extra.forEach(x=>{if(st(x)!=='Fait')open++});
 const tb=document.querySelector('.tabs button[data-t="afaire"]');if(tb)tb.textContent=`À faire (${open})`;
 const c=counts(),na=OB.plan.length,pct=Math.round(c['Fait']/na*100);
 const kp=document.getElementById('k-pct');if(kp){kp.dataset.n=pct;kp.textContent=pct+'%'}
 const ks=document.getElementById('k-pcts');if(ks)ks.textContent=`du plan réalisé (${c['Fait']} actions sur ${na})`;
 document.querySelectorAll('.tr').forEach(t=>{const s=t.dataset.s,rs=OB.plan.filter(p=>p.s===s),T=rs.length,n=k=>rs.filter(p=>st(p)===k).length;
  const w=[['f','Fait'],['p','Préparé'],['c','En cours'],['t','À faire']];w.forEach(([cl,k])=>{const i=t.querySelector('i.'+cl);if(i){i.dataset.w=(n(k)/T*100).toFixed(1);i.style.width=i.dataset.w+'%'}});t.querySelector('b').textContent=`${n('Fait')}/${T}`});
 const ty=document.getElementById('type');if(ty){const l=JSON.parse(ty.dataset.l);l[1]=`${c['Fait']} actions faites, ${c['En cours']} en cours, ${c['À faire']} à faire.`+(c['Préparé']?` ${c['Préparé']} préparées.`:'');ty.dataset.l=JSON.stringify(l)}
}
document.addEventListener('change',e=>{const s=e.target.closest('.stsel');if(!s)return;const k=s.dataset.k,o=OB.plan.find(p=>p.k===k)||OB.extra.find(x=>x.k===k);ov[k]=s.value;if(o&&o.st===s.value)delete ov[k];save();render();msg('Statut modifié sur cet appareil. Exportez l\'Excel pour le conserver.')});
function msg(t){const m=document.getElementById('xl-msg');if(m)m.textContent=t}
function lib(){return window.XLSX?Promise.resolve():new Promise((ok,ko)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js';s.onload=ok;s.onerror=()=>ko(new Error('Bibliothèque Excel non chargée'));document.head.appendChild(s)})}
const norm=s=>String(s||'').trim();
function stat(v){v=norm(v);const m=OKS.find(x=>x.toLowerCase()===v.toLowerCase());return m||null}
document.getElementById('xl-in').onclick=()=>document.getElementById('xl-file').click();
document.getElementById('xl-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{await lib();const wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
 let nP=0,nX=0,added=0;const P=wb.Sheets['Plan'],X=wb.Sheets['Tâches'];
 if(P)XLSX.utils.sheet_to_json(P,{defval:''}).forEach(r=>{const o=OB.plan.find(p=>p.s===norm(r['Séance'])&&p.a.trim()===norm(r['Action concrète']));const s=stat(r['Statut']);if(o&&s){if(s!==o.st)ov[o.k]=s;else delete ov[o.k];nP++}});
 if(X)XLSX.utils.sheet_to_json(X,{defval:''}).forEach(r=>{const t=norm(r['Tâche']);if(!t)return;let o=OB.extra.find(x=>x.t.trim()===t&&x.p===norm(r['Personne']));const s=stat(r['Statut'])||'À faire';
  if(!o){o={k:'x'+OB.extra.length,p:norm(r['Personne'])||'Tous',t,st:'À faire',n:norm(r['Note'])};OB.extra.push(o);added++}if(s!==o.st)ov[o.k]=s;else delete ov[o.k];nX++});
 save();render();msg(`Import terminé : ${nP} actions du plan et ${nX} tâches lues${added?`, ${added} nouvelle(s)`:''}.`)}catch(err){msg('Import impossible : '+err.message)}e.target.value=''};
document.getElementById('xl-out').onclick=async()=>{try{await lib();const wb=XLSX.utils.book_new();
 const P=OB.plan.map(p=>({'Séance':p.s,'Créneau (min)':p.c,'Qui':p.q,'Action concrète':p.a,'Production':p.pr,'Statut':st(p),'Résultat constaté':p.r,'Fait le':st(p)==='Fait'?(p.f||''):''}));
 const X=OB.extra.map(x=>({'Personne':x.p,'Tâche':x.t,'Statut':st(x),'Note':x.n}));
 XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(P),'Plan');XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(X),'Tâches');
 XLSX.writeFile(wb,'plan_BeONE_statuts.xlsx');msg('Fichier exporté. Pour publier ces statuts, déposez-le dans data/plan.xlsx du dépôt.')}catch(err){msg('Export impossible : '+err.message)}};
document.getElementById('xl-reset').onclick=()=>{ov={};save();render();msg('Retour à la version publiée.')};
render();
})();

// mise à jour automatique toutes les 5 minutes (contenu publié depuis l'Excel)
(()=>{const g=()=>{const m=document.querySelector('meta[name="gen"]');return m?m.content:''};const start=g();
const note=t=>{const m=document.getElementById('xl-msg');if(m)m.textContent=t};
setInterval(async()=>{try{const r=await fetch(location.pathname+'?t='+Date.now(),{cache:'no-store'});const t=await r.text();const m=t.match(/<meta name="gen" content="([^"]*)"/);
 if(m&&m[1]!==start){let loc=false;try{loc=Object.keys(JSON.parse(localStorage.getItem('ob_st2')||'{}')).length>0}catch(e){}
  if(loc)note('Une nouvelle version est publiée. Rechargez la page après avoir exporté vos changements.');else location.reload()}}catch(e){}},300000)})();
// ---- fiches détaillées : tout est cliquable ----
(()=>{const OB=window.OB;if(!OB)return;const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const dr=document.createElement('div');dr.id='dr';dr.innerHTML='<div class="drb"></div><aside class="drp" role="dialog" aria-modal="true" aria-label="Détail"><button class="drx" aria-label="Fermer">×</button><div class="drc"></div></aside>';document.body.appendChild(dr);
const close=()=>dr.classList.remove('on');dr.querySelector('.drb').onclick=close;dr.querySelector('.drx').onclick=close;addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const L={};const row=(k,v)=>v?`<div class="df"><span>${k}</span><div>${v}</div></div>`:'';
const chip=s=>`<span class="chip ${s==='À faire'?'ko':s==='Préparé'?'info':s==='Fait'?'ok':'warn'}">${esc(s)}</span>`;
const stOf=o=>{let ov={};try{ov=JSON.parse(localStorage.getItem('ob_st2')||'{}')}catch(e){}return ov[o.k]||o.st};
const fr=d=>{if(!d)return'';const m=d.match(/^(\d{4})-(\d\d)-(\d\d)(?: (\d\d:\d\d))?/);return m?`${m[3]}/${m[2]}/${m[1]}${m[4]?' à '+m[4]:''}`:d};
const dossier=s=>OB.sea[s]?`<a href="${esc(OB.sea[s])}" target="_blank" rel="noopener">Dossier Drive de la séance ${esc(s.replace('S',''))}</a>`:'';
function open(h){dr.querySelector('.drc').innerHTML=h;dr.classList.add('on');dr.querySelector('.drp').scrollTop=0}
function plan(k){const p=OB.plan.find(x=>x.k===k);if(!p)return;const s=stOf(p);
 open(`<small class="drk">${esc(p.s)}${p.c?' · '+esc(p.c)+' min':''}</small><h3>${esc(p.a)}</h3>${chip(s)}`+row('Qui',esc(p.q))+row('Production attendue',esc(p.pr))+row('Point de départ',esc(p.d))+row('Critère de fin',esc(p.cr))+row('Résultat constaté',esc(p.r))+(s==='Fait'?row('Fait le',fr(p.f)||'date non renseignée'):'')+row('Dossier',dossier(p.s)))}
function extra(k){const x=OB.extra.find(y=>y.k===k);if(!x)return;open(`<small class="drk">Tâche ajoutée · ${esc(x.p)}</small><h3>${esc(x.t)}</h3>${chip(stOf(x))}`+row('Note',esc(x.n)))}
function seance(s){const rs=OB.plan.filter(p=>p.s===s);open(`<small class="drk">Avancement</small><h3>${esc(s)}</h3>`+row('Dossier',dossier(s))+`<div class="drl">`+rs.map(p=>`<div class="drr go" data-o="p:${p.k}">${chip(stOf(p))}<div><b>${esc(p.q)}</b> ${esc(p.a)}</div></div>`).join('')+`</div>`)}
function src(t){const r=OB.src.find(x=>x.titre===t);if(!r)return;open(`<small class="drk">${esc(r.type)} · ${esc(r.theme)}</small><h3>${esc(r.titre)}</h3>`+row('Auteurs',esc(r.auteurs))+row('Année',esc(r.annee))+row('Publié par le projet',r.publication_projet==='oui'?'Oui':'Non')+row('Lecture',esc(r.lecture))+row('Référent',esc(r.referent)))}
function conf(c){const r=OB.conf.find(x=>x.controle===c);if(!r)return;const rel=OB.plan.filter(p=>p.r.toLowerCase().includes(c.toLowerCase().split(' ')[0])).slice(0,4);
 open(`<small class="drk">Contrôle de conformité</small><h3>${esc(r.controle)}</h3><span class="chip ${({'Présent':'ok','Partiel':'warn','Absent':'ko','Ouvert':'ko','Constat':'info'})[r.statut]||'info'}">${esc(r.statut)}</span>`+row('Constat',esc(r.constat))+row('Source',esc(r.source))+row('Référent',esc(r.referent))+(rel.length?row('Actions liées',rel.map(p=>`<a href="#" class="go" data-o="p:${p.k}">${esc(p.s)} · ${esc(p.a.slice(0,70))}</a>`).join('<br>')):''))}
function histo(i){const h=OB.hist[i];if(!h)return;open(`<small class="drk">Historique · ${esc(h.contexte)}</small><h3>${esc(h.fait)}</h3>`+row('Qui',esc(h.qui))+row('Quand',fr(h.quand)))}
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
