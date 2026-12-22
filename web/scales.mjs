// The static list also works with scripting turned off.
const list = document.querySelector('#plans');
const distance = document.querySelector('#metres');
const order = document.querySelector('#plan-sort');
const sheets = Array.from(list.children);
const feet = item => Number(item.dataset.feet);
function compare() {
  const metres = Number(distance.value);
  const arranged = [...sheets];
  if (order.value === 'detail') arranged.sort((a,b) => feet(a) - feet(b));
  for (const item of arranged) {
    const cm = metres * 100 / (12 * feet(item));
    item.querySelector('strong').textContent = cm.toFixed(2) + ' cm';
  }
  list.replaceChildren(...arranged);
  const unit = distance.selectedOptions[0].textContent;
  const sort = order.selectedOptions[0].textContent;
  document.querySelector('#scale-readout').textContent =
    'Paper length for ' + unit + ' · ' + sort + ' · Bars are relative to the longest line.';
}
distance.onchange = order.onchange = compare;
document.querySelector('#scale-choices').hidden = false;
compare();
