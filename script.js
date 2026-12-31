const state = {
  bread: 'milk',
  breadName: '生吐司原味',
  cream: 'vanilla',
  creamName: '北海道香草鮮奶油',
  fruits: [],
  hasTopBread: false,
  isCut: false
};

const PALETTE = {
  bread: {
    milk: { crust: '#D89E58', crumb: '#FFFDF7' },
    brioche: { crust: '#C88437', crumb: '#FFE8A3' },
    matcha: { crust: '#7B995E', crumb: '#CBE0B4' },
    cocoa: { crust: '#694533', crumb: '#A97D66' }
  },
  cream: {
    vanilla: '#FFFDF5',
    strawberry: '#FFD6DF',
    custard: '#FFEA9F',
    matcha: '#D7EAC4'
  }
};

const bottomToastEl = document.getElementById('bottom-toast');
const topToastEl = document.getElementById('top-toast');
const bottomCreamEl = document.getElementById('bottom-cream');
const topCreamEl = document.getElementById('top-cream');
const fruitLayerEl = document.getElementById('fruit-layer');
const emptyPromptEl = document.getElementById('empty-prompt');

const btnToggleTop = document.getElementById('btn-toggle-top');
const btnCut = document.getElementById('btn-cut');
const btnRandom = document.getElementById('btn-random');
const btnReset = document.getElementById('btn-reset');
const btnDownload = document.getElementById('btn-download');

const assemblyView = document.getElementById('assembly-view');
const crossSectionView = document.getElementById('cross-section-view');
const pillBuild = document.getElementById('pill-build');
const pillCut = document.getElementById('pill-cut');

const summaryBread = document.getElementById('summary-bread');
const summaryCream = document.getElementById('summary-cream');
const summaryFruits = document.getElementById('summary-fruits');
const customTitleInput = document.getElementById('custom-title');
const sandoNameTag = document.getElementById('sando-name-tag');
const healingScoreEl = document.getElementById('healing-score');
const meterFillEl = document.getElementById('meter-fill');
const chefNoteEl = document.getElementById('chef-note');

function init() {
  document.querySelectorAll('.item-card').forEach(card => {
    card.addEventListener('click', () => {
      const { type, value, name } = card.dataset;
      card.parentElement.querySelectorAll('.item-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      if (type === 'bread') { state.bread = value; state.breadName = name; }
      else { state.cream = value; state.creamName = name; }
      render();
    });
  });

  document.querySelectorAll('.fruit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.isCut) state.isCut = false;
      if (state.fruits.length >= 5) {
        chefNoteEl.textContent = '🍓 哎呀！鮮奶油已經塞滿 5 個水果囉，點擊盤子上的水果可以先拿掉一顆～';
        return;
      }
      state.fruits.push({
        id: Date.now() + Math.random(),
        type: btn.dataset.fruit,
        name: btn.dataset.name,
        emoji: btn.dataset.emoji
      });
      autoSuggestName();
      render();
    });
  });

  btnToggleTop.addEventListener('click', () => {
    if (state.isCut) { state.isCut = false; state.hasTopBread = false; }
    else { state.hasTopBread = !state.hasTopBread; }
    render();
  });

  btnCut.addEventListener('click', () => {
    if (state.fruits.length === 0) return;
    state.hasTopBread = true;
    state.isCut = !state.isCut;
    render();
  });

  btnRandom.addEventListener('click', () => {
    const breads = [
      { v: 'milk', n: '生吐司原味' }, { v: 'brioche', n: '奶油布里歐' },
      { v: 'matcha', n: '宇治抹茶吐司' }, { v: 'cocoa', n: '可可生吐司' }
    ];
    const creams = [
      { v: 'vanilla', n: '北海道香草鮮奶油' }, { v: 'strawberry', n: '粉紅草莓卡士達' },
      { v: 'custard', n: '濃郁布丁卡士達' }, { v: 'matcha', n: '靜岡抹茶奶霜' }
    ];
    const fruitPool = [
      { type: 'strawberry', name: '大湖草莓', emoji: '🍓' }, { type: 'kiwi', name: '綠奇異果', emoji: '🥝' },
      { type: 'mango', name: '愛文芒果', emoji: '🥭' }, { type: 'orange', name: '砂糖橘子', emoji: '🍊' },
      { type: 'grape', name: '麝香綠葡萄', emoji: '🍇' }, { type: 'banana', name: '焦糖香蕉', emoji: '🍌' },
      { type: 'peach', name: '水蜜桃', emoji: '🍑' }, { type: 'blueberry', name: '野生藍莓', emoji: '🫐' }
    ];
    const pickBread = breads[Math.floor(Math.random() * breads.length)];
    const pickCream = creams[Math.floor(Math.random() * creams.length)];
    const f1 = fruitPool[Math.floor(Math.random() * fruitPool.length)];
    const f2 = fruitPool[Math.floor(Math.random() * fruitPool.length)];

    state.bread = pickBread.v; state.breadName = pickBread.n;
    state.cream = pickCream.v; state.creamName = pickCream.n;
    state.fruits = [{ ...f1, id: 1 }, { ...f2, id: 2 }, { ...f1, id: 3 }];
    state.hasTopBread = true;
    state.isCut = true;

    syncActiveButtons();
    autoSuggestName();
    render();
  });

  btnReset.addEventListener('click', () => {
    state.fruits = []; state.hasTopBread = false; state.isCut = false;
    customTitleInput.value = '奶呼呼雲朵水果三明治';
    render();
  });

  customTitleInput.addEventListener('input', () => {
    sandoNameTag.textContent = customTitleInput.value || '特製水果三明治';
  });

  btnDownload.addEventListener('click', downloadPostcard);
  render();
}

function syncActiveButtons() {
  document.querySelectorAll('#bread-options .item-card').forEach(c => c.classList.toggle('active', c.dataset.value === state.bread));
  document.querySelectorAll('#cream-options .item-card').forEach(c => c.classList.toggle('active', c.dataset.value === state.cream));
}

function autoSuggestName() {
  if (!state.fruits.length) return;
  const mainFruit = state.fruits[0].name.replace(/^大湖|綠|愛文|砂糖|麝香|焦糖|野生/, '');
  const creamShort = state.cream === 'vanilla' ? '雲朵' : state.cream === 'strawberry' ? '粉紅甜心' : state.cream === 'custard' ? '布丁奶香' : '森半抹茶';
  const suggested = `${creamShort}${mainFruit}三明治`;
  customTitleInput.value = suggested;
  sandoNameTag.textContent = suggested;
}

function render() {
  bottomToastEl.className = `toast-slice bottom-toast toast-${state.bread}`;
  topToastEl.className = `toast-slice top-toast toast-${state.bread} ${state.hasTopBread ? '' : 'hidden'}`;
  bottomCreamEl.className = `cream-layer bottom-cream cream-${state.cream}`;
  topCreamEl.className = `cream-layer top-cream cream-${state.cream} ${state.hasTopBread ? '' : 'hidden'}`;

  fruitLayerEl.innerHTML = '';
  if (!state.fruits.length) {
    fruitLayerEl.appendChild(emptyPromptEl);
    emptyPromptEl.classList.remove('hidden');
  } else {
    state.fruits.forEach(item => {
      const span = document.createElement('span');
      span.className = 'placed-fruit';
      span.textContent = item.emoji;
      span.addEventListener('click', () => {
        state.fruits = state.fruits.filter(f => f.id !== item.id);
        if (!state.fruits.length) state.isCut = false;
        render();
      });
      fruitLayerEl.appendChild(span);
    });
  }

  if (state.isCut) {
    assemblyView.classList.add('hidden');
    crossSectionView.classList.remove('hidden');
    pillBuild.classList.remove('active');
    pillCut.classList.add('active');
    btnCut.textContent = '🔙 返回繼續調整';
    renderCrossSectionSVG();
  } else {
    assemblyView.classList.remove('hidden');
    crossSectionView.classList.add('hidden');
    pillBuild.classList.add('active');
    pillCut.classList.remove('active');
    btnCut.textContent = '🔪 切開看橫切面！';
  }

  btnToggleTop.textContent = state.hasTopBread ? '👐 掀開頂部吐司' : '🍞 蓋上頂部吐司';
  btnCut.disabled = state.fruits.length === 0;

  summaryBread.textContent = state.breadName;
  summaryCream.textContent = state.creamName;
  summaryFruits.textContent = state.fruits.length ? state.fruits.map(f => `${f.emoji}${f.name}`).join('、') : '尚未放入水果';

  const uniqueFruits = new Set(state.fruits.map(f => f.type)).size;
  const score = Math.min(100, 72 + state.fruits.length * 4 + uniqueFruits * 3 + (state.hasTopBread ? 5 : 0));
  healingScoreEl.textContent = `${score}%`;
  meterFillEl.style.width = `${score}%`;
  sandoNameTag.textContent = customTitleInput.value || '特製水果三明治';
}

function renderCrossSectionSVG() {
  const bColor = PALETTE.bread[state.bread];
  const cColor = PALETTE.cream[state.cream];
  const slots = [
    { x: 180, y: 145, scale: 1.05 }, { x: 132, y: 175, scale: 0.92 },
    { x: 228, y: 175, scale: 0.92 }, { x: 156, y: 112, scale: 0.80 },
    { x: 204, y: 112, scale: 0.80 }
  ];
  const fruitSVGs = state.fruits.map((f, i) => {
    const p = slots[i] || slots[0];
    return `<g transform="translate(${p.x}, ${p.y}) scale(${p.scale})">${getSingleFruitCutSVG(f.type)}</g>`;
  }).join('');

  document.getElementById('sando-svg-container').innerHTML = `
    <svg viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <clipPath id="fillingClip"><polygon points="180,52 68,216 292,216" /></clipPath>
      </defs>
      <ellipse cx="180" cy="236" rx="158" ry="22" fill="#F4EAD7" />
      <ellipse cx="180" cy="232" rx="146" ry="17" fill="#FFFDF9" stroke="#EADBC3" stroke-width="2" />
      <path d="M180 28 L322 224 Q326 232 314 232 L46 232 Q34 232 38 224 Z" fill="${bColor.crust}" stroke="${bColor.crust}" stroke-width="8" stroke-linejoin="round"/>
      <path d="M180 38 L310 222 L50 222 Z" fill="${bColor.crumb}" stroke="${bColor.crumb}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M180 56 L290 214 L70 214 Z" fill="${cColor}" stroke="#F3E5CE" stroke-width="1.5" stroke-linejoin="round"/>
      <g clip-path="url(#fillingClip)">
        <circle cx="130" cy="180" r="36" fill="#FFFFFF" opacity="0.35"/>
        <circle cx="225" cy="185" r="38" fill="#FFFFFF" opacity="0.35"/>
        ${fruitSVGs}
      </g>
      <circle cx="164" cy="198" r="2.6" fill="#7A5C48" opacity="0.75"/>
      <circle cx="196" cy="198" r="2.6" fill="#7A5C48" opacity="0.75"/>
      <path d="M176 201 Q180 205 184 201" fill="none" stroke="#7A5C48" stroke-width="2" stroke-linecap="round" opacity="0.75"/>
    </svg>
  `;
}

function getSingleFruitCutSVG(type) {
  switch (type) {
    case 'strawberry': return `<path d="M0 -22 C18 -22 24 -4 0 22 C-24 -4 -18 -22 0 -22 Z" fill="#FF6B81"/><path d="M0 -15 C11 -15 14 -3 0 14 C-14 -3 -11 -15 0 -15 Z" fill="#FF9EB0"/><path d="M-10 -21 L0 -15 L10 -21 L5 -26 L0 -22 L-5 -26 Z" fill="#6BCB77"/>`;
    case 'kiwi': return `<circle cx="0" cy="0" r="21" fill="#8CD867"/><ellipse cx="0" cy="0" rx="9" ry="7" fill="#F4FCE8"/>`;
    case 'mango': return `<rect x="-18" y="-15" width="36" height="30" rx="12" fill="#FFB703" transform="rotate(-10)"/><rect x="-12" y="-9" width="24" height="18" rx="8" fill="#FFD166" transform="rotate(-10)"/>`;
    case 'orange': return `<circle cx="0" cy="0" r="21" fill="#FF9F1C"/><circle cx="0" cy="0" r="17" fill="#FFF8EB"/><path d="M0 0 L0 -15 A15 15 0 0 1 13 -7 Z" fill="#FFBF69"/>`;
    case 'grape': return `<circle cx="-10" cy="0" r="12" fill="#A7E074"/><circle cx="10" cy="0" r="12" fill="#95D660"/>`;
    case 'banana': return `<circle cx="0" cy="0" r="18" fill="#FFE680"/><circle cx="0" cy="0" r="14" fill="#FFF7CC"/>`;
    case 'peach': return `<path d="M0 -16 C16 -22 24 -2 0 18 C-24 -2 -16 -22 0 -16 Z" fill="#FF9E9E"/>`;
    default: return `<circle cx="-9" cy="-4" r="9" fill="#5E7CE2"/><circle cx="9" cy="-3" r="8.5" fill="#4A69D4"/>`;
  }
}

function downloadPostcard() {
  if (!state.isCut) {
    if (!state.fruits.length) return;
    state.hasTopBread = true; state.isCut = true; render();
  }
  const canvas = document.getElementById('export-canvas');
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFDF6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#5C4738';
  ctx.font = 'bold 30px "Quicksand", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  const title = customTitleInput.value || '奶呼呼水果三明治';
  ctx.fillText(`☁️ ${title} ☁️`, canvas.width / 2, 92);

  const svgEl = document.querySelector('#sando-svg-container svg');
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svgEl)], { type: 'image/svg+xml;charset=utf-8' }));
  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 190, 125, 420, 315);
    URL.revokeObjectURL(url);
    ctx.fillStyle = '#8C7362';
    ctx.font = '600 20px "Quicksand", "Noto Sans TC", sans-serif';
    ctx.fillText(`${state.breadName} × ${state.creamName}`, canvas.width / 2, 485);
    ctx.fillText(`夾心水果：${state.fruits.map(f => f.name).join('・')}`, canvas.width / 2, 520);
    const link = document.createElement('a');
    link.download = `${title}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };
  img.src = url;
}

init();
