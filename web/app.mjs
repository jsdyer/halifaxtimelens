import {$,el,share,link} from './common.mjs';
import {PLACES,EXTENT,readView,label,wmsOptions} from './model.mjs';
import {stories,viewpoints} from './stories.mjs';
import {setupPhotos, photoSettings} from './photo-research.mjs';
const startingHash = location.hash.includes("=") ? location.hash : document.body.dataset.view || "";
const params = new URLSearchParams(startingHash.slice(1));
const view=readView(startingHash),box=[[EXTENT[0][1],EXTENT[0][0]],[Math.max(44.78, EXTENT[1][1]),EXTENT[1][0]]];
const map=L.map('map',{scrollWheelZoom:false,minZoom:11,maxZoom:18,maxBounds:box,maxBoundsViscosity:.7}).setView([view.lat,view.lng],view.zoom);
const right=L.map('right-map',{zoomControl:false,attributionControl:false,dragging:false,scrollWheelZoom:false,doubleClickZoom:false,boxZoom:false,keyboard:false,touchZoom:false,minZoom:11,maxZoom:18}).setView(map.getCenter(),map.getZoom());
L.control.scale({imperial:false}).addTo(map);map.attributionControl.addAttribution('<a href="https://open.canada.ca/data/en/dataset/4e8e3c6a-c961-4def-bdc7-f24823462818">NRCan / NAPL</a>');
let leftLayer, rightLayer;
const loaded = new Set();
const failed = new Set();
let generation = 0;
function layerFor(key, side, version) {
  let layer;
  if (key === 'satellite') {
    layer = L.imageOverlay('./data/halifax-sentinel-2025.webp', [[44.5100452, -63.8], [44.82, -63.33]], {
      alt: 'True-colour Copernicus Sentinel-2C image of Halifax, 29 September 2025', pane: 'tilePane'
    });
  } else if (key === 'streets') {
    layer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19,
      attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
  } else {
    layer = L.tileLayer.wms('https://datacube.services.geo.ca/ows/aerial', wmsOptions(key));
  }
  layer.on('tileerror error', () => {
    if (version !== generation) return;
    failed.add(side);
    $('map-notice').hidden = false;
    $('imagery-error').textContent = 'Some imagery could not load on the ' + [...failed].join(' and ') + '.';
    $('status').textContent = 'Some comparison imagery is unavailable.';
  });
  layer.on('load', () => {
    if (version !== generation) return;
    loaded.add(side);
    if (!failed.size && loaded.size === 2 && $('left-year').value !== $('right-year').value)
      $('status').textContent = 'Comparison ready. Slide, pan or choose a starting place.';
  });
  return layer;
}
function updateLayers() {
  generation++;
  loaded.clear();
  failed.clear();
  $('status').textContent = 'Loading the selected layers…';
  $('map-notice').hidden = true;
  leftLayer?.remove(); rightLayer?.remove();
  const left = $('left-year').value, rightKey = $('right-year').value;
  leftLayer = layerFor(left, 'left', generation).addTo(map);
  rightLayer = layerFor(rightKey, 'right', generation).addTo(right);
  for (const [side, key] of [['left',left],['right',rightKey]]) {
    $(side+'-label').textContent = label(key);
    $('image-'+side).textContent = key === 'streets' ? 'Street map' : key === 'satellite' ? '2025 satellite' : key;
  }
  if (left === rightKey) $('status').textContent = 'Both sides show the same layer. Choose different layers to compare.';
}
$('retry-imagery').onclick = updateLayers;
function reveal(){const n=Number($('reveal').value);$('right-map').style.clipPath=`inset(0 0 0 ${n}%)`;$('curtain').style.left=n+'%';$('percentage').value=n+'%';}
function updateArchiveLink() {
  const {lat, lng} = map.getCenter();
  const url = new URL('https://hrm.maps.arcgis.com/apps/mapviewer/index.html');
  url.searchParams.set('webmap', 'a4b041e843d2463b99e8680057076725');
  url.searchParams.set('center', [lng.toFixed(5), lat.toFixed(5)].join(','));
  url.searchParams.set('level', map.getZoom());
  $('archive-map').href = url.href;
}
map.on('moveend zoomend', updateArchiveLink);
updateArchiveLink();
map.on('move zoom resize',()=>right.setView(map.getCenter(),map.getZoom(),{animate:false}));new ResizeObserver(()=>{map.invalidateSize();right.invalidateSize();}).observe($('comparison'));
$('left-year').value=view.left;$('right-year').value=view.right;$('reveal').value=view.split;for(const id of ['left-year','right-year'])$(id).onchange=updateLayers;$('reveal').oninput=reveal;$('swap').onclick=()=>{const a=$('left-year').value;$('left-year').value=$('right-year').value;$('right-year').value=a;updateLayers();};
let selectedWork = null;
function clearWork() {
  if (!selectedWork) return;
  for (const circle of selectedWork.circles) circle.remove();
  selectedWork = null;
  $('work-focus').hidden = true;
  $('work-focus').replaceChildren();
  $('share-box').hidden = true;
  $('share-url').value = '';
}

async function focusWork(id, centre, zoom) {
  const selection = selectedWork = {id, circles: []};
  const figure = $('work-focus');
  let data;
  try {
    const response = await fetch('./works.json');
    if (!response.ok) throw Error();
    data = await response.json();
    if (!Object.hasOwn(data.photos, id)) throw Error();
  } catch {
    if (selectedWork !== selection) return;
    selection.id = '';
    const gallery = el('a', 'Browse the construction photos');
    gallery.href = $('works-gallery').href;
    figure.replaceChildren(el('p', 'This photo could not be found.'), gallery);
    figure.hidden = false;
    return;
  }
  // A place or another photo may have been selected during the request.
  if (selectedWork !== selection) return;
  const photo = data.photos[id];
  const site = selection.site = photo.site && data.locations[photo.site];
  const gallery = el('a');
  gallery.href = $('works-gallery').href + '#' + encodeURIComponent(id);
  const thumb = el('img');
  thumb.alt = '';
  thumb.src = './data/works/' + encodeURIComponent(id) + '.jpg';
  gallery.append(thumb, 'View in gallery →');
  const caption = el('figcaption');
  caption.append(el('strong', photo.caption));
  if (site) {
    const point = [site.lat, site.lng];
    const locate = () => map.setView(point, 17, {animate: false});
    if (centre) map.setView(point, zoom, {animate: false});
    for (const side of [map, right]) {
      selection.circles.push(L.circle(point, {
        radius: site.radius, color: '#ffca52', weight: 3, fillOpacity: 0.08,
        dashArray: site.confidence === 'high' ? null : '7 5', interactive: false, className: 'work-circle'
      }).addTo(side));
    }
    const recenter = el('button', 'Re-centre on this area');
    recenter.onclick = locate;
    caption.append(el('p', site.label + ' · ' + (site.confidence === 'tentative' ? 'Tentative match' : site.confidence + ' confidence')),
      el('p', 'The gold circle marks the approximate subject area (' + site.radius + ' m radius). The camera position may differ.'), recenter);
    if (site.context) {
      const evidence = el('details');
      evidence.append(el('summary', 'What the photographs tell us'), el('p', site.evidence), el('p', site.context));
      caption.append(evidence);
    }
  } else {
    caption.append(el('p', 'Location unidentified. This photo has no map marker.'));
  }
  caption.append(el('small', 'Halifax Municipal Archives, City of Halifax Engineering and Works Department photograph, 102-39-1-' + id + '. [Staff of the Engineering and Works Department]'));
  figure.replaceChildren(gallery, caption);
  figure.hidden = false;
  updateComparisonLocation();
}

function updateComparisonLocation() {
  const center = map.getCenter();
  const story = stories[$('story').value];
  const site = selectedWork?.site;
  const atWork = site && center.distanceTo([site.lat, site.lng]) <= site.radius;
  const nearest = Object.values(PLACES).reduce((best, item) =>
    center.distanceTo(item.center) < center.distanceTo(best.center) ? item : best);
  const place = center.distanceTo(nearest.center) < 150 ? nearest : null;
  const atStory = story && center.distanceTo(story.center) < 150;
  const stop = atStory ? story : place === PLACES.ferry ? viewpoints.ferry : null;
  const profile = $('viewpoint-record');
  profile.hidden = !stop;
  if (stop) {
    profile.href = './records/' + stop.slug + '/';
    profile.textContent = 'Open the ' + stop.title + ' viewpoint and its source images';
  }
  $('comparison-location').textContent = atWork ? site.label : atStory ? story.title : place ? place.name : 'Map centre · ' + center.lat.toFixed(3) + '°, ' + center.lng.toFixed(3) + '°';
  if (!story) {
    $('place-title').textContent = atWork ? site.label : place ? place.name : 'This map location';
    $('place-note').textContent = atWork ? site.evidence : place ? place.note : 'Browse the archive photographs indexed near the centre of this view.';
    for (const button of document.querySelectorAll('[data-place]')) {
      button.setAttribute('aria-pressed', String(PLACES[button.dataset.place] === place));
    }
  }
}
map.on('moveend', updateComparisonLocation);
function place(key){showStory('',false);const p=PLACES[key];map.setView(p.center,p.zoom);$('place-title').textContent=p.name;$('place-note').textContent=p.note;for(const b of document.querySelectorAll('[data-place]'))b.setAttribute('aria-pressed',String(b.dataset.place===key));}
function showStory(key, moveMap, restoring = false) {
  clearWork();
  const story = Object.hasOwn(stories, key) ? stories[key] : null;
  if (!restoring && new URLSearchParams(location.hash.slice(1)).has('work')) {
    const url = new URL(location.href);
    url.hash = story ? 'story=' + key : '';
    history.replaceState(null, '', url);
  }
  $('story').value = story ? key : '';
  $('story-records').replaceChildren();
  $('open-story').hidden = !story;
  for (const button of $('guide-choices').children) button.setAttribute('aria-pressed', String(button.dataset.story === key));
  updateComparisonLocation();
  if (!story) return;
  if (moveMap) map.setView(story.center, story.zoom, {animate: false});
  $('place-title').textContent = story.title;
  $('place-note').textContent = story.question;
  for (const button of document.querySelectorAll('[data-place]')) button.setAttribute('aria-pressed', 'false');
  const cards = el('div', '', 'evidence-cards');
  for (const record of story.records) {
    const article = el('article');
    article.append(el('strong', record.date), el('h3', record.title), el('p', record.note),
      link('Open photograph · ' + record.ref, record.url));
    cards.append(article);
  }
  $('story-records').append(el('h3', story.question), el('p', story.look), cards);
  if (story.works?.length) {
    const gallery = $('works-gallery').cloneNode(true);
    gallery.removeAttribute('id');
    $('story-records').append(gallery);
    const files = el('details', '', 'works-files');
    const count = story.works.reduce((sum, item) => sum + item.count, 0);
    files.append(el('summary', 'Construction in 1967–68 · ' + story.works.length + ' files · ' + count + ' photographs'));
    files.append(el('p', 'Start inside the shops, then follow the work from the old jetty to Duke Street. Open a file to see the archive’s full description and any digitized images.'));
    const list = el('ul');
    for (const item of story.works) {
      const row = el('li');
      row.append(el('strong', item.date + ' · ' + item.count + ' photographs'),
        link(item.title + ' · ' + item.ref, item.url), el('p', item.note));
      list.append(row);
    }
    files.append(list, el('p', 'Halifax Municipal Archives · City of Halifax Engineering and Works Department photographs. Credited to [Staff of the Engineering and Works Department]. Dates retain the precision of the catalogue. File totals include photographs that may be offline.'));
    $('story-records').append(files);
  }
  if (story.context) $('story-records').append(link(story.context.title, story.context.url));
}

for (const [key, story] of Object.entries(stories)) {
  $('story').append(new Option(story.title, key));
  const button = el('button', story.title);
  button.dataset.story = key;
  button.setAttribute('aria-pressed', 'false');
  button.onclick = () => showStory(key, true);
  $('guide-choices').append(button);
}
$('story').onchange = () => {
  if ($('story').value) showStory($('story').value, true);
  else place('waterfront');
};

for(const [key,p] of Object.entries(PLACES)){const b=el('button',p.name);b.dataset.place=key;b.setAttribute('aria-pressed',String(key==='waterfront'));b.onclick=()=>place(key);$('places').append(b);}
$('reset').onclick = () => place('waterfront');
$('share').onclick = () => {
  const c = map.getCenter();
  share({
    ...(selectedWork?.id ? {work: selectedWork.id, view: 'compare'} : {}),
    lat: c.lat.toFixed(5), lng: c.lng.toFixed(5), z: map.getZoom(),
    left: $('left-year').value, right: $('right-year').value, split: $('reveal').value,
    story: $('story').value, ...photoSettings()
  });
};
updateLayers();reveal();


// Reuse the same two Leaflet instances so the centre, zoom and divider survive
// a trip through the lightbox. The existing ResizeObserver updates their tiles.
const panel = document.querySelector('.comparison-panel');
const lightbox = $('lightbox');
const expand = $('expand');
expand.addEventListener('click', () => {
  if (lightbox.open) {
    lightbox.close();
    return;
  }
  lightbox.append(panel);
  expand.querySelector('span').textContent = 'Close';
  lightbox.showModal();
  expand.focus({preventScroll:true});
});
lightbox.addEventListener('close', () => {
  $('explore').prepend(panel);
  expand.querySelector('span').textContent = 'Expand';
  expand.focus({preventScroll:true});
});
$('share-url').addEventListener('focus', event => event.target.select());

const handle = $('drag-handle');
function dragSplit(event) {
  const box = $('comparison').getBoundingClientRect();
  $('reveal').value = String(Math.round(100 * (event.clientX - box.left) / box.width));
  reveal();
}
handle.onpointerdown = event => {
  event.preventDefault();
  handle.setPointerCapture(event.pointerId);
  dragSplit(event);
};
handle.onpointermove = event => { if (handle.hasPointerCapture(event.pointerId)) dragSplit(event); };
handle.onpointerup = event => { if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId); };
map.on('click', event => map.panTo(event.latlng));
function restoreFocus(options, saved) {
  const work = options.get('work');
  const centre = !options.has('lat') || !options.has('lng');
  showStory(work ? '' : options.get('story'), centre, true);
  if (work) focusWork(work, centre, options.has('z') ? saved.zoom : 17);
  if (work || options.get('view') === 'compare') $('comparison-location').scrollIntoView();
}
restoreFocus(params, view);
await setupPhotos(map, right, params, () => place("ferry"));

window.addEventListener('hashchange', () => {
  const next = new URLSearchParams(location.hash.slice(1));
  if (!next.has('work') && !next.has('lat') && !Object.hasOwn(stories, next.get('story'))) {
    if (!location.hash && selectedWork) place('waterfront');
    return;
  }
  const saved = readView(location.hash);
  const located = next.has('lat') && next.has('lng');
  if (located || next.has('work')) {
    if (located) map.setView([saved.lat, saved.lng], saved.zoom, {animate: false});
    $('left-year').value = saved.left;
    $('right-year').value = saved.right;
    $('reveal').value = saved.split;
    updateLayers();
    reveal();
    const year = next.get('year') || '';
    if (Array.from($('photo-year').options).some(option => option.value === year)) $('photo-year').value = year;
    $('photo-radius').value = ['.5', '1', '3'].includes(next.get('radius')) ? next.get('radius') : '1';
    $('show-points').checked = next.get('points') === '1';
    $('photo-year').dispatchEvent(new Event('change'));
  }
  restoreFocus(next, saved);
});
