// ==================== VELO BANK SIMULATION APP ====================
const DEFAULT_PIN = '1974';
const STORAGE_KEY = 'velo_bank_state_v1';

const CARD_CATALOG = [
  {
    id: 'standard',
    name: 'البطاقة الأساسية (Standard)',
    network: 'Visa / مدى',
    image: './assets/images/card-standard.png',
    cashback: '0.5%',
    fee: 'مجانية مدى الحياة',
    desc: 'مثالية للمشتريات اليومية والتحويلات الفورية بدون رسوم سنوية.'
  },
  {
    id: 'advanced',
    name: 'البطاقة المتقدمة (Advanced)',
    network: 'Mastercard',
    image: './assets/images/card-advanced.png',
    cashback: '1.5%',
    fee: 'مجانية في المحاكاة',
    desc: 'مصممة للسفر والمدفوعات العالمية مع كاش باك 1.5% وتأمين سفر.'
  },
  {
    id: 'elite',
    name: 'بطاقة النخبة (Elite Platinum)',
    network: 'Visa Platinum',
    image: './assets/images/card-elite.png',
    cashback: '2.5%',
    fee: 'مجانية في المحاكاة',
    desc: 'بطاقة بلاتينية فاخرة بحدود مرتفعة ودخول غير محدود لصالات المطارات.'
  },
  {
    id: 'chameleon',
    name: 'البطاقة الحرباء (Chameleon)',
    network: 'Visa Platinum / مدى',
    image: './assets/images/card-chameleon.png',
    cashback: '2.0%',
    fee: 'ميزة VELO الحصرية',
    desc: 'توجّه عمليات الدفع تلقائياً بين حساباتك الفرعية حسب نوع المتجر والعملة.'
  }
];

const INITIAL_STATE = {
  accounts: [
    { id: 'main', name: 'الحساب الجاري الرئيسي', balance: 4500000, goal: 4500000, isMain: true },
    { id: 'savings', name: 'محفظة الادخار الذكي', balance: 0, goal: 1500000, isMain: false },
    { id: 'invest', name: 'محفظة الاستثمار العقاري', balance: 0, goal: 2000000, isMain: false },
    { id: 'travel', name: 'محفظة السفر والترفيه', balance: 0, goal: 300000, isMain: false }
  ],
  cards: [
    {
      uid: 'card-init-1',
      typeId: 'standard',
      holder: 'KHALID AL-SULAIMAN',
      number: '4532 8910 4421 1974',
      expiry: '11/31',
      cvv: '842',
      linkedAccountId: 'main',
      frozen: false,
      showDetails: false
    }
  ],
  transactions: [
    {
      id: 'tx-1',
      title: 'رصيد افتتاحي — الحساب الجاري الرئيسي',
      meta: 'إيداع بنكي معتمد',
      amount: 4500000
    }
  ]
};

let state = loadState();
let enteredPin = '';
let selectedCatalogId = 'advanced';

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return JSON.parse(JSON.stringify(INITIAL_STATE));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatMoney(num) {
  return Number(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => toast.classList.add('hidden'), 3000);
}

// ==================== LOCK SCREEN LOGIC ====================
const lockScreen = document.getElementById('lock-screen');
const appShell = document.getElementById('app-shell');
const dots = document.querySelectorAll('#pin-dots .dot');
const pinError = document.getElementById('pin-error');

function updatePinDots() {
  dots.forEach((dot, idx) => {
    dot.classList.toggle('filled', idx < enteredPin.length);
  });
}

function handlePinDigit(digit) {
  if (enteredPin.length >= 4) return;
  enteredPin += digit;
  pinError.textContent = '';
  updatePinDots();

  if (enteredPin.length === 4) {
    setTimeout(() => {
      if (enteredPin === DEFAULT_PIN) {
        lockScreen.classList.add('hidden');
        appShell.classList.remove('hidden');
        enteredPin = '';
        updatePinDots();
        renderAll();
      } else {
        const dotsWrap = document.getElementById('pin-dots');
        dotsWrap.classList.add('shake');
        pinError.textContent = 'رمز الدخول غير صحيح. الرمز الافتراضي هو 1974';
        setTimeout(() => dotsWrap.classList.remove('shake'), 400);
        enteredPin = '';
        updatePinDots();
      }
    }, 160);
  }
}

document.querySelectorAll('.key-btn[data-key]').forEach((btn) => {
  btn.addEventListener('click', () => handlePinDigit(btn.dataset.key));
});

document.getElementById('btn-del-pin').addEventListener('click', () => {
  enteredPin = enteredPin.slice(0, -1);
  updatePinDots();
});

document.getElementById('btn-clear-pin').addEventListener('click', () => {
  enteredPin = '';
  pinError.textContent = '';
  updatePinDots();
});

document.addEventListener('keydown', (e) => {
  if (!lockScreen.classList.contains('hidden')) {
    if (/^[0-9]$/.test(e.key)) handlePinDigit(e.key);
    if (e.key === 'Backspace') {
      enteredPin = enteredPin.slice(0, -1);
      updatePinDots();
    }
  }
});

document.getElementById('btn-lock-app').addEventListener('click', () => {
  appShell.classList.add('hidden');
  lockScreen.classList.remove('hidden');
  enteredPin = '';
  updatePinDots();
});

// ==================== NAVIGATION ====================
function switchView(viewName) {
  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });
  document.querySelectorAll('.nav-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.view === viewName);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.nav-tab').forEach((tab) => {
  tab.addEventListener('click', () => switchView(tab.dataset.view));
});

document.querySelectorAll('[data-goto]').forEach((btn) => {
  btn.addEventListener('click', () => switchView(btn.dataset.goto));
});

// ==================== RENDERING ====================
function renderLandingCatalog() {
  const grid = document.getElementById('landing-cards-grid');
  grid.innerHTML = CARD_CATALOG.map(
    (c) => `
    <div class="catalog-card-item">
      <div>
        <img src="${c.image}" alt="${c.name}" />
        <span class="badge-pill">${c.network}</span>
        <h3 style="margin-top:8px;">${c.name}</h3>
        <p>${c.desc}</p>
      </div>
      <button class="btn btn-outline btn-full" onclick="startOrderForCard('${c.id}')">اطلب هذه البطاقة</button>
    </div>
  `
  ).join('');
}

window.startOrderForCard = function (cardId) {
  selectedCatalogId = cardId;
  switchView('order-card');
  renderOrderWizard();
};

function renderDashboard() {
  const mainAcc = state.accounts.find((a) => a.isMain);
  const subAccs = state.accounts.filter((a) => !a.isMain);
  const subTotal = subAccs.reduce((sum, a) => sum + Number(a.balance), 0);
  const grandTotal = Number(mainAcc.balance) + subTotal;

  document.getElementById('total-wealth-display').textContent = formatMoney(grandTotal);
  document.getElementById('main-account-balance').textContent = `${formatMoney(mainAcc.balance)} ر.س`;
  document.getElementById('sub-accounts-total').textContent = `${formatMoney(subTotal)} ر.س`;

  const grid = document.getElementById('subaccounts-grid');
  grid.innerHTML = state.accounts
    .map((acc) => {
      const pct = acc.goal > 0 ? Math.min(100, Math.round((acc.balance / acc.goal) * 100)) : 100;
      return `
      <div class="subaccount-card ${acc.isMain ? 'main-acc' : ''}">
        <div class="sub-top">
          <strong>${acc.name}</strong>
          <span class="sub-badge">${acc.isMain ? 'رئيسي' : 'حساب فرعي'}</span>
        </div>
        <div class="sub-balance" dir="ltr">${formatMoney(acc.balance)} <small style="font-size:0.8rem;color:#64748B;">SAR</small></div>
        ${
          !acc.isMain
            ? `
          <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
          <div class="tx-meta">الهدف: ${formatMoney(acc.goal)} ر.س (${pct}%)</div>
        `
            : `<div class="tx-meta">المصدر الأساسي لتغذية المحافظ والبطاقات</div>`
        }
        <div class="sub-actions">
          <button class="btn btn-outline btn-sm btn-full" onclick="openQuickTransfer('${acc.id}')">تحويل رصيد</button>
        </div>
      </div>
    `;
    })
    .join('');

  const txList = document.getElementById('transactions-list');
  txList.innerHTML = state.transactions
    .slice()
    .reverse()
    .map(
      (tx) => `
      <div class="tx-row">
        <div>
          <div class="tx-title">${tx.title}</div>
          <div class="tx-meta">${tx.meta}</div>
        </div>
        <div class="tx-amount" dir="ltr">${formatMoney(tx.amount)} SAR</div>
      </div>
    `
    )
    .join('');
}

function renderMyCards() {
  document.getElementById('nav-card-count').textContent = state.cards.length;
  const container = document.getElementById('my-cards-container');

  container.innerHTML = state.cards
    .map((card) => {
      const meta = CARD_CATALOG.find((c) => c.id === card.typeId) || CARD_CATALOG[0];
      const linkedAcc = state.accounts.find((a) => a.id === card.linkedAccountId) || state.accounts[0];
      const maskedNum = card.showDetails ? card.number : `•••• •••• •••• ${card.number.slice(-4)}`;
      const cvvDisplay = card.showDetails ? card.cvv : '•••';

      return `
      <div class="owned-card-box">
        <div class="owned-card-visual ${card.frozen ? 'frozen' : ''}">
          <img src="${meta.image}" alt="${meta.name}" />
          ${card.frozen ? '<span class="frozen-tag">البطاقة مجمدة مؤقتاً</span>' : ''}
        </div>
        <div class="card-meta-row">
          <div>
            <strong>${meta.name}</strong>
            <div class="tx-meta">مرتبطة بـ: ${linkedAcc.name}</div>
          </div>
          <span class="badge-pill">${meta.cashback} كاش باك</span>
        </div>
        <div class="card-secrets" dir="ltr">
          <span>${maskedNum}</span>
          <span>CVV: ${cvvDisplay}</span>
        </div>
        <div class="card-controls">
          <button class="btn btn-outline btn-sm btn-full" onclick="toggleCardDetails('${card.uid}')">
            ${card.showDetails ? 'إخفاء البيانات' : 'إظهار الرقم و CVV'}
          </button>
          <button class="btn ${card.frozen ? 'btn-primary' : 'btn-outline'} btn-sm btn-full" onclick="toggleCardFreeze('${card.uid}')">
            ${card.frozen ? 'إلغاء التجميد' : 'تجميد البطاقة'}
          </button>
        </div>
      </div>
    `;
    })
    .join('');
}

window.toggleCardDetails = function (uid) {
  const card = state.cards.find((c) => c.uid === uid);
  if (card) {
    card.showDetails = !card.showDetails;
    saveState();
    renderMyCards();
  }
};

window.toggleCardFreeze = function (uid) {
  const card = state.cards.find((c) => c.uid === uid);
  if (card) {
    card.frozen = !card.frozen;
    saveState();
    renderMyCards();
    showToast(card.frozen ? 'تم تجميد البطاقة مؤقتاً' : 'تم تفعيل البطاقة بنجاح');
  }
};

function renderOrderWizard() {
  const optionsGrid = document.getElementById('order-cards-options');
  optionsGrid.innerHTML = CARD_CATALOG.map(
    (c) => `
    <div class="selectable-card ${c.id === selectedCatalogId ? 'selected' : ''}" onclick="selectCatalogCard('${c.id}')">
      <img src="${c.image}" alt="${c.name}" />
      <strong>${c.name}</strong>
      <div class="tx-meta" style="margin-top:4px;">${c.network} • كاش باك ${c.cashback}</div>
    </div>
  `
  ).join('');

  const activeCard = CARD_CATALOG.find((c) => c.id === selectedCatalogId) || CARD_CATALOG[1];
  document.getElementById('wizard-card-img').src = activeCard.image;
  document.getElementById('wizard-card-network').textContent = activeCard.network;
  document.getElementById('wizard-card-title').textContent = activeCard.name;
  document.getElementById('wizard-card-fee').textContent = `${activeCard.fee} • استرجاع نقدي ${activeCard.cashback}`;

  const linkedSelect = document.getElementById('linked-account');
  linkedSelect.innerHTML = state.accounts
    .map((a) => `<option value="${a.id}">${a.name} (${formatMoney(a.balance)} ر.س)</option>`)
    .join('');
}

window.selectCatalogCard = function (id) {
  selectedCatalogId = id;
  renderOrderWizard();
};

// ==================== CARD ISSUANCE SUBMIT ====================
document.getElementById('card-issuance-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const holder = document.getElementById('holder-name').value.trim().toUpperCase() || 'KHALID AL-SULAIMAN';
  const linkedAccountId = document.getElementById('linked-account').value;
  const meta = CARD_CATALOG.find((c) => c.id === selectedCatalogId) || CARD_CATALOG[1];

  const rand4 = () => Math.floor(1000 + Math.random() * 9000);
  const newCard = {
    uid: 'card-' + Date.now(),
    typeId: meta.id,
    holder,
    number: `${meta.id === 'advanced' ? '5412' : '4890'} ${rand4()} ${rand4()} ${rand4()}`,
    expiry: '11/31',
    cvv: String(Math.floor(100 + Math.random() * 899)),
    linkedAccountId,
    frozen: false,
    showDetails: true
  };

  state.cards.push(newCard);
  state.transactions.push({
    id: 'tx-' + Date.now(),
    title: `إصدار بطاقة جديدة: ${meta.name}`,
    meta: 'تمت الإضافة إلى بطاقاتي فوراً',
    amount: 0
  });

  saveState();
  renderAll();
  switchView('my-cards');
  showToast(`تم إصدار ${meta.name} وإضافتها إلى بطاقاتك!`);
});

// ==================== MODALS: TRANSFER & SUB-ACCOUNTS ====================
function populateAccountSelects(preselectToId = null) {
  const fromSel = document.getElementById('from-account');
  const toSel = document.getElementById('to-account');

  const optionsHtml = state.accounts
    .map((a) => `<option value="${a.id}">${a.name} — (${formatMoney(a.balance)} ر.س)</option>`)
    .join('');

  fromSel.innerHTML = optionsHtml;
  toSel.innerHTML = optionsHtml;

  if (preselectToId && preselectToId !== 'main') {
    fromSel.value = 'main';
    toSel.value = preselectToId;
  } else if (state.accounts.length > 1) {
    fromSel.value = state.accounts[0].id;
    toSel.value = state.accounts[1].id;
  }
}

window.openQuickTransfer = function (targetId) {
  populateAccountSelects(targetId);
  document.getElementById('modal-transfer').classList.remove('hidden');
};

document.getElementById('btn-open-transfer').addEventListener('click', () => {
  populateAccountSelects();
  document.getElementById('modal-transfer').classList.remove('hidden');
});

document.getElementById('btn-open-new-subaccount').addEventListener('click', () => {
  document.getElementById('modal-subaccount').classList.remove('hidden');
});

document.querySelectorAll('[data-close-modal]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.getElementById(btn.dataset.closeModal).classList.add('hidden');
  });
});

document.querySelectorAll('.chip-btn[data-amt]').forEach((chip) => {
  chip.addEventListener('click', () => {
    document.getElementById('transfer-amount').value = chip.dataset.amt;
  });
});

document.getElementById('transfer-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fromId = document.getElementById('from-account').value;
  const toId = document.getElementById('to-account').value;
  const amount = parseFloat(document.getElementById('transfer-amount').value);
  const note = document.getElementById('transfer-note').value.trim();

  if (fromId === toId) {
    showToast('يرجى اختيار حساب مختلف للتحويل إليه');
    return;
  }
  const fromAcc = state.accounts.find((a) => a.id === fromId);
  const toAcc = state.accounts.find((a) => a.id === toId);

  if (!fromAcc || !toAcc || amount <= 0 || amount > fromAcc.balance) {
    showToast('الرصيد غير كافٍ في الحساب المرسل');
    return;
  }

  fromAcc.balance -= amount;
  toAcc.balance += amount;

  state.transactions.push({
    id: 'tx-' + Date.now(),
    title: `توزيع رصيد: من ${fromAcc.name} إلى ${toAcc.name}`,
    meta: note || 'تحويل داخلي فوري',
    amount
  });

  saveState();
  renderAll();
  document.getElementById('modal-transfer').classList.add('hidden');
  document.getElementById('transfer-form').reset();
  showToast(`تم تحويل ${formatMoney(amount)} ر.س بنجاح`);
});

document.getElementById('subaccount-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('sub-name').value.trim();
  const goal = parseFloat(document.getElementById('sub-goal').value) || 100000;
  const initial = parseFloat(document.getElementById('sub-initial').value) || 0;
  const mainAcc = state.accounts.find((a) => a.isMain);

  if (initial > mainAcc.balance) {
    showToast('رصيد الحساب الرئيسي لا يكفي للإيداع الأولي');
    return;
  }

  mainAcc.balance -= initial;
  state.accounts.push({
    id: 'sub-' + Date.now(),
    name,
    balance: initial,
    goal,
    isMain: false
  });

  if (initial > 0) {
    state.transactions.push({
      id: 'tx-' + Date.now(),
      title: `فتح وتغذية حساب فرعي: ${name}`,
      meta: 'تخصيص من الحساب الرئيسي',
      amount: initial
    });
  }

  saveState();
  renderAll();
  document.getElementById('modal-subaccount').classList.add('hidden');
  document.getElementById('subaccount-form').reset();
  showToast(`تم إنشاء الحساب الفرعي "${name}"`);
});

// Copy IBAN & Reset
document.getElementById('btn-copy-iban').addEventListener('click', () => {
  navigator.clipboard?.writeText('SA4880000941608019740001');
  showToast('تم نسخ رقم الآيبان SA4880000941608019740001');
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  state = JSON.parse(JSON.stringify(INITIAL_STATE));
  saveState();
  renderAll();
  showToast('تمت إعادة ضبط المحاكاة إلى 4,500,000.00 ر.س');
});

function renderAll() {
  renderLandingCatalog();
  renderDashboard();
  renderMyCards();
  renderOrderWizard();
}

// ==================== PWA SERVICE WORKER & INSTALL PROMPT ====================
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

let deferredPrompt;
const installBtn = document.getElementById('btn-install-pwa');

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

renderAll();
