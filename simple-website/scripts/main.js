// Dæmi gögn fyrir verslunina — hver vara hefur upprunaland
let products = [
  { id: 'p1', title: 'Grunnbolur', price: 19.99, country: 'Ísland', flag: '��🇸', img: 'assets/product1.png' },
  { id: 'p2', title: 'Hettupeysa', price: 49.99, country: 'Bretland', flag: '🇬🇧', img: 'assets/product2.png' },
  { id: 'p3', title: 'Cargo-buxur', price: 59.99, country: 'Japan', flag: '🇯🇵', img: 'assets/product3.png' },
  { id: 'p4', title: 'Létt úlpa', price: 89.99, country: 'Bandaríkin', flag: '🇺🇸', img: 'assets/product4.png' },
  { id: 'p5', title: 'Nútímakimono', price: 79.99, country: 'Japan', flag: '🇯🇵', img: 'assets/product5.png' },
  { id: 'p6', title: 'Norræn parka', price: 129.99, country: 'Noregur', flag: '🇳🇴', img: 'assets/product6.png' }
];

// detect additional product images (product7..product20) and add them as extra products with unknown country
function detectExtraImages(){
  const max = 20;
  for(let i=1;i<=max;i++){
    const path = `assets/product${i}.png`;
    // if already mapped skip
    if(products.find(p=>p.img===path)) continue;
    // try to load image to see if exists
    const img = new Image();
    img.onload = ()=>{
  const id = 'p' + (products.length+1);
  products.push({ id, title: `Vara ${products.length+1}`, price: 39.99, country: 'Óþekkt', flag: '', img: path });
      renderProducts();
      renderCart();
    };
    img.onerror = ()=>{};
    img.src = path;
  }
  // also try some extra images that don't follow the productN naming
  const extra = ['image.png','image copy.png','Sin título.png'];
  extra.forEach(name=>{
    const path = `assets/${name}`;
    if(products.find(p=>p.img===path)) return;
    const img = new Image();
    img.onload = ()=>{
  const id = 'p' + (products.length+1);
  products.push({ id, title: `Vara ${products.length+1}`, price: 39.99, country: 'Óþekkt', flag: '', img: path });
      renderProducts();
      renderCart();
    };
    img.onerror = ()=>{};
    img.src = path;
  });
}

const $products = document.getElementById('products');
const $cartCount = document.getElementById('cart-count');
const $cartItems = document.getElementById('cart-items');
const $clear = document.getElementById('clear-cart');
const $countryFilter = document.getElementById('country-filter');

let cart = JSON.parse(localStorage.getItem('cart') || '[]');

function formatPrice(n){ return '€' + n.toFixed(2); }

function renderProducts(){
  $products.innerHTML = '';
  // apply country filter
  const selected = $countryFilter?.value || 'all';
  const list = selected === 'all' ? products : products.filter(x=>x.country===selected);
  list.forEach((p, idx) => {
    const el = document.createElement('article');
    el.className = 'product';
    el.dataset.id = p.id;
    el.innerHTML = `
      <div class="thumb">${p.img ? `<img src="${p.img}" alt="${p.title}">` : `${p.flag} ${p.title.split(' ')[0]}`}</div>
      <h4 class="title">${p.title}</h4>
  <div class="muted">Uppruni: ${p.country}</div>
      <div class="price">${formatPrice(p.price)}</div>
      <div class="actions">
  <button data-id="${p.id}" class="add">Bæta við</button>
  <button data-id="${p.id}" class="secondary">Skoða</button>
  <button data-id="${p.id}" class="edit-country">Breyta landi</button>
  <button data-id="${p.id}" class="edit-name">Breyta nafni</button>
      </div>
    `;
    $products.appendChild(el);
  });
}

// allow double-click on product title to edit name
document.addEventListener('dblclick', (e)=>{
  const titleEl = e.target.closest('.title');
  if(!titleEl) return;
  const productEl = titleEl.closest('.product');
  if(!productEl) return;
  const id = productEl.dataset.id;
  const p = products.find(x=>x.id===id);
  if(!p) return;
  const newName = prompt('Breyta nafni vörunnar:', p.title || '');
  if(newName !== null){ p.title = newName; renderProducts(); }
});

function renderCart(){
  $cartItems.innerHTML = '';
  if(cart.length === 0){
    $cartItems.innerHTML = '<li>Karfa tóm</li>';
  } else {
    cart.forEach(item => {
      const li = document.createElement('li');
      li.textContent = `${item.title} — ${formatPrice(item.price)} x ${item.qty}`;
      $cartItems.appendChild(li);
    });
  }
  const totalQty = cart.reduce((s,i)=>s+i.qty,0);
  $cartCount.textContent = totalQty;
  localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(id){
  const p = products.find(x=>x.id===id);
  if(!p) return;
  const existing = cart.find(x=>x.id===id);
  if(existing) existing.qty += 1;
  else cart.push({ id:p.id, title:p.title, price:p.price, qty:1 });
  renderCart();
}

document.addEventListener('click', (e)=>{
  if(e.target.matches('button.add')){
    addToCart(e.target.dataset.id);
  }
  if(e.target.matches('button.secondary')){
    const id = e.target.dataset.id;
    const p = products.find(x=>x.id===id);
    alert(p.title + " — " + formatPrice(p.price));
  }
});

// delegated handler for edit-name buttons
document.addEventListener('click', (e)=>{
  if(e.target.matches('.edit-name')){
    const id = e.target.dataset.id;
    const p = products.find(x=>x.id===id);
    if(!p) return;
    const newName = prompt('Sláðu inn nýtt nafn vöru:', p.title || '');
    if(newName !== null){
      p.title = newName;
      renderProducts();
    }
  }
});

$clear?.addEventListener('click', ()=>{ cart = []; renderCart(); });

renderProducts();
renderCart();

// populate country filter
function populateCountries(){
  // start from countries present in the products
  const countriesSet = new Set(products.map(p=>p.country));
  // also include the visible language names from the language selector
  const langSelect = document.getElementById('lang-select');
  if(langSelect){
    Array.from(langSelect.options).forEach(o=>{
      const txt = (o.textContent || o.innerText || '').trim();
      if(txt) countriesSet.add(txt);
    });
  }
  const countries = Array.from(countriesSet);
  // sort using localeCompare for nicer ordering
  countries.sort((a,b)=> a.localeCompare(b, 'is', {sensitivity: 'base'}));
  countries.forEach(c=>{
    const opt = document.createElement('option');
    opt.value = c;
    // try to find a flag if this country matches a product country
    const item = products.find(p=>p.country===c);
    opt.textContent = `${item?.flag || ''} ${c}`;
    $countryFilter?.appendChild(opt);
  });
}

populateCountries();

$countryFilter?.addEventListener('change', ()=>{
  renderProducts();
});

// language translations
const i18n = {
  is: {
    cart_label: 'Karfa',
    filter_label: 'Sía eftir landi',
    clear_cart: 'Tæma körfu',
    empty_cart: 'Karfa tóm',
    add: 'Bæta við',
    view: 'Skoða',
    origin: 'Uppruni'
  },
  es: {
    cart_label: 'Carrito',
    filter_label: 'Filtrar por país',
    clear_cart: 'Vaciar carrito',
    empty_cart: 'Carrito vacío',
    add: 'Añadir',
    view: 'Ver',
    origin: 'Origen'
  },
  en: {
    cart_label: 'Cart',
    filter_label: 'Filter by country',
    clear_cart: 'Clear cart',
    empty_cart: 'Cart is empty',
    add: 'Add',
    view: 'View',
    origin: 'Origin'
  }
};

const $lang = document.getElementById('lang-select');
let currentLang = localStorage.getItem('lang') || 'is';
if($lang) $lang.value = currentLang;

function translatePage(){
  const dict = i18n[currentLang] || i18n['is'];
  document.querySelectorAll('[data-i18n]').forEach(el=>{
    const key = el.getAttribute('data-i18n');
    if(dict[key]) el.textContent = dict[key];
  });
  // update some static labels
  const filterLabel = document.querySelector('label[for="country-filter"]');
  if(filterLabel) filterLabel.textContent = dict['filter_label'];
  // update buttons text inside products
  document.querySelectorAll('.actions button.add').forEach(b=>b.textContent = dict['add']);
  document.querySelectorAll('.actions button.secondary').forEach(b=>b.textContent = dict['view']);
  document.querySelectorAll('.cart-panel h3').forEach(h=>h.textContent = dict['cart_label']);
  // empty cart message
  if(cart.length===0){
    $cartItems.innerHTML = `<li>${dict['empty_cart']}</li>`;
  }
}

if($lang){
  $lang.addEventListener('change', ()=>{
    currentLang = $lang.value;
    localStorage.setItem('lang', currentLang);
    translatePage();
  });
}

// edit-country button handler (delegated)
document.addEventListener('click', (e)=>{
  if(e.target.matches('.edit-country')){
    const id = e.target.dataset.id;
    const p = products.find(x=>x.id===id);
    if(!p) return;
    const newCountry = prompt('Sláðu inn upprunaland fyrir þessa vöru:', p.country || '');
    if(newCountry!==null){
      p.country = newCountry;
      // try to guess flag emoji by simple map (small set); include common names in multiple languages
      const map = {
        'España':'🇪🇸','Spánn':'🇪🇸',
        'Reino Unido':'🇬🇧','Bretland':'🇬🇧',
        'Japón':'🇯🇵','Japan':'🇯🇵',
        'Estados Unidos':'🇺🇸','Bandaríkin':'🇺🇸',
        'Noruega':'🇳🇴','Noregur':'🇳🇴',
        'Ísland':'🇮🇸'
      };
      p.flag = map[newCountry] || '';
      populateCountries();
      renderProducts();
    }
  }
});

// run detection of extra images after initial render
detectExtraImages();

// apply initial translation
translatePage();
// This file contains the JavaScript code for the website. 
// It includes a simple function to display an alert when the page loads.

document.addEventListener('DOMContentLoaded', function() {
  alert('Velkomin á einföldu síðuna!');
});

// --- Inline SVG editor: load SVG into the page so user can edit title, subtitle and background image ---
(() => {
  const svgContainer = document.getElementById('svg-container');
  const editBtn = document.getElementById('edit-site');
  const saveBtn = document.getElementById('save-site');
  const cancelBtn = document.getElementById('cancel-edit');
  const editorPanel = document.getElementById('svg-editor-controls');
  let originalSvgText = null;

  async function loadInlineSvg(){
    try{
      const res = await fetch('assets/website.svg');
      const text = await res.text();
      originalSvgText = text;
      svgContainer.innerHTML = text;
      attachDblclickEditors();
    }catch(e){
      svgContainer.textContent = 'Ekki tókst að hlaða SVG: ' + e;
    }
  }

  function attachDblclickEditors(){
    const svgEl = svgContainer.querySelector('svg');
    if(!svgEl) return;
    const titleEl = svgEl.querySelector('#site-title');
    const subtitleEl = svgEl.querySelector('#site-subtitle');
    [titleEl, subtitleEl].forEach(el=>{
      if(!el) return;
      el.style.cursor = 'text';
      el.addEventListener('dblclick', ()=>{
        const newText = prompt('Breyta texta:', el.textContent || '');
        if(newText !== null) el.textContent = newText;
      });
    });
  }

  function showEditor(){
    const svgEl = svgContainer.querySelector('svg');
  if(!svgEl) return alert('SVG ekki hlaðið');
    // find editable elements
    const titleEl = svgEl.querySelector('#site-title');
    const subtitleEl = svgEl.querySelector('#site-subtitle');
    const bgImageEl = svgEl.querySelector('#bgImage image');

    // build editor UI
    editorPanel.innerHTML = '';
    editorPanel.classList.remove('hide');
    editorPanel.setAttribute('aria-hidden','false');

    const titleLabel = document.createElement('label');
  titleLabel.textContent = 'Titill (SVG)';
    const titleInput = document.createElement('input');
    titleInput.type = 'text';
    titleInput.value = titleEl ? titleEl.textContent : '';
    titleInput.style.width = '300px';

    const subLabel = document.createElement('label');
  subLabel.textContent = 'Undirtitill (SVG)';
    const subInput = document.createElement('input');
    subInput.type = 'text';
    subInput.value = subtitleEl ? subtitleEl.textContent : '';
    subInput.style.width = '400px';

  const imgLabel = document.createElement('label');
  imgLabel.textContent = 'Bakgrunnsmynd';
  const imgSelect = document.createElement('select');
    // populate with images that exist in the assets folder
    const candidates = [
      'Sin título.png','image.png','image copy.png',
      'product1.png','product2.png','product3.png','product4.png','product5.png','product6.png','product7.png'
    ];
    candidates.forEach(name=>{
      const opt = document.createElement('option');
      opt.value = name;
      opt.textContent = name;
      imgSelect.appendChild(opt);
    });
    // set current value if present
    if(bgImageEl){
      const href = bgImageEl.getAttribute('href') || bgImageEl.getAttribute('xlink:href') || '';
      for(const o of imgSelect.options){ if(o.value === href) o.selected = true; }
    }

    // file input for uploading a local image to embed as data URL
    const uploadLabel = document.createElement('label');
  uploadLabel.textContent = 'Eða hlaða upp staðbundinni mynd (embed)';
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*';
    fileInput.style.display = 'block';
    fileInput.addEventListener('change', (ev)=>{
      const f = ev.target.files && ev.target.files[0];
      if(!f) return;
      const reader = new FileReader();
      reader.onload = ()=>{
        const data = reader.result;
        if(bgImageEl) bgImageEl.setAttribute('href', data);
        // add or select a pseudo-option to indicate embedded image
        let embeddedOpt = Array.from(imgSelect.options).find(o=>o.value === data);
        if(!embeddedOpt){ embeddedOpt = document.createElement('option'); embeddedOpt.value = data; embeddedOpt.textContent = 'hlaðin-mynd'; imgSelect.appendChild(embeddedOpt); }
        embeddedOpt.selected = true;
      };
      reader.readAsDataURL(f);
    });

    // wire inputs to update svg live
    titleInput.addEventListener('input', ()=>{
      if(titleEl) titleEl.textContent = titleInput.value;
    });
    subInput.addEventListener('input', ()=>{
      if(subtitleEl) subtitleEl.textContent = subInput.value;
    });
    imgSelect.addEventListener('change', ()=>{
      if(bgImageEl) bgImageEl.setAttribute('href', imgSelect.value);
    });

    // include upload controls in the panel
    editorPanel.appendChild(document.createElement('br'));
    editorPanel.appendChild(uploadLabel);
    editorPanel.appendChild(document.createElement('br'));
    editorPanel.appendChild(fileInput);

    // layout the editor panel
    const br = document.createElement('br');
    editorPanel.appendChild(titleLabel);
    editorPanel.appendChild(document.createElement('br'));
    editorPanel.appendChild(titleInput);
    editorPanel.appendChild(br.cloneNode());
    editorPanel.appendChild(subLabel);
    editorPanel.appendChild(document.createElement('br'));
    editorPanel.appendChild(subInput);
    editorPanel.appendChild(br.cloneNode());
    editorPanel.appendChild(imgLabel);
    editorPanel.appendChild(document.createElement('br'));
    editorPanel.appendChild(imgSelect);

    // toggle header buttons
    editBtn.classList.add('hide');
    saveBtn.classList.remove('hide');
    cancelBtn.classList.remove('hide');
  }

  function hideEditor(){
    editorPanel.classList.add('hide');
    editorPanel.setAttribute('aria-hidden','true');
    editorPanel.innerHTML = '';
    editBtn.classList.remove('hide');
    saveBtn.classList.add('hide');
    cancelBtn.classList.add('hide');
  }

  function saveSvg(){
    const svgEl = svgContainer.querySelector('svg');
  if(!svgEl) return alert('SVG ekki hlaðið');
    // serialize and download
    const serializer = new XMLSerializer();
    let source = serializer.serializeToString(svgEl);
    // add xml header
    if(!source.match(/^<\?xml/)) source = '<?xml version="1.0" encoding="UTF-8"?>\n' + source;
    const blob = new Blob([source], {type: 'image/svg+xml;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'website-edited.svg';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    hideEditor();
    // try to POST the SVG to a local server (server-save-svg.js) to apply directly
    try{
      fetch('http://localhost:3030/save-svg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ svg: source })
      }).then(r=>r.json()).then(json=>{
        if(json && json.ok){
          alert('SVG beitt í geymslunni: ' + (json.path || 'simple-website/assets/website.svg'));
        } else {
          alert('SVG hlaðið niður. Ekki var hægt að beita því sjálfkrafa.\n\nÁstæðan: ' + (json && json.error ? json.error : 'óvænt svar') + '\n\nÞú getur beitt handvirkt: node tools/apply-svg.js website-edited.svg');
        }
      }).catch(err=>{
        alert('SVG hlaðið niður. Ekki tókst að tengjast staðbundnum þjón til að beita breytingum.\n\nKeyrðu í rót verkefnisins til að beita handvirkt:\nnode tools/apply-svg.js website-edited.svg\n\nEða til að beita sjálfvirkt, keyrðu í annarri flugstöð:\nnode tools/server-save-svg.js\n\nVilla: ' + err);
      });
    }catch(e){
      // ignore
    }
  }

  function cancelEdit(){
    // restore original SVG
    if(originalSvgText){ svgContainer.innerHTML = originalSvgText; }
    hideEditor();
  }

  // wire buttons
  if(editBtn) editBtn.addEventListener('click', ()=>{ showEditor(); });
  if(saveBtn) saveBtn.addEventListener('click', ()=>{ saveSvg(); });
  if(cancelBtn) cancelBtn.addEventListener('click', ()=>{ cancelEdit(); });

  // load immediately
  loadInlineSvg();
})();

// CTA button scroll for portada
document.addEventListener('click', (e)=>{
  if(e.target && e.target.id === 'cta-view'){
    const products = document.getElementById('products');
    if(products) products.scrollIntoView({behavior:'smooth', block:'start'});
  }
});