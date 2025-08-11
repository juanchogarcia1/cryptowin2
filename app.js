
const BOARDS = [{"name": "Seed of Success", "price": 10, "earn": 20, "required": 2}, {"name": "Cash Boost", "price": 15, "earn": 30, "required": 4}, {"name": "Golden Path", "price": 30, "earn": 60, "required": 8}, {"name": "Epic Level", "price": 45, "earn": 90, "required": 16}, {"name": "Millionaire Legacy 1", "price": 70, "earn": 140, "required": 32}, {"name": "Millionaire Legacy 2", "price": 140, "earn": 280, "required": 64}, {"name": "Millionaire Legacy 3", "price": 200, "earn": 400, "required": 128}, {"name": "Millionaire Legacy 4", "price": 400, "earn": 800, "required": 256}, {"name": "Millionaire Legacy 5", "price": 700, "earn": 1400, "required": 512}, {"name": "Millionaire Legacy 6", "price": 1400, "earn": 2800, "required": 1024}, {"name": "Millionaire Legacy 7", "price": 2000, "earn": 4000, "required": 2048}, {"name": "Millionaire Legacy 8", "price": 4000, "earn": 8000, "required": 4096}];

// DEMO state: start each mesa with 0 joined (you can change)
let joined = BOARDS.map(b => 0);

function el(tag, attrs={}, children=[]) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k,v]) => {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.substring(2), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  });
  children.forEach(c => e.appendChild(c));
  return e;
}

function bubble(label, cls='person') {
  const d = el('div', {class: cls});
  d.textContent = label;
  return d;
}

function renderPeopleStrip(req, have) {
  const wrap = el('div', {class:'people'});
  const maxBubbles = 12;
  const show = Math.min(req, maxBubbles-1); // reserve one for +N if needed
  for (let i=0; i<show; i++) {
    wrap.appendChild(bubble('', i<have ? 'person full':'person'));
  }
  if (req > maxBubbles-1) {
    const remaining = req - (maxBubbles-1);
    wrap.appendChild(bubble('+'+remaining, 'person more'));
  }
  return wrap;
}

function renderBoardCard(i, mount) {
  const b = BOARDS[i];
  const req = b.required;
  const have = Math.min(joined[i], req);
  const faltan = Math.max(0, req - have);
  const pct = Math.round((have/req)*100);

  const header = el('div',{class:'head'},[
    el('span',{class:'name', html:b.name}),
    el('span',{class:'badge', html: i===0 ? 'Disponible' : 'Auto-upgrade'})
  ]);

  const body = el('div',{class:'body'},[
    el('div',{class:'kv'},[ el('span',{html:'Precio'}), el('span',{html:`<strong>${b.price} USDT</strong>`}) ]),
    el('div',{class:'kv'},[ el('span',{html:'Ganancia disponible'}), el('span',{html:`<strong>${b.earn} USDT</strong>`}) ]),
    el('div',{class:'row'},[ el('span',{class:'small', html:`Faltan <strong>${faltan}</strong> de <strong>${req}</strong> personas`}), el('span',{class:'small', html:`Progreso: <strong>${pct}%</strong>`}) ]),
    el('div',{class:'progress'},[ el('span',{style:`width:${pct}%`}) ]),
    renderPeopleStrip(req, have)
  ]);

  const btnDetails = el('button',{class:'btn', onClick:()=>openModal(i)}, [document.createTextNode('Detalles')]);
  const canBuy = i===0;
  const btnAction = el('button', {class:'btn', ...(canBuy?{}:{disabled:true}), onClick:()=>{ if(canBuy) alert('Comprar (demo)'); } }, [document.createTextNode(canBuy?'Comprar':'Bloqueado')]);
  const btnAdd1 = el('button',{class:'btn secondary', onClick:()=>{ if(joined[i]<req){ joined[i]++; mount.innerHTML=''; mount.appendChild(renderBoardCard(i, mount)); checkAutoAdvance(i); } } },[document.createTextNode('+1 (demo)')]);
  const btnAdd10 = el('button',{class:'btn secondary', onClick:()=>{ if(joined[i]<req){ joined[i]=Math.min(req, joined[i]+10); mount.innerHTML=''; mount.appendChild(renderBoardCard(i, mount)); checkAutoAdvance(i); } } },[document.createTextNode('+10 (demo)')]);

  const foot = el('div',{class:'foot'},[ btnDetails, btnAction, btnAdd1, btnAdd10 ]);

  const card = el('div',{class:'board'},[ header, body, foot ]);
  return card;
}

function checkAutoAdvance(i) {
  // demo: when mesa i completes, "activa" la siguiente visualmente (no backend)
  if (joined[i] >= BOARDS[i].required && i+1 < BOARDS.length) {
    const next = document.querySelectorAll('.board .badge')[i+1];
    if (next) next.textContent = 'Disponible';
  }
}

function mountBoards(){
  const wrap = document.getElementById('boards-wrap');
  wrap.innerHTML = '';
  BOARDS.forEach((b,i)=>{
    const holder = el('div');
    holder.appendChild(renderBoardCard(i, holder));
    wrap.appendChild(holder);
  });
}

function ensureModal(){
  let backdrop = document.querySelector('.modal-backdrop');
  if (backdrop) return backdrop;
  backdrop = el('div',{class:'modal-backdrop'});
  backdrop.innerHTML = `
   <div class="modal" role="dialog" aria-modal="true">
     <h3 id="modal-title">Detalles de la mesa</h3>
     <div class="kv"><span>Nombre</span> <span id="m-name" style="font-weight:700"></span></div>
     <div class="kv"><span>Precio</span> <span id="m-price" style="font-weight:700"></span></div>
     <div class="kv"><span>Ganancia</span> <span id="m-earn" style="font-weight:700"></span></div>
     <div class="kv"><span>Comisión ingreso</span> <span>5%</span></div>
     <div class="kv"><span>Comisión retiro</span> <span>5%</span></div>
     <p class="small">Modelo: 2×n con derrame global. Solo se compra la primera mesa; las demás avanzan con los referidos que se van sumando (auto-ascenso).</p>
     <div class="actions">
       <button class="btn secondary" id="m-close">Cerrar</button>
       <button class="btn" id="m-action">Comprar</button>
     </div>
   </div>`;
  document.body.appendChild(backdrop);
  backdrop.addEventListener('click', (e)=>{ if(e.target===backdrop) backdrop.style.display='none'; });
  backdrop.querySelector('#m-close').addEventListener('click', ()=> backdrop.style.display='none' );
  return backdrop;
}

function openModal(i){
  const b = BOARDS[i];
  const bd = ensureModal();
  bd.querySelector('#m-name').textContent = b.name;
  bd.querySelector('#m-price').textContent = b.price + ' USDT';
  bd.querySelector('#m-earn').textContent = b.earn + ' USDT';
  const act = bd.querySelector('#m-action');
  if (i===0) { act.textContent='Comprar'; act.disabled=false; }
  else { act.textContent='Bloqueado (avance automático)'; act.disabled=true; }
  bd.style.display='flex';
}

document.addEventListener('DOMContentLoaded', () => {
  mountBoards();
});
