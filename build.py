#!/usr/bin/env python3
"""Reconstruit docs/index.html à partir de data/*.csv, static/style.css et static/app.js. Aucune dépendance externe."""
import csv, html, datetime, collections, pathlib, math, json, re
R = pathlib.Path(__file__).parent
def rd(n): return list(csv.DictReader(open(R/'data'/n, encoding='utf-8')))
hist = rd('historique.csv')
src, conf, plan, extra, liens = rd('sources.csv'), rd('conformite.csv'), rd('plan.csv'), rd('taches.csv'), rd('liens.csv')
def merge_xlsx():
    p = R/'data'/'plan.xlsx'
    if not p.exists(): return
    try: import openpyxl
    except ImportError: print('openpyxl absent : data/plan.xlsx ignoré'); return
    ok = ('Fait', 'En cours', 'À faire', 'Préparé')
    wb = openpyxl.load_workbook(p, data_only=True)
    def table(name):
        if name not in wb.sheetnames: return []
        rows = list(wb[name].iter_rows(values_only=True))
        if not rows: return []
        h = [str(c or '').strip() for c in rows[0]]
        return [{h[i]: ('' if v is None else str(v).strip()) for i, v in enumerate(r) if i < len(h)} for r in rows[1:] if any(r)]
    idx = {(r['seance'], r['action'].strip()): r for r in plan}
    for t in table('Plan'):
        r = idx.get((t.get('Séance', ''), t.get('Action concrète', '')))
        if r and t.get('Statut') in ok:
            r['statut'] = t['Statut']
            if t.get('Résultat constaté'): r['resultat'] = t['Résultat constaté']
            if t['Statut'] == 'Fait' and t.get('Fait le'): r['fait_le'] = t['Fait le'][:16]
            if t['Statut'] != 'Fait': r['fait_le'] = ''
    ex = {(r['personne'], r['tache'].strip()): r for r in extra}
    for t in table('Tâches'):
        k = (t.get('Personne', ''), t.get('Tâche', ''))
        if not k[1]: continue
        st = t.get('Statut') if t.get('Statut') in ok else 'À faire'
        if k in ex:
            ex[k]['statut'] = st; ex[k]['note'] = t.get('Note', ex[k]['note'])
            if st == 'Fait' and t.get('Fait le'): ex[k]['fait_le'] = t['Fait le'][:16]
        else: extra.append({'personne': k[0], 'tache': k[1], 'statut': st, 'note': t.get('Note', '')})
merge_xlsx()
try:
    from zoneinfo import ZoneInfo
    NOW = datetime.datetime.now(ZoneInfo('Europe/Paris')).strftime('%Y-%m-%d %H:%M')
except Exception:
    NOW = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
_dp = R/'data'/'dates.json'
dates = json.loads(_dp.read_text(encoding='utf-8')) if _dp.exists() else {}
_old = json.dumps(dates, sort_keys=True)
for r in plan:
    k = 'p|' + r['seance'] + '|' + r['action'].strip()
    if r['statut'] == 'Fait':
        if not r.get('fait_le'): r['fait_le'] = dates.get(k) or NOW
        dates[k] = r['fait_le']
    else: dates.pop(k, None); r['fait_le'] = ''
for r in extra:
    k = 'x|' + r['personne'] + '|' + r['tache'].strip()
    if r['statut'] == 'Fait':
        if not r.get('fait_le'): r['fait_le'] = dates.get(k) or NOW
        dates[k] = r['fait_le']
    else: dates.pop(k, None); r['fait_le'] = ''
if json.dumps(dates, sort_keys=True) != _old: _dp.write_text(json.dumps(dates, ensure_ascii=False, indent=1, sort_keys=True), encoding='utf-8')
beone = {r['indicateur']: r for r in rd('beone.csv')}
e = html.escape

ROLES = {'Rémi': 'Architecte des données', 'Aziz': 'Data scientist', 'Alexis': 'Data steward et DPO',
         'Romane': 'Référente éthique', 'Lina': 'Coordinatrice scientifique'}
COL = {'Rémi': '#38bdf8', 'Aziz': '#2dd4bf', 'Alexis': '#fbbf24', 'Romane': '#fb7185', 'Lina': '#a78bfa'}
PAL = ['#2dd4bf', '#38bdf8', '#a78bfa', '#fbbf24', '#fb7185', '#34d399', '#f472b6', '#60a5fa', '#f59e0b', '#22d3ee', '#c084fc']
TEAM = ('Tous', 'Chacun', 'Chaque responsable')

# ---------- chiffres calculés ----------
n = len(src)
proj = sum(r['publication_projet'] == 'oui' for r in src)
ouverts = sum(r['statut'] in ('Absent', 'Ouvert') for r in conf)
th = collections.Counter(r['theme'] for r in src)
iso = int(beone['isolats']['valeur']); sl = int(beone['seuil_listeria']['valeur']); ss = int(beone['seuil_salmonella']['valeur'])
cmax = int(beone['score_congruence_max']['valeur'])
na = len(plan); fait = sum(r['statut'] == 'Fait' for r in plan); cours = sum(r['statut'] == 'En cours' for r in plan); afaire = sum(r['statut'] == 'À faire' for r in plan); prep = sum(r['statut'] == 'Préparé' for r in plan)
pct = round(fait / na * 100)

def who(qui):
    return [m for m in ROLES if re.search(m, qui)]

def donut(counter):
    tot = sum(counter.values()); C = 2 * math.pi * 70; off = 0; arcs = ''; leg = ''
    for i, (k, v) in enumerate(counter.most_common()):
        L = v / tot * C; c = PAL[i % len(PAL)]
        arcs += f'<circle class="arc" r="70" cx="100" cy="100" stroke="{c}" stroke-dasharray="0 999" data-d="{max(L-2,0.5):.1f} {C:.1f}" stroke-dashoffset="{-off:.1f}"><title>{e(k)} : {v}</title></circle>'
        leg += f'<li><i style="background:{c}"></i>{e(k)}<b>{v}</b></li>'
        off += L
    return f'<div class="donutw"><svg viewBox="0 0 200 200" class="donut"><circle r="70" cx="100" cy="100" fill="none" stroke="#0d1526" stroke-width="26"/>{arcs}<text x="100" y="98" text-anchor="middle" class="dn" data-n="{tot}">0</text><text x="100" y="118" text-anchor="middle" class="dl">sources</text></svg><ul class="leg">{leg}</ul></div>'

def ring(p, color, label, sub):
    C = 2 * math.pi * 42
    return f'<div class="ringw"><svg viewBox="0 0 100 100"><circle r="42" cx="50" cy="50" fill="none" stroke="#0d1526" stroke-width="9"/><circle class="rg" r="42" cx="50" cy="50" fill="none" stroke="{color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="0 999" data-d="{p/100*C:.1f} {C:.1f}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle" class="rn" data-n="{p}" data-s="%">0%</text></svg><div><b>{label}</b><span>{sub}</span></div></div>'

# ---------- RÉSUMÉ ----------
seances = list(dict.fromkeys(r['seance'] for r in plan))
tl = ''
for s in seances:
    rs = [r for r in plan if r['seance'] == s]; t = len(rs)
    f_, p_, c_, a_ = (sum(r['statut'] == k for r in rs) for k in ('Fait', 'Préparé', 'En cours', 'À faire'))
    tl += (f'<div class="tr go" data-o="t:{e(s)}" data-s="{e(s)}"><span>{e(s)}</span><div class="bb"><i class="f" data-w="{f_/t*100:.1f}"></i><i class="p" data-w="{p_/t*100:.1f}"></i><i class="c" data-w="{c_/t*100:.1f}"></i><i class="t" data-w="{a_/t*100:.1f}"></i></div><b>{f_}/{t}</b></div>')
lines = [f'{na} actions planifiées sur 6 séances, la préparation et la soutenance.',
         f'{fait} actions faites, {cours} en cours, {afaire} à faire.' + (f' {prep} préparées.' if prep else ''),
         f'{n} sources réunies dans notre bibliothèque Zotero.',
         f'{ouverts} points de conformité restent ouverts dans BeONE.',
         'Notre question : relier un cas humain à un aliment sans exposer personne.']
finds = ''; dots = ''
for r in [r for r in conf if r['statut'] in ('Absent', 'Ouvert')]:
    finds += f'<div class="it go" data-o="c:{e(r["controle"])}"><h4>{e(r["controle"])} ({e(r["statut"].lower())})</h4><p>{e(r["constat"])}</p><small style="color:var(--mut)">{e(r["source"])}</small></div>'
    dots += '<i></i>'
resume = f'''<div class="story"><div class="card"><div class="type" id="type" data-l='{json.dumps(lines, ensure_ascii=False)}'></div></div>
<div class="card"><strong>Ce que notre analyse a relevé</strong><div class="find" style="margin-top:12px">{finds}</div><div class="dots">{dots}</div></div></div>
<div class="grid k" style="margin-top:14px">
<div class="card kpi tilt go" data-go="histo"><b id="k-pct" data-n="{pct}" data-s="%">0%</b><span id="k-pcts">du plan réalisé ({fait} actions sur {na})</span></div>
<div class="card kpi tilt go" data-go="biblio"><b data-n="{n}">0</b><span>sources dans Zotero ({proj} issues du projet)</span></div>
<div class="card kpi tilt go" data-go="equipe"><b data-n="{len(ROLES)}">0</b><span>membres, cinq expertises</span></div>
<div class="card kpi r tilt go" data-go="conf"><b data-n="{ouverts}">0</b><span>points de conformité ouverts</span></div>
<div class="card kpi tilt go" data-go="beone"><b data-n="{iso}">0</b><span>isolats BeONE publiés</span></div></div>
<div class="card" style="margin-top:14px"><strong>Avancement par séance</strong><div class="lleg" style="margin:6px 0 12px"><span style="--c:#10b981">fait</span><span style="--c:#38bdf8">préparé</span><span style="--c:#fbbf24">en cours</span><span style="--c:#475569">à faire</span></div><div class="tl">{tl}</div></div>'''

# ---------- ÉQUIPE ----------
members = ''
for m in ROLES:
    mine = [r for r in plan if m in who(r['qui'])]
    f_ = sum(r['statut'] == 'Fait' for r in mine); c_ = sum(r['statut'] == 'En cours' for r in mine); t = len(mine)
    p = round(f_ / t * 100) if t else 0
    done = ''.join(f'<li>{e(r["seance"])} : {e(r["production"])}</li>' for r in mine if r['statut'] == 'Fait')
    s = [r for r in src if r['referent'] == m]
    members += (f'<div class="card mem tilt go" data-person="{m}" style="--c:{COL[m]}"><div class="av">{m[0]}</div><h3>{m}</h3><em>{ROLES[m]}</em>'
                f'<div class="mnum"><div><b data-n="{f_}">0</b><small>actions faites</small></div><div><b data-n="{c_}">0</b><small>en cours</small></div><div><b data-n="{len(s)}">0</b><small>sources suivies</small></div></div>'
                f'<div class="mbar"><i data-w="{p}"></i></div><ul class="done">{done}</ul></div>')
equipe = f'<p style="color:var(--mut);margin:6px 0 14px">Actions nominatives du plan (les actions « Tous » ne sont comptées pour personne). Sources suivies : répartition proposée, à valider.</p><div class="grid five">{members}</div>'

# ---------- BIBLIOTHÈQUE ----------
rows_s = ''.join(f'<tr class="go" data-o="s:{e(r["titre"])}" data-m="{e(r["referent"])}"><td>{e(r["titre"])}</td><td>{e(r["auteurs"])}</td><td>{e(r["annee"])}</td><td>{e(r["type"])}</td><td>{e(r["theme"])}</td><td>{"●" if r["publication_projet"]=="oui" else ""}</td><td><span class="dot" style="background:{COL.get(r["referent"],"#888")}"></span>{e(r["referent"])}</td></tr>' for r in src)
biblio = f'''<div class="grid two"><div class="card"><strong>Répartition par thème</strong><br><br>{donut(th)}</div>
<div class="card"><strong>Origine des sources</strong><div style="margin-top:16px;display:grid;gap:16px">{ring(round(proj/n*100), '#38bdf8', 'Issues du projet', f'{proj} sur {n} publiées par BeONE')}{ring(round(len(th)/12*100), '#2dd4bf', 'Thèmes couverts', f'{len(th)} thèmes dans la bibliothèque')}</div></div></div>
<div class="card" style="margin-top:14px"><div class="tools" id="f"><input id="q" placeholder="Rechercher une source…"></div><div class="tw" style="max-height:48vh;overflow:auto"><table id="t"><thead><tr><th>Titre</th><th>Auteurs</th><th>Année</th><th>Type</th><th>Thème</th><th>Projet</th><th>Référent proposé</th></tr></thead><tbody>{rows_s}</tbody></table></div></div>'''

# ---------- BEONE ----------
enas = ''.join(f'<span>{e(b.strip())}</span>' for b in beone['bioprojects_ena']['source'].split(',') if b.strip().startswith('PRJ'))
beone_p = f'''<div class="card flow"><svg viewBox="0 0 900 200">
<path class="dash" d="M122 90 H290 M410 90 H520 M640 90 H778" stroke="#38bdf8" stroke-width="3" fill="none"/>
<circle r="5" cy="90" fill="#2dd4bf"><animate attributeName="cx" values="125;775" dur="5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="5s" repeatCount="indefinite"/></circle>
<circle r="5" cy="90" fill="#a78bfa"><animate attributeName="cx" values="125;775" dur="5s" begin="2.5s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.9;1" dur="5s" begin="2.5s" repeatCount="indefinite"/></circle>
<g><circle cx="80" cy="90" r="42" fill="#16213b" stroke="#fb7185" stroke-width="2"/><text x="80" y="95" text-anchor="middle" style="font-size:12px">Cas humain</text><text class="s" x="80" y="156" text-anchor="middle">identité exclue</text></g>
<g><rect x="290" y="55" width="120" height="70" rx="16" fill="#16213b" stroke="#38bdf8" stroke-width="2"/><text x="350" y="86" text-anchor="middle">Isolat</text><text class="s" x="350" y="106" text-anchor="middle">lectures masquées</text></g>
<g><rect x="520" y="55" width="120" height="70" rx="16" fill="#16213b" stroke="#2dd4bf" stroke-width="2"/><text x="580" y="86" text-anchor="middle">Cluster</text><text class="s" x="580" y="106" text-anchor="middle">seuil allélique</text></g>
<g><circle cx="820" cy="90" r="42" fill="#16213b" stroke="#fbbf24" stroke-width="2"/><text x="820" y="86" text-anchor="middle" style="font-size:12px">Aliment</text><text x="820" y="102" text-anchor="middle" style="font-size:12px">élevage</text><text class="s" x="820" y="156" text-anchor="middle">exploitant non exposé</text></g>
<text class="s" x="450" y="190" text-anchor="middle">Schéma de lecture de notre question de recherche. Les points représentent les données qui circulent.</text></svg></div>
<div class="grid two" style="margin-top:14px"><div class="card"><strong>Seuils de différences alléliques pour regrouper deux isolats</strong>
<div class="scale"><i style="left:{sl/20*100}%;background:var(--teal)"></i><em style="left:{sl/20*100}%">Listeria : {sl}</em><i style="left:{ss/20*100}%;background:var(--sky)"></i><em style="left:{ss/20*100}%">Salmonella : {ss}</em><u style="left:0">0</u><u style="left:100%">20</u></div>
<small style="color:var(--mut)">Score de congruence de 0 à {cmax}. Licence {e(beone['licence_donnees']['valeur'])}.</small></div>
<div class="card"><strong>Dépôts publics ENA</strong><div class="tags" style="justify-content:flex-start;margin-top:12px;--c:#38bdf8">{enas}</div><br><b style="font-size:30px" data-n="{iso}">0</b> <span style="color:var(--mut)">isolats publiés</span></div></div>'''

# ---------- CONFORMITÉ ----------
chip = {'Présent': 'ok', 'Partiel': 'warn', 'Existe, non lu': 'warn', 'Absent': 'ko', 'Ouvert': 'ko', 'Constat': 'info'}
icon = {'ok': '✓', 'warn': '!', 'ko': '✕', 'info': 'i'}
LV = {'Présent': 100, 'Partiel': 55, 'Existe, non lu': 35, 'Constat': 70, 'Absent': 8, 'Ouvert': 8}
order = {'ko': 0, 'warn': 1, 'info': 2, 'ok': 3}
conf_sorted = sorted(conf, key=lambda r: order.get(chip.get(r['statut'], 'info'), 2))
cnt = collections.Counter(chip.get(r['statut'], 'info') for r in conf)
seg = ''.join(f'<i class="{k}" data-w="{cnt[k] / len(conf) * 100:.1f}"></i>' for k in ('ok', 'info', 'warn', 'ko'))
lab = {'ok': 'couvert', 'info': 'constat', 'warn': 'partiel ou non lu', 'ko': 'ouvert ou absent'}
legend = ''.join(f'<span class="{k}"><b>{cnt[k]}</b> {lab[k]}</span>' for k in ('ok', 'info', 'warn', 'ko'))
rows_c = ''.join(f'<div class="cr {chip.get(r["statut"],"info")} go" data-o="c:{e(r["controle"])}"><div class="crl"><span class="chip {chip.get(r["statut"],"info")}">{e(r["statut"])}</span><small>{e(r["referent"])}</small></div><div class="crb"><h4>{e(r["controle"])}</h4><p>{e(r["constat"])}</p><div class="mt"><i data-w="{LV.get(r["statut"],50)}"></i></div><small>{e(r["source"])}</small></div></div>' for r in conf_sorted)
conf_p = f'<div class="card"><strong>État des huit contrôles de conformité</strong><div class="cseg">{seg}</div><div class="cleg">{legend}</div></div><div class="crs">{rows_c}</div>'

# ---------- À FAIRE ----------
SEA = {}
for s in seances:
    if s.startswith('S'):
        SEA[s] = next((l['url'] for l in liens if l['label'].startswith('Séance ' + s[1:] + ' :') and 'drive/folders' in l['url']), '')
def links_html(m):
    cats = collections.OrderedDict()
    for l in liens:
        if l['personne'] == m: cats.setdefault(l['categorie'], []).append(l)
    return ''.join(f'<div style="margin-top:12px"><small style="color:var(--mut)">{e(c)}</small><div class="lk">' + ''.join(f'<a href="{e(l["url"])}" target="_blank" rel="noopener">{e(l["label"])}</a>' for l in ls) + '</div></div>' for c, ls in cats.items())
people = ['Tous'] + list(ROLES)
btn = ''.join(f'<button data-s="{p}" style="--c:{COL.get(p,"#2dd4bf")}" class="{"on" if i==0 else ""}">{"Équipe" if p=="Tous" else p}</button>' for i, p in enumerate(people))
subs = ''
for i, p in enumerate(people):
    titre = "Actions pour toute l'équipe" if p == 'Tous' else f'{p} : {ROLES[p]}'
    head = f'<div class="card"><strong>{titre}</strong> <span class="cn" style="color:var(--mut);font-size:13px"></span><div class="tb" style="margin-top:8px"></div></div>'
    if p != 'Tous':
        head += f'<div class="card" style="margin-top:14px"><strong>Liens Drive utiles pour {p}</strong>{links_html(p)}{links_html("Tous")}</div>'
    subs += f'<div class="subp {"on" if i==0 else ""}" id="s-{p}" data-p="{p}">{head}</div>'
OB = {'people': people, 'roles': ROLES,
      'plan': [{'k': f'p{i}', 's': r['seance'], 'q': r['qui'], 'a': r['action'], 'r': r['resultat'], 'st': r['statut'], 'm': who(r['qui']), 'team': any(r['qui'].startswith(t) for t in TEAM), 'c': r['creneau'], 'pr': r['production'], 'f': r.get('fait_le', ''), 'd': r.get('depart', ''), 'cr': r.get('critere', '')} for i, r in enumerate(plan)],
      'extra': [{'k': f'x{i}', 'p': r['personne'], 't': r['tache'], 'st': r['statut'], 'n': r['note']} for i, r in enumerate(extra)],
      'sea': SEA, 'src': src, 'conf': conf, 'hist': hist, 'liens': [l for l in liens if l['personne'] == 'Tous'], 'seances': list(dict.fromkeys(r['seance'] for r in plan))}
sync = ('<div class="card sync"><strong>Synchroniser avec l\'Excel du plan</strong>'
        '<p style="color:var(--mut);margin:6px 0 10px;font-size:14px">Les statuts (Fait, En cours, À faire) viennent de l\'Excel du plan, onglets « Plan » et « Tâches ». '
        'Importez l\'Excel pour mettre à jour cette page tout de suite, ou changez un statut ici puis exportez l\'Excel. '
        'Pour mettre à jour la page de toute l\'équipe, déposez le fichier dans le dossier data du dépôt GitHub sous le nom plan.xlsx.</p>'
        '<div class="sbtn"><button id="xl-in">Importer l\'Excel</button><button id="xl-out">Exporter vers Excel</button><button id="xl-reset">Revenir à la version publiée</button><span id="xl-msg" role="status"></span></div>'
        '<input type="file" id="xl-file" accept=".xlsx,.xls,.csv" hidden></div>')
afaire_p = f"{sync}<p style=\"color:var(--mut);margin:12px 0 0\">Tirées du plan : tout ce qui n'est pas « Fait ». Le statut se change dans la liste de chaque tâche et reste sur cet appareil jusqu'à l'import ou l'export.</p><div class=\"sub\">{btn}</div>{subs}"

# ---------- HISTORIQUE ----------
JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
ev = []
for r in plan:
    if r['statut'] == 'Fait':
        ev.append((r.get('fait_le') or '', r['qui'], r['seance'], r['action'], r['resultat'], 'p:p%d' % plan.index(r)))
for hi, r in enumerate(hist): ev.append((r['quand'], r['qui'], r['contexte'], r['fait'], '', 'h:%d' % hi))
for r in extra:
    if r['statut'] == 'Fait': ev.append((r.get('fait_le', ''), r['personne'], 'ajout', r['tache'], r['note'], 'x:x%d' % extra.index(r)))
bydate = collections.defaultdict(list)
for x in ev: bydate[x[0][:10] or 'inconnue'].append(x)
def jour(d):
    if d == 'inconnue': return 'Date non renseignée'
    dt = datetime.date.fromisoformat(d); return f'{JOURS[dt.weekday()].capitalize()} {dt.day} {MOIS[dt.month-1]} {dt.year}'
hb = ''
for d in sorted(bydate, reverse=True):
    items = sorted(bydate[d], key=lambda x: x[0], reverse=True)
    lines = ''
    for q, qui, ctx, act, res, o_ in items:
        heure = q[11:16] if len(q) > 10 else ''
        lines += (f'<div class="task go" data-o="{o_}"><div><div class="tt"><span class="tag">{e(ctx)}</span>{e(act)}</div>'
                  f'<small>{e(qui)}{" · " + e(heure) if heure else ""}{" · " + e(res) if res else ""}</small></div><span class="chip ok">Fait</span></div>')
    hb += f'<div class="card" style="margin-top:14px"><strong>{jour(d)}</strong> <span style="color:var(--mut);font-size:13px">({len(items)} fait{"s" if len(items) > 1 else ""})</span><div style="margin-top:8px">{lines}</div></div>'
hist_p = (f'<p style="color:var(--mut);margin:6px 0 0">{len(ev)} éléments faits, du plus récent au plus ancien. La date est celle de l\'enregistrement dans le dashboard : '
          'le 25 novembre regroupe tout ce qui était déjà fait à la première mise en ligne. Les dates à renseigner se saisissent dans la colonne « Fait le » de l\'Excel du plan.</p>' + hb)

# ---------- DRIVE ----------
cats = collections.OrderedDict()
for l in liens:
    if l['personne'] == 'Tous': cats.setdefault(l['categorie'], []).append(l)
drive_p = '<div class="grid two">' + ''.join(f'<div class="card"><strong>{e(c)}</strong><div class="lk">' + ''.join(f'<a href="{e(l["url"])}" target="_blank" rel="noopener">{e(l["label"])}</a>' for l in ls) + '</div></div>' for c, ls in cats.items()) + '</div>'

OBJ = json.dumps(OB, ensure_ascii=False).replace('</', '<\\/')
logo = (R/'docs'/'logo.svg').read_text(encoding='utf-8')
now = datetime.datetime.now(datetime.timezone.utc).strftime('%d/%m/%Y à %H:%M UTC')
nopen = sum(1 for r in plan if r['statut'] != 'Fait') + sum(1 for r in extra if r['statut'] != 'Fait')
TABS = [('resume', 'Résumé', resume), ('equipe', 'Équipe', equipe), ('biblio', 'Bibliothèque', biblio), ('beone', 'Données BeONE', beone_p),
        ('conf', 'Conformité', conf_p), ('afaire', f'À faire ({nopen})', afaire_p), ('histo', f'Historique ({len(ev)})', hist_p), ('drive', 'Liens Drive', drive_p)]
nav = ''.join(f'<button data-t="{i}">{t}</button>' for i, t, _ in TABS)
panels = ''.join(f'<section class="panel" id="p-{i}">{b}</section>' for i, _, b in TABS)
css = (R/'static'/'style.css').read_text(encoding='utf-8'); js = (R/'static'/'app.js').read_text(encoding='utf-8')
page = f'''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>O.BeOne != CannotBe, dashboard</title><link rel="icon" type="image/svg+xml" href="favicon.svg"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#0b1220"><meta name="gen" content="{now}"><style>{css}</style></head><body><canvas id="bg"></canvas>
<main><div class="hdr">{logo}<div><div class="live"><i></i>Mis à jour le {now}</div><h1>Relier un cas humain à un aliment, sans exposer personne</h1></div></div></main>
<div class="tabs">{nav}</div>
<script>window.OB={OBJ}</script><main>{panels}<footer>Généré le {now} depuis data/*.csv. Chaque modification d'un CSV relance la génération.</footer></main><script>{js}</script></body></html>'''
now_ = now
(R/'docs'/'index.html').write_text(page, encoding='utf-8')
print('ok', n, 'sources', na, 'actions')
