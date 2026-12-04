// The timeline: every item from data.json in one wall, grouped by year.

let years = [];                              // ['1950', …]
let sections = {};                           // year -> { el, tiles: [{ el, item }] }

const $ = (id) => document.getElementById(id);

function tile(item) {
  const el = document.createElement('article');
  el.className = 'tile';
  if (item.photo) {
    const img = document.createElement('img');
    img.src = item.photo;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.alt = '';
    img.addEventListener('error', () => { img.hidden = true; });
    el.append(img);
  }
  if (item.credit) {
    const a = document.createElement('a');
    a.className = 'credit';
    a.href = item.credit.url;
    a.textContent = item.credit.text;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    el.append(a);
  }
  const cap = document.createElement('p');
  cap.className = 'caption';
  cap.textContent = item.caption;
  const cat = document.createElement('p');
  cat.className = 'category';
  cat.textContent = item.category;
  el.append(cap, cat);
  return el;
}

function build(data) {
  years = Object.keys(data).sort();
  const wall = $('wall');
  wall.textContent = '';
  for (const y of years) {
    const sec = document.createElement('section');
    sec.className = 'year';
    sec.id = y;
    sec.setAttribute('aria-labelledby', 'h' + y);
    const h = document.createElement('h2');
    h.id = 'h' + y;
    h.textContent = y;
    const grid = document.createElement('div');
    grid.className = 'grid';
    const tiles = data[y].map((item) => ({ item, el: tile(item) }));
    grid.append(...tiles.map((t) => t.el));
    sec.append(h, grid);
    wall.append(sec);
    sections[y] = { el: sec, tiles };
  }
  const total = years.reduce((s, y) => s + sections[y].tiles.length, 0);
  $('count').textContent = `${total.toLocaleString()} items`;
}

function syncTopHeight() {
  document.documentElement.style.setProperty('--top-h', $('top').offsetHeight + 'px');
}

async function main() {
  let data;
  try {
    data = await (await fetch('data.json')).json();
  } catch (e) {
    $('wall').textContent = 'Could not load the timeline. Try refreshing.';
    return;
  }
  build(data);
  syncTopHeight();
  new ResizeObserver(syncTopHeight).observe($('top'));
}

main();
