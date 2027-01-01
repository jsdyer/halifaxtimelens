// The static sheet and the evidence links remain usable without scripting.
const get = id => document.getElementById(id);
const sheet = document.querySelector('.contact-sheet');
const frames = Array.from(sheet.querySelectorAll('.scan-card'));
const viewer = get('viewer');
const form = get('filters');
const inputs = [get('search'),get('location'),get('rank')];
let filtered = frames;
let current;
let opener;

function filter() {
  const [words, place, rank] = inputs.map(input => input.value.trim().toLowerCase());
  const reference = words.match(/^(?:102-39-1-)?(129[1-9](?:\.\d+)?)$/)?.[1];
  filtered = frames.filter(card => {
    card.hidden = (place !== 'all' && place !== card.dataset.site) ||
      (rank !== 'all' && rank !== card.dataset.confidence) ||
      (reference ? card.id !== reference && card.id.split('.')[0] !== reference :
        !card.textContent.toLowerCase().includes(words));
    return !card.hidden;
  });
  get('sheet-title').textContent = filtered.length === frames.length ?
    frames.length + ' photographs' : filtered.length + ' of ' + frames.length + ' photographs';
  get('no-results').hidden = filtered.length !== 0;
}
get('refine').open = matchMedia('(min-width:581px)').matches;
get('refine').hidden = false;
form.addEventListener('submit',event => event.preventDefault());
form.addEventListener('input',filter);
form.addEventListener('reset',() => requestAnimationFrame(filter));
filter();

function show(frame) {
  if (frame.hidden) {
    form.reset();
    filter();
  }
  current = frame;
  const index = filtered.indexOf(frame);
  const image = frame.querySelector('img').cloneNode();
  image.loading = 'eager';
  const details = frame.querySelector('.frame-info').cloneNode(true);
  details.querySelector('details').open = true;
  get('slide').replaceChildren(image,details);
  get('position').textContent = (index+1) + ' / ' + filtered.length + ' · ' + frame.id;
  get('prev').disabled = get('next').disabled = filtered.length < 2;
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;
}
function followHash() {
  const frame = frames.find(card => card.id === location.hash.slice(1));
  if (frame) show(frame);
  else if (viewer.open) viewer.close();
}
function switchFrame(next) {
  history.replaceState(history.state, '', '#'+next.id);
  show(next);
}
function move(offset) {
  if (filtered.length < 2) return;
  switchFrame(filtered[(filtered.indexOf(current)+offset+filtered.length)%filtered.length]);
}
function close() {
  if (history.state?.viewer) history.back();
  else {
    history.replaceState(null, '', location.pathname+location.search);
    viewer.close();
  }
}
document.addEventListener('click',event => {
  const link = event.target.closest('.enlarge, .related, .view-intro a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const frame = link.classList.contains('enlarge') ? link.closest('.scan-card') : get(link.hash.slice(1));
  if (!frames.includes(frame)) return;
  event.preventDefault();
  if (viewer.open) {
    switchFrame(frame);
    get('slide').querySelector('.related')?.focus({preventScroll:true});
    return;
  }
  opener = link;
  history.pushState({viewer:true}, '', '#'+frame.id);
  show(frame);
});
get('prev').onclick = () => move(-1);
get('next').onclick = () => move(1);
get('dismiss').onclick = close;
viewer.addEventListener('cancel',event => {event.preventDefault();close();});
viewer.addEventListener('keydown',event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
viewer.addEventListener('close',() => {
  get('slide').replaceChildren();
  (opener || current?.querySelector('.enlarge'))?.focus({preventScroll:true});
  opener = null;
});
window.addEventListener('hashchange',followHash);
followHash();
