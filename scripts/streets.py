"""Publish the Works Department contact sheet and subject-location review together."""
from collections import Counter
import csv
from hashlib import sha256
from html import escape as esc
import json
import re
from urllib.parse import urlencode, urlsplit

ROUTE = 'records/cogswell-scotia-square/photos/'
PREFIX = '102-39-1-'
CSV = 'Halifax-Time-Lens-HMA-Coordinates.csv'
GEO = 'Halifax-Time-Lens-HMA-Subjects.geojson'
CREATOR = '[Staff of the Engineering and Works Department]'
SERIES = '102-39-1 : Halifax (N.S.). Works Department photographs, 1948-1982, predominant 1958-1970'
CREDIT = 'Halifax Municipal Archives, City of Halifax Engineering and Works Department photograph'
TERMS = ('Reproduction and use permitted. Please cite the HRM Archives, City of Halifax '
         'Engineering and Works Department photograph, plus the retrieval code.')
# Explicit online negatives only. A file total is never an item numbering scheme.
SCANS = {'1291': 10, '1292': 4, '1293': 9, '1294': 10, '1295': 8,
         '1296': 6, '1297': 0, '1298': 0, '1299': 5}
CONFIDENCE = {'high': 'High', 'medium': 'Medium', 'tentative': 'Tentative', '': 'Unplaced'}


def read_works(stage, files):
    data = json.loads((stage/'works.json').read_text(encoding='utf-8'))
    locations, photos = data['locations'], data['photos']
    if {f['ref'] for f in files} != {PREFIX+k for k in SCANS} or sum(f['count'] for f in files) != 88:
        raise ValueError('Review changes to the nine Works files before publication')
    if Counter(k.split('.')[0] for k in photos) != Counter(SCANS):
        raise ValueError('Works photo coverage changed')
    folder = stage/'data/works'
    if {p.stem for p in folder.glob('*.jpg')} != set(photos):
        raise ValueError('Works photographs must match the reviewed inventory')
    for code, photo in photos.items():
        if not re.fullmatch(r'129[1-9][.][1-9][0-9]?', code) or not photo['caption']:
            raise ValueError('Missing photo identifier or caption')
        if photo['site'] not in locations and (photo['site'] or not photo.get('reason')):
            raise ValueError('Invalid subject location for '+code)
        if 'companion' in photo:
            other = photo['companion']['code']
            if (other == code or other not in photos or photos[other]['site'] != photo['site']
                    or not photo['companion']['label']):
                raise ValueError('Invalid companion photograph for '+code)
        raw = (folder/(code+'.jpg')).read_bytes()
        if not raw.startswith(b'\xff\xd8') or sha256(raw).hexdigest() != photo['sha256']:
            raise ValueError('Unreviewed scan for '+code)
    for site in locations.values():
        if not (44.6 < site['lat'] < 44.7 and -63.65 < site['lng'] < -63.5
                and 0 < site['radius'] <= 300 and site['confidence'] in ('high','medium','tentative')
                and site['evidence'] and site['sources']):
            raise ValueError('Location missing evidence or outside study area')
        for address in site['sources']:
            parsed = urlsplit(address)
            if parsed.scheme != 'https' or not parsed.hostname or parsed.username or parsed.password:
                raise ValueError('Bad source URL')
    return data


def map_link(code, site):
    return '#' + urlencode(dict(work=code, lat=site['lat'], lng=site['lng'],
                                z=16 if site['radius'] >= 100 else 17,
                                left='1947', right='1977', split=50, view='compare'))


def inventory(files, data, base):
    for f in sorted(files, key=lambda f: f['ref']):
        num = f['ref'].removeprefix(PREFIX)
        codes = [c for c in data['photos'] if c.startswith(num+'.')]
        gap = f['count'] - len(codes)
        if gap < 0:
            raise ValueError('More scans than photographs in '+f['ref'])
        # One remainder row per affected file. Do not invent IDs, dates or positions.
        for code in codes + ([''] if gap else []):
            photo = data['photos'].get(code, {})
            site = data['locations'].get(photo.get('site'), {})
            conf = site.get('confidence','')
            note = ' '.join(filter(None, (site.get('evidence'), site.get('context'),
                                          photo.get('note'), photo.get('reason'))))
            if not code:
                note = 'No individual scans reviewed for this remainder. Item identifiers and locations need confirmation.'
            yield {
                'File retrieval code': f['ref'], 'Item retrieval code': PREFIX+code if code else '',
                'Row type': 'photograph' if code else 'file remainder',
                'Photographs represented': 1 if code else gap,
                'Title': f['title'], 'Date': f['date'],
                'Date precision': {4:'year',7:'month',10:'day'}[len(f['date'])],
                'Subject or scene (Time Lens)': photo.get('caption',''),
                'Location status': ('candidate for review' if conf == 'tentative' else
                                    'approximate' if site else 'unplaced' if code else 'no public scan'),
                'Subject location': site.get('label',''), 'Location type': site.get('kind',''),
                'Latitude': f"{site['lat']:.5f}" if site else '',
                'Longitude': f"{site['lng']:.5f}" if site else '',
                'CRS': 'WGS 84 (EPSG:4326)' if site else '',
                'Search radius (m)': site.get('radius',''), 'Confidence': conf,
                'Position meaning': 'Approximate subject area centre. Camera position unknown.' if site else '',
                'Evidence and limits (Time Lens)': note,
                'Perma-link': f['url'],
                'Photo page': base+ROUTE+'#'+code if code else '',
                'Map comparison': base+map_link(code,site) if site else '',
                'Reference 1': site['sources'][0] if site else '',
                'Reference 2': site['sources'][1] if site else '',
                'Additional references': ' | '.join(site.get('sources',[])[2:]),
                'Forms Part Of': SERIES, 'Statement of Responsibility': CREATOR,
                'Terms governing use': TERMS if SCANS[num] else '',
                'Credit': CREDIT+', '+(PREFIX+code if code else f['ref']),
                'Reviewed by': 'Halifax Time Lens (CoolCode.ca)', 'Review date': data['reviewed']
            }


def export(stage, rows):
    with (stage/'data'/CSV).open('w', newline='', encoding='utf-8-sig') as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    features = []
    for row in rows:
        if row['Latitude']:
            features.append(dict(type='Feature', id=row['Item retrieval code'],
                geometry=dict(type='Point', coordinates=[float(row['Longitude']),float(row['Latitude'])]),
                properties={k:v for k,v in row.items() if k not in ('Latitude','Longitude','CRS')}))
    geo = dict(type='FeatureCollection', features=features)
    (stage/'data'/GEO).write_text(json.dumps(geo,ensure_ascii=False)+'\n',encoding='utf-8')


def credit(code):
    return esc(f'{CREDIT}, {PREFIX}{code}. {CREATOR}')


def previews(data):
    parts = ['<p class="compare-links"><a href="./photos/">Browse all 52 photographs and compare their locations →</a></p><div class="time-strip">']
    for code, label in [('1291.8','Is this candlepin bowling?'),('1294.8','Where did the trucks unload?'),('1299.4','Turning at the tavern')]:
        p = data['photos'][code]
        parts.append(f'<figure><a href="./photos/#{code}"><img loading="lazy" width="{p["width"]}" height="{p["height"]}" src="../../data/works/{code}.jpg" alt="{esc(p["caption"])}"><strong>{label}</strong></a><figcaption><small>{credit(code)}</small></figcaption></figure>')
    return ''.join(parts)+'</div>'


SOURCE_LABELS = {
    'b5547914-4d54-4868-abc2-2a29e6cfa7e7': 'Pam Collins · 2107 Brunswick, CR30K-1-6.107',
    '1967-02-28to1967-03-02': 'Trade Mart ramp · March 2, 1967, pp. 259–261',
    '1967-06-29to1967-06-29': 'Allen demolition bid · June 29, 1967, pp. 594–595',
    '1967-03-30to1967-04-13': 'Council property list · March 30, 1967, p. 327',
    '102-93a.7.pdf': '1968 street map · HMA 102-93A.7 (69 MB PDF)',
    '3aee1c24-0dd8-40c9-aeed-23d484239778': 'Building plan index · HMA 102-39H, p. 33',
    '7c98c8fc-b619-44fe-a75f-3284bad0d817': 'Argyle at Buckingham · April 1967',
    'cc76e2b4-bb61-4a33-973d-5b7f2010ed05': 'Street view · HMA 102-39-1-29',
    '33699132865': 'The ball return · HMA 1291.5',
    '32856409404': 'The pins · HMA 1291.8',
    'halloffamers.sportshall.ca': 'Wilbert Martel · Canada’s Sports Hall of Fame',
    'princealbertlibrary.ca': 'Canadian Press · February 20, 1930, p. 8',
}


def source_name(url):
    for key, label in SOURCE_LABELS.items():
        if key in url:
            return label
    host = urlsplit(url).hostname
    if host == 'datacube.services.geo.ca':
        return 'NRCan aerial, ' + ('1947' if 'TIME=1947' in url else '1977')
    if 'arcgis.com' in host:
        return 'HRM parks' if 'HRM_Parks' in url else 'HRM intersections'
    if 'legacycontent' in host:
        return 'Halifax council minutes, 1967' if '1967' in url else 'Halifax council minutes, 1986'
    if 'flickr.com' in host:
        return 'Archives photo on Flickr'
    if 'mining' in host:
        return 'Quarry history'
    return 'Archives comparison'


def card(code, p, f, site, first):
    rank = site.get('confidence','')
    caption = esc(p['caption'])
    label = esc(site.get('label','Unknown location'))
    lookup = esc(f['url'])
    shot = "data/works/"+code+".jpg"
    refs = [f'<a href="{lookup}">{esc(f["title"])} · {f["ref"]}</a>']
    refs += [f'<a href="{esc(u)}">{esc(source_name(u))}</a>' for u in site.get('sources',[])]
    reason = ''.join(f'<p>{esc(t)}</p>' for t in
                     (site.get('evidence'),site.get('context'),p.get('note'),p.get('reason')) if t)
    related = ''
    if other := p.get('companion'):
        related = (f'<a class="related" href="#{other["code"]}">'
                   f'{esc(other["label"])} · {other["code"]} →</a>')
    badge = CONFIDENCE[rank] + (' confidence' if rank in ('high','medium') else '')
    compare,coords = '', ''
    if site:
        compare = f'<a class="on-map" href="../../../{esc(map_link(code,site))}">Compare on map →</a>'
        coords = f'<p class="coords">{site["lat"]:.5f}, {site["lng"]:.5f} · {site["radius"]} m search radius</p>'
    return f'''<article id="{code}" class="scan-card" data-confidence="{rank}" data-site="{p['site']}">
<a class="enlarge" href="../../../{shot}" aria-label="Enlarge {code}. {caption}">
<img src="../../../{shot}" width="{p["width"]}" height="{p["height"]}" alt="{caption}" loading="{'eager' if first else 'lazy'}">
<span>{code} <b>⤢</b></span></a>
<div class="frame-info"><p class="line"><time datetime="{f["date"]}">{f["date"]}</time><span>{badge}</span></p>
<h3>{label}</h3><p class="clue">{caption}</p>{related}{compare}
<details><summary>Location evidence and sources</summary>{coords}{reason}
<ol>{''.join('<li>'+r+'</li>' for r in refs)}</ol></details>
<small><a href="{lookup}">{credit(code)}</a></small></div></article>'''


def publish_works(stage, files, base):
    data = read_works(stage, files)
    rows = list(inventory(files,data,base))
    export(stage,rows)
    counts = Counter(r['Location status'] for r in rows)
    all_files = {f['ref'].removeprefix(PREFIX):f for f in files}
    total, online = sum(f['count'] for f in files), len(data['photos'])
    first = ['1291.8','1294.8','1299.4']
    order = first+[c for c in data['photos'] if c not in first]
    cards = []
    for code in order:
        p = data['photos'][code]
        cards.append(card(code,p,all_files[code.split('.')[0]],data['locations'].get(p['site'],{}),code in first))
    options = ''.join(f'<option value="{k}">{esc(s["label"])}</option>' for k,s in sorted(data['locations'].items(),key=lambda p:p[1]['label']))
    ranks = ''.join(f'<option value="{k}">{CONFIDENCE[k]} ({n})</option>' for k,n in Counter(r['Confidence'] for r in rows if r['Item retrieval code']).items())
    tally = ''.join(f'<li><a href="{esc(f["url"])}">{n} · {esc(f["title"])}</a> — {SCANS[n]} of {f["count"]} online</li>' for n,f in sorted(all_files.items()))
    markup=f'''
<p class="view-intro">Can you spot the <a href="#1291.8">candlepin clues in the bowling alley</a>? A few blocks away, a <a href="#1294.8">church tower above a garage</a> may tell us where trucks unloaded in March 1968. Explore {online} photographs from the construction of Scotia Square and the Cogswell Interchange.</p>
<p class="trail"><a href="../#works">← Back to the aerial views</a><a href="#coverage">Sources and downloads ↓</a></p>
<details id="refine" hidden><summary>Search and filter photographs</summary>
<form id="filters" role="search">
<label>Find a detail<input type="search" id="search" placeholder="Try “tavern” or 1294.12"></label>
<label>Where<select id="location"><option value="all">All locations</option>{options}</select></label>
<label>Location confidence<select id="rank"><option value="all">All confidence levels</option>{ranks}</select></label>
<button type="reset">Clear</button></form></details>
<div class="contact-heading"><h2 id="sheet-title" aria-live="polite">{online} photographs</h2><span>Choose a photograph to enlarge it</span></div>
<div class="contact-sheet">{''.join(cards)}</div>
<p id="no-results" hidden>No photographs match these filters. Clear the search to see all {online}.</p>
<section id="coverage"><h2>How we placed the photographs</h2>
<p>Halifax Municipal Archives lists {total} photographs in nine files. We reviewed {online} public scans on {data["reviewed"]}. The CSV groups the remaining {total-online} by file and leaves their item numbers and coordinates blank.</p>
<p>We placed <strong>{counts['approximate']} photos with high or medium confidence</strong>. The remaining <strong>{counts['candidate for review']} locations are tentative</strong>. Several views share a point. Each gold circle marks a search area around the subject. Camera positions are unknown. The ground photographs stay in their original perspective.</p>
<p>High confidence identifies a documented corner or block. Medium covers wider sites and matching landmarks. Tentative matches need further evidence. Search radii are estimates. Open each photograph’s evidence for the reasoning and reference images. These coordinates are Halifax Time Lens estimates, separate from the Archives’ aerial index.</p>
<p class="trail"><a download href="../../../data/{CSV}">Download review CSV</a><a download href="../../../data/{GEO}">Download mapped subjects · GeoJSON</a></p>
<h2>From the Works Department files</h2>
<p>Halifax Municipal Archives · {esc(SERIES)}. {esc(CREATOR)}. Photographs appear here with permission. Check the catalogue terms before reusing them. The Archives supplies the file titles and dates. Halifax Time Lens supplies the captions and proposed locations.</p>
<ul>{tally}</ul></section>
<dialog id="viewer" aria-label="Enlarged photograph"><div class="viewer-bar">
<button id="prev" aria-label="Previous photograph">←</button><span id="position" aria-live="polite"></span>
<button id="next" aria-label="Next photograph">→</button><button id="dismiss" autofocus>Close</button></div>
<div id="slide"></div></dialog>
<script type="module" src="../../../gallery.mjs"></script>'''
    return data, markup
