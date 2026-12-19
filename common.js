/* Shared code for the Sales app and the Management app */
const CFG = window.FS_CONFIG || {};
const CONFIGURED = CFG.SUPABASE_URL && !CFG.SUPABASE_URL.includes('YOUR-PROJECT');
const sb = CONFIGURED ? supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY) : null;

/* ---------- language ---------- */
const T = {
  en: {
    birr:'Birr', login:'Log in', logout:'Log out', username:'Username', password:'Password', loading:'Loading…',
    wrongLogin:'Wrong username or password', noAccess:'This account has no access to this app',
    today:'Today', yesterday:'Yesterday', daysAgo:'{n} days ago', saleDate:'Sale date',
    searchItems:'Search items…', all:'All', stock:'Stock', noItems:'No items found',
    cart:'Items in this sale', cartEmpty:'No items added yet', customer:'Customer name', phone:'Phone', note:'Note',
    optional:'optional', delivered:'Taken / delivered now', pending:'To be delivered later', delivery:'Delivery',
    payment:'Payment', addPayment:'Add payment', payFull:'Pay the rest', account:'Account', amount:'Amount',
    total:'Total', paid:'Paid', balance:'Balance owed', saveSale:'Save sale', saving:'Saving…', saved:'Sale saved ✔',
    queued:'No internet — sale kept on this phone. It uploads by itself when internet is back.',
    mySales:'My sales', noSales:'No sales for this day', minPrice:'Lowest price', price:'Price', qty:'Qty',
    belowMin:'Price for {x} is below the lowest allowed ({y})', notEnough:'Only {n} left in stock',
    overpaid:'Payments are more than the total', zeroPrice:'Enter a price for {x}',
    confirmBalance:'The customer still owes {x}. Save anyway?', needCustomer:'For a sale with a balance, enter the customer name or phone',
    waiting:'{n} sale(s) waiting to upload', uploadNow:'Upload now', failedUploads:'Some saved sales were refused:',
    late:'entered late', byAccount:'Received by account', lang:'አማርኛ', notConfigured:'Setup needed: open config.js and paste your Supabase URL and key.',
    offline:'Offline', online:'Online', refresh:'Refresh', cancelled:'cancelled', collect:'Collect balance',
    fillMissed:'You can fill in missed sales up to {n} days back.',
    // categories
    'cat:Cupboard':'Cupboard','cat:Buffet':'Buffet','cat:Bed':'Bed','cat:Mattress':'Mattress','cat:Kitchen cabinet':'Kitchen cabinet',
    'cat:TV stand':'TV stand','cat:Table':'Table','cat:Shoe rack':'Shoe rack','cat:Other':'Other',
    // management
    tabToday:'Daily', tabItems:'Items', tabCarp:'Carpenters', tabCash:'Cash flow', tabExp:'Expenses', tabRep:'Reports', tabStaff:'Staff', tabSet:'Settings', tabOwed:'Balances',
    addSale:'Add a sale for this day', salesTotal:'Sales total', received:'Money received', expensesW:'Expenses', netCash:'Net cash',
    grossProfit:'Gross profit', missedDays:'Days with no sales recorded', addItem:'Add item', edit:'Edit', restock:'Restock', adjust:'Count stock',
    save:'Save', cancel:'Cancel', close:'Close', name:'Name', category:'Category', size:'Size', material:'Material', variant:'Type / variant',
    carpenter:'Carpenter', costPrice:'Cost price', sellPrice:'Selling price', reorder:'Restock when stock is at or below',
    openingStock:'Stock now', active:'Active', inactive:'Hidden', showHidden:'Show hidden items', needsRestock:'Needs restocking',
    voidSale:'Cancel sale', reason:'Reason', by:'By', from:'From', to:'To', date:'Date', week:'This week', lastWeek:'Last week',
    month:'This month', lastMonth:'Last month', custom:'Custom', run:'Show', exportCsv:'Download CSV', sendTg:'Send to Telegram',
    bestSellers:'Best sellers', notSold:'Not sold in this period', byCategory:'By category', byCarpenter:'By carpenter',
    sameItem:'Same item, different carpenters', newItems:'New items added', byStaff:'By staff', owing:'Customers who still owe',
    revenue:'Revenue', cogs:'Cost of items sold', netProfit:'Net profit', restockPaid:'Paid for new stock',
    expenseCat:'Type', addExpense:'Add expense', transfer:'Move money between accounts', opening:'Opening balance', balanceNow:'Balance now',
    inW:'In', outW:'Out', daily:'Day by day', addStaff:'Add staff', role:'Role', roleSales:'Sales', roleAdmin:'Management',
    resetPw:'New password', deactivate:'Block', activate:'Unblock', storeName:'Store name', tgToken:'Telegram bot token', tgChat:'Telegram chat ID(s)',
    tgTest:'Send test', tgCheck:'Check last result', tgFind:'Find chat ID', tgEach:'Message for every sale', tgLow:'Low-stock alerts',
    tgNightly:'Nightly report 22:30', tgWeekly:'Weekly report (Sunday)', tgMonthly:'Monthly report (1st of month)',
    backDays:'Sales staff may fill in this many days back', backup:'Download backup', firstSetup:'First-time setup (owner account)',
    createOwner:'Create owner account', fullName:'Full name', owed:'Owed to carpenter', payCarp:'Pay carpenter', addCarp:'Add carpenter',
    notPaidYet:'Not paid yet (owe the carpenter)', paidFrom:'Paid from', qtyAdded:'Quantity added', unitCost:'Cost each',
    newCount:'Counted stock', priceHistory:'Price changes', deleted:'Deleted', confirmDelete:'Delete this?', items:'items', sales:'sales',
    weeksLeft:'weeks of stock left',
    tabOpen:'Opening setup', tabDeliv:'Deliveries', newDelivery:'New delivery', boughtFor:'Bought for', transportW:'Transport',
    leftNow:'Left now', bought:'Bought', broughtTogether:'Items brought together', fixedPrice:'Fixed price', priceRange:'Price range',
    priceFrom:'From (lowest)', priceTo:'To (highest)', splitBy:'Share transport by', byValue:'item value', byQty:'number of items',
    costEach:'Cost each (with transport)', forDelivery:'For delivery (adds to the items’ cost)', openingInv:'Opening inventory',
    openingBal:'Opening balances', installApp:'Install app', addRow:'Add another item', deleteDelivery:'Delete delivery',
    itemsCost:'Items', grandTotal:'Total cost', howMany:'How many', eachW:'each', openingHelp:'Fill in what the store has today. Leave “How many” empty for items you don’t have. Saving adds these to stock — do it once; later stock comes in through Deliveries.',
    opening2:'Opening stock', adjustW:'Stock count', paidItems:'Items paid from', deliveries:'deliveries', fullCost:'Full cost'
  },
  am: {
    birr:'ብር', login:'ግባ', logout:'ውጣ', username:'የተጠቃሚ ስም', password:'የይለፍ ቃል', loading:'በመጫን ላይ…',
    wrongLogin:'የተጠቃሚ ስም ወይም የይለፍ ቃል ተሳስቷል', noAccess:'ይህ መለያ ይህን መተግበሪያ መጠቀም አይችልም',
    today:'ዛሬ', yesterday:'ትላንት', daysAgo:'ከ{n} ቀን በፊት', saleDate:'የሽያጭ ቀን',
    searchItems:'ዕቃ ፈልግ…', all:'ሁሉም', stock:'ክምችት', noItems:'ዕቃ አልተገኘም',
    cart:'በዚህ ሽያጭ ያሉ ዕቃዎች', cartEmpty:'ገና ዕቃ አልተጨመረም', customer:'የደንበኛ ስም', phone:'ስልክ', note:'ማስታወሻ',
    optional:'አማራጭ', delivered:'አሁን ተወስዷል', pending:'በኋላ የሚደርስ', delivery:'ማድረስ',
    payment:'ክፍያ', addPayment:'ክፍያ ጨምር', payFull:'ቀሪውን ክፈል', account:'ሂሳብ', amount:'መጠን',
    total:'ጠቅላላ', paid:'የተከፈለ', balance:'ቀሪ ዕዳ', saveSale:'ሽያጩን መዝግብ', saving:'በመመዝገብ ላይ…', saved:'ሽያጩ ተመዝግቧል ✔',
    queued:'ኢንተርኔት የለም — ሽያጩ በስልኩ ተቀምጧል። ኢንተርኔት ሲመለስ ራሱ ይላካል።',
    mySales:'የኔ ሽያጮች', noSales:'በዚህ ቀን ሽያጭ የለም', minPrice:'ዝቅተኛ ዋጋ', price:'ዋጋ', qty:'ብዛት',
    belowMin:'የ{x} ዋጋ ከተፈቀደው ዝቅተኛ ዋጋ ({y}) በታች ነው', notEnough:'በክምችት {n} ብቻ ቀርቷል',
    overpaid:'ክፍያው ከጠቅላላው ይበልጣል', zeroPrice:'ለ{x} ዋጋ ያስገቡ',
    confirmBalance:'ደንበኛው {x} ቀሪ ዕዳ አለበት። ይመዝገብ?', needCustomer:'ቀሪ ዕዳ ላለው ሽያጭ የደንበኛ ስም ወይም ስልክ ያስገቡ',
    waiting:'{n} ሽያጭ ለመላክ እየጠበቀ ነው', uploadNow:'አሁን ላክ', failedUploads:'አንዳንድ የተቀመጡ ሽያጮች ተቀባይነት አላገኙም፦',
    late:'ዘግይቶ የገባ', byAccount:'በሂሳብ የተቀበለው', lang:'English', notConfigured:'ማዋቀር ያስፈልጋል፦ config.js ውስጥ የSupabase አድራሻና ቁልፍ ያስገቡ።',
    offline:'ከመስመር ውጭ', online:'በመስመር ላይ', refresh:'አድስ', cancelled:'ተሰርዟል', collect:'ቀሪ ተቀበል',
    fillMissed:'ያልተመዘገቡ ሽያጮችን እስከ {n} ቀን ወደኋላ መሙላት ይችላሉ።',
    'cat:Cupboard':'ቁም ሳጥን','cat:Buffet':'ቡፌ','cat:Bed':'አልጋ','cat:Mattress':'ፍራሽ','cat:Kitchen cabinet':'የኩሽና ካቢኔት',
    'cat:TV stand':'የቲቪ መደርደሪያ','cat:Table':'ጠረጴዛ','cat:Shoe rack':'የጫማ መደርደሪያ','cat:Other':'ሌላ',
    tabToday:'ዕለታዊ', tabItems:'ዕቃዎች', tabCarp:'አናጺዎች', tabCash:'የገንዘብ ፍሰት', tabExp:'ወጪዎች', tabRep:'ሪፖርቶች', tabStaff:'ሰራተኞች', tabSet:'ቅንብሮች', tabOwed:'ቀሪ ዕዳዎች',
    addSale:'ለዚህ ቀን ሽያጭ ጨምር', salesTotal:'ጠቅላላ ሽያጭ', received:'የተቀበለው ገንዘብ', expensesW:'ወጪዎች', netCash:'የተጣራ ገንዘብ',
    grossProfit:'ጠቅላላ ትርፍ', missedDays:'ሽያጭ ያልተመዘገበባቸው ቀናት', addItem:'ዕቃ ጨምር', edit:'አስተካክል', restock:'ክምችት ጨምር', adjust:'ክምችት ቁጠር',
    save:'አስቀምጥ', cancel:'ተው', close:'ዝጋ', name:'ስም', category:'ዓይነት', size:'መጠን', material:'ጥሬ ዕቃ', variant:'ዓይነት / ልዩነት',
    carpenter:'አናጺ', costPrice:'የግዢ ዋጋ', sellPrice:'የመሸጫ ዋጋ', reorder:'ክምችቱ ይህን ያህል ሲደርስ ይሞላ',
    openingStock:'አሁን ያለው ክምችት', active:'ንቁ', inactive:'የተደበቀ', showHidden:'የተደበቁትን አሳይ', needsRestock:'መሞላት ያለበት',
    voidSale:'ሽያጭ ሰርዝ', reason:'ምክንያት', by:'በ', from:'ከ', to:'እስከ', date:'ቀን', week:'ይህ ሳምንት', lastWeek:'ያለፈው ሳምንት',
    month:'ይህ ወር', lastMonth:'ያለፈው ወር', custom:'ሌላ ጊዜ', run:'አሳይ', exportCsv:'CSV አውርድ', sendTg:'ወደ ቴሌግራም ላክ',
    bestSellers:'በብዛት የተሸጡ', notSold:'በዚህ ጊዜ ያልተሸጡ', byCategory:'በዓይነት', byCarpenter:'በአናጺ',
    sameItem:'አንድ ዓይነት ዕቃ፣ የተለያዩ አናጺዎች', newItems:'አዲስ የገቡ ዕቃዎች', byStaff:'በሰራተኛ', owing:'ዕዳ ያለባቸው ደንበኞች',
    revenue:'ገቢ', cogs:'የተሸጡ ዕቃዎች ወጪ', netProfit:'የተጣራ ትርፍ', restockPaid:'ለአዲስ ክምችት የተከፈለ',
    expenseCat:'ዓይነት', addExpense:'ወጪ ጨምር', transfer:'ገንዘብ በሂሳቦች መካከል አዛውር', opening:'የመነሻ ቀሪ', balanceNow:'አሁን ያለው',
    inW:'ገቢ', outW:'ወጪ', daily:'በየቀኑ', addStaff:'ሰራተኛ ጨምር', role:'ሚና', roleSales:'ሽያጭ', roleAdmin:'አስተዳደር',
    resetPw:'አዲስ የይለፍ ቃል', deactivate:'አግድ', activate:'እገዳ አንሳ', storeName:'የሱቁ ስም', tgToken:'የቴሌግራም ቦት ቶከን', tgChat:'የቴሌግራም ቻት መለያ',
    tgTest:'ሙከራ ላክ', tgCheck:'የመጨረሻውን ውጤት እይ', tgFind:'ቻት መለያ ፈልግ', tgEach:'ለእያንዳንዱ ሽያጭ መልዕክት', tgLow:'የክምችት ማሳሰቢያ',
    tgNightly:'የምሽት ሪፖርት 4:30', tgWeekly:'ሳምንታዊ ሪፖርት (እሁድ)', tgMonthly:'ወርሃዊ ሪፖርት',
    backDays:'የሽያጭ ሰራተኞች ወደኋላ መሙላት የሚችሉት ቀናት', backup:'ምትኬ አውርድ', firstSetup:'የመጀመሪያ ማዋቀር (የባለቤት መለያ)',
    createOwner:'የባለቤት መለያ ፍጠር', fullName:'ሙሉ ስም', owed:'ለአናጺ ያለ ዕዳ', payCarp:'ለአናጺ ክፈል', addCarp:'አናጺ ጨምር',
    notPaidYet:'ገና አልተከፈለም (ዕዳ)', paidFrom:'የተከፈለበት', qtyAdded:'የተጨመረው ብዛት', unitCost:'የአንዱ ዋጋ',
    newCount:'የተቆጠረ ክምችት', priceHistory:'የዋጋ ለውጦች', deleted:'ተሰርዟል', confirmDelete:'ይሰረዝ?', items:'ዕቃዎች', sales:'ሽያጮች',
    weeksLeft:'ሳምንት የሚበቃ ክምችት',
    tabOpen:'የመነሻ ዝግጅት', tabDeliv:'ገቢ ዕቃዎች', newDelivery:'አዲስ ገቢ ዕቃ', boughtFor:'የተገዛበት', transportW:'ትራንስፖርት',
    leftNow:'አሁን የቀረ', bought:'የተገዛ', broughtTogether:'አብረው የመጡ ዕቃዎች', fixedPrice:'ቋሚ ዋጋ', priceRange:'የዋጋ ክልል',
    priceFrom:'ከ (ዝቅተኛ)', priceTo:'እስከ (ከፍተኛ)', splitBy:'ትራንስፖርቱን አከፋፍል በ', byValue:'በዕቃ ዋጋ', byQty:'በዕቃ ብዛት',
    costEach:'የአንዱ ሙሉ ወጪ (ከትራንስፖርት ጋር)', forDelivery:'ለየትኛው ገቢ ዕቃ (በዕቃው ወጪ ላይ ይደመራል)', openingInv:'የመነሻ ክምችት',
    openingBal:'የመነሻ የሂሳብ ቀሪ', installApp:'መተግበሪያውን ጫን', addRow:'ሌላ ዕቃ ጨምር', deleteDelivery:'ገቢውን ሰርዝ',
    itemsCost:'ዕቃዎች', grandTotal:'ጠቅላላ ወጪ', howMany:'ብዛት', eachW:'አንዱ', openingHelp:'ሱቁ ዛሬ ያለውን ይሙሉ። የሌለውን ዕቃ ብዛት ባዶ ይተዉት። ማስቀመጥ ክምችቱ ላይ ይጨምራል — አንድ ጊዜ ብቻ ያድርጉ፤ ከዚያ በኋላ ዕቃ የሚገባው በ"ገቢ ዕቃዎች" ነው።',
    opening2:'የመነሻ ክምችት', adjustW:'የክምችት ቆጠራ', paidItems:'ዕቃዎቹ የተከፈሉበት', deliveries:'ገቢዎች', fullCost:'ሙሉ ወጪ'
  }
};
let LANG = localStorage.getItem('fs_lang') || 'en';
function t(k, v) { let s = (T[LANG] && T[LANG][k]) || T.en[k] || k; if (v) for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; }
function tCat(c) { const k = 'cat:' + c; return (T[LANG][k] || T.en[k]) ? t(k) : c; }
function toggleLang() { LANG = LANG === 'en' ? 'am' : 'en'; localStorage.setItem('fs_lang', LANG); location.reload(); }
const CATEGORIES = ['Cupboard','Buffet','Bed','Mattress','Kitchen cabinet','TV stand','Table','Shoe rack','Other'];

/* ---------- small helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = v => { const n = parseFloat(String(v ?? '').replace(/,/g, '')); return isFinite(n) ? n : 0; };
const fmt = n => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
const money = n => fmt(n) + ' ' + t('birr');
const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }));

function toast(msg, kind = '') {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.className = kind; el.textContent = msg; el.style.display = 'block';
  clearTimeout(el._t); el._t = setTimeout(() => el.style.display = 'none', kind === 'err' ? 6000 : 3000);
}
function errMsg(e) { return (e && (e.message || e.error_description || e.msg)) || String(e); }

function openModal(html) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  document.body.appendChild(m); return m;
}

/* ---------- dates (Addis Ababa time) + Ethiopian calendar ---------- */
function addisToday() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Addis_Ababa' }).format(new Date()); }
function addDays(iso, n) { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function daysBetween(a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5); }
const ETH_MONTHS = ['መስከረም','ጥቅምት','ኅዳር','ታኅሣሥ','ጥር','የካቲት','መጋቢት','ሚያዝያ','ግንቦት','ሰኔ','ሐምሌ','ነሐሴ','ጳጉሜ'];
function ethDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
  const jdn = d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  const r = (jdn - 1723856) % 1461, n = (r % 365) + 365 * Math.floor(r / 1460);
  const ey = 4 * Math.floor((jdn - 1723856) / 1461) + Math.floor(r / 365) - Math.floor(r / 1460);
  return `${ETH_MONTHS[Math.floor(n / 30)]} ${(n % 30) + 1}, ${ey}`;
}
function niceDate(iso) {
  const g = new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return `${g} · ${ethDate(iso)}`;
}
function dayLabel(iso) {
  const k = daysBetween(iso, addisToday());
  return k === 0 ? t('today') : k === 1 ? t('yesterday') : t('daysAgo', { n: k });
}

/* ---------- login ---------- */
function toEmail(u) { return u.trim().toLowerCase().replace(/[^a-z0-9._-]/g, '') + '@' + (CFG.LOGIN_DOMAIN || 'furniture-store.app'); }
async function getMe() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return null;
  const { data, error } = await sb.from('fs_staff').select('*').eq('id', session.user.id).maybeSingle();
  if (error) throw error;
  return data && data.active ? data : null;
}
async function doLogin(username, password) {
  const { error } = await sb.auth.signInWithPassword({ email: toEmail(username), password });
  if (error) throw new Error(t('wrongLogin'));
  return getMe();
}
async function doLogout() { await sb.auth.signOut(); location.reload(); }

function loginScreen(root, title, onDone, extraHtml = '') {
  root.innerHTML = `<div class="login card"><h2>${esc(title)}</h2>
    <label>${t('username')}</label><input id="lu" autocomplete="username" autocapitalize="none">
    <label>${t('password')}</label><input id="lp" type="password" autocomplete="current-password">
    <button class="primary" id="lb">${t('login')}</button>
    <p class="right"><button class="btn sm" onclick="toggleLang()">${t('lang')}</button></p>${extraHtml}</div>`;
  const go = async () => {
    const b = $('#lb'); b.disabled = true; b.textContent = t('loading');
    try { const me = await doLogin($('#lu').value, $('#lp').value); if (!me) { await sb.auth.signOut(); throw new Error(t('noAccess')); } onDone(me); }
    catch (e) { toast(errMsg(e), 'err'); b.disabled = false; b.textContent = t('login'); }
  };
  $('#lb').onclick = go; $('#lp').addEventListener('keydown', e => e.key === 'Enter' && go());
}

/* ---------- catalog + accounts (cached for offline use) ---------- */
async function cached(key, loader) {
  try { const d = await loader(); localStorage.setItem(key, JSON.stringify(d)); return d; }
  catch (e) { const c = localStorage.getItem(key); if (c) return JSON.parse(c); throw e; }
}
async function loadCatalog() {
  return cached('fs_catalog', async () => { const { data, error } = await sb.from('fs_catalog').select('*').order('category').order('name'); if (error) throw error; return data; });
}
async function loadAccounts() {
  return cached('fs_accounts', async () => { const { data, error } = await sb.from('fs_accounts').select('id,name,kind,sort').eq('active', true).order('sort').order('id'); if (error) throw error; return data; });
}
function priceText(i) { const lo = i.min_price == null ? +i.sell_price : +i.min_price; return lo < +i.sell_price ? `${fmt(lo)} – ${fmt(i.sell_price)}` : fmt(i.sell_price); }
function itemLabel(i) { return i.name + (i.carpenter_name ? ' — ' + i.carpenter_name : ''); }

/* ---------- offline queue for sales ---------- */
const QKEY = 'fs_queue', QFAIL = 'fs_queue_failed';
const qGet = k => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
const qSet = (k, a) => localStorage.setItem(k, JSON.stringify(a));
const isNetErr = e => !navigator.onLine || /fetch|network|load failed|timeout/i.test(errMsg(e));
async function submitSale(p) {
  try {
    const { data, error } = await sb.rpc('fs_record_sale', { p });
    if (error) throw error;
    return { ok: true, id: data };
  } catch (e) {
    if (isNetErr(e)) { qSet(QKEY, [...qGet(QKEY), p]); return { ok: true, queued: true }; }
    throw e;
  }
}
async function flushQueue() {
  const q = qGet(QKEY); if (!q.length || !navigator.onLine) return 0;
  const keep = [], failed = qGet(QFAIL); let sent = 0;
  for (const p of q) {
    try { const { error } = await sb.rpc('fs_record_sale', { p }); if (error) throw error; sent++; }
    catch (e) { if (isNetErr(e)) keep.push(p); else failed.push({ p, error: errMsg(e) }); }
  }
  qSet(QKEY, keep); qSet(QFAIL, failed); return sent;
}

/* ---------- the sale form (used by both apps) ---------- */
/* opts: { role, dates:[iso...] | anyDate:true, date, catalog, accounts, onSaved } */
function mountSaleForm(root, opts) {
  const today = addisToday();
  const S = { date: opts.date || today, cart: [], pays: [], q: '', cat: '' };
  const catalog = opts.catalog, accounts = opts.accounts;
  const lastAcc = localStorage.getItem('fs_last_acc');
  const defAcc = (accounts.find(a => String(a.id) === lastAcc) || accounts.find(a => a.kind === 'cash') || accounts[0] || {}).id;
  S.pays.push({ account_id: defAcc, amount: '' });
  const cats = CATEGORIES.filter(c => catalog.some(i => i.category === c)).concat([...new Set(catalog.map(i => i.category))].filter(c => !CATEGORIES.includes(c)));
  const dateCtl = opts.anyDate
    ? `<input type="date" class="sdate" max="${today}" value="${S.date}">`
    : `<select class="sdate">${opts.dates.map(d => `<option value="${d}" ${d === S.date ? 'selected' : ''}>${dayLabel(d)} — ${ethDate(d)}</option>`).join('')}</select>`;

  root.innerHTML = `
    <div class="card">
      <label>${t('saleDate')}</label>${dateCtl}
      <div class="muted sdate-eth" style="margin-top:4px"></div>
      <label>&nbsp;</label><input class="search" type="search" placeholder="${t('searchItems')}">
      <div class="chips">${['', ...cats].map(c => `<button class="chip ${c === '' ? 'on' : ''}" data-cat="${esc(c)}">${c ? esc(tCat(c)) : t('all')}</button>`).join('')}</div>
      <div class="items"></div>
    </div>
    <div class="card">
      <h3>${t('cart')}</h3><div class="cart"></div>
      <div class="grid2">
        <div><label>${t('customer')} (${t('optional')})</label><input class="cust"></div>
        <div><label>${t('phone')} (${t('optional')})</label><input class="cphone" inputmode="tel"></div>
      </div>
      <label>${t('delivery')}</label>
      <select class="deliv"><option value="delivered">${t('delivered')}</option><option value="pending">${t('pending')}</option></select>
      <label>${t('note')} (${t('optional')})</label><input class="cnote">
      <h3 style="margin-top:14px">${t('payment')}</h3>
      <div class="pays"></div>
      <div class="row"><button class="ghost addpay">+ ${t('addPayment')}</button><button class="ghost fullpay">${t('payFull')}</button></div>
      <div class="summary"></div>
      <button class="primary save">${t('saveSale')}</button>
    </div>`;

  const showEth = () => { $('.sdate-eth', root).textContent = niceDate(S.date); };
  const total = () => S.cart.reduce((s, c) => s + c.qty * num(c.price), 0);
  const paidSum = () => S.pays.reduce((s, p) => s + num(p.amount), 0);

  function renderItems() {
    const q = S.q.trim().toLowerCase();
    const list = catalog.filter(i => (!S.cat || i.category === S.cat) && (!q || itemLabel(i).toLowerCase().includes(q))).slice(0, 120);
    $('.items', root).innerHTML = list.length ? list.map(i => {
      const inCart = S.cart.filter(c => c.item.id === i.id).reduce((s, c) => s + c.qty, 0);
      const left = i.stock - inCart;
      return `<button class="item" data-add="${i.id}" ${left <= 0 ? 'disabled' : ''}>
        <div class="iname">${esc(i.name)}</div>
        <div class="imeta">${i.carpenter_name ? '🔨 ' + esc(i.carpenter_name) + ' · ' : ''}${t('stock')}: ${left}</div>
        <div class="iprice">${priceText(i)}</div></button>`;
    }).join('') : `<p class="muted">${t('noItems')}</p>`;
  }
  function renderCart() {
    $('.cart', root).innerHTML = S.cart.length ? S.cart.map((c, ix) => `
      <div class="line">
        <div><b>${esc(c.item.name)}</b>${c.item.carpenter_name ? ` <span class="tag">🔨 ${esc(c.item.carpenter_name)}</span>` : ''}</div>
        <div class="lctl">
          <button data-dec="${ix}">−</button><span>${c.qty}</span><button data-inc="${ix}">+</button>
          <input type="number" inputmode="decimal" data-price="${ix}" value="${c.price}" aria-label="${t('price')}">
          <button class="x" data-rm="${ix}">✕</button>
        </div>
        <div class="muted">${t('price')}: ${priceText(c.item)} · <span data-lt="${ix}">${t('total')}: ${fmt(c.qty * num(c.price))}</span></div>
      </div>`).join('') : `<p class="muted">${t('cartEmpty')}</p>`;
    renderSummary(); renderItems();
  }
  function renderPays() {
    $('.pays', root).innerHTML = S.pays.map((p, ix) => `
      <div class="payrow">
        <select data-pacc="${ix}">${accounts.map(a => `<option value="${a.id}" ${a.id == p.account_id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
        <input type="number" inputmode="decimal" placeholder="${t('amount')}" data-pamt="${ix}" value="${p.amount}">
        <button data-prm="${ix}">✕</button>
      </div>`).join('');
    renderSummary();
  }
  function renderSummary() {
    const tot = total(), pd = paidSum(), bal = tot - pd;
    $('.summary', root).innerHTML = `
      <div><span>${t('total')}</span><span class="big">${money(tot)}</span></div>
      <div><span>${t('paid')}</span><span>${money(pd)}</span></div>
      <div><span>${t('balance')}</span><span class="${bal < 0 ? 'bad' : bal > 0 ? 'warn' : 'good'}">${money(bal)}</span></div>`;
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.cat !== undefined) { S.cat = b.dataset.cat; $$('.chip', root).forEach(x => x.classList.toggle('on', x === b)); renderItems(); }
    else if (b.dataset.add) {
      const it = catalog.find(i => i.id == b.dataset.add);
      const ex = S.cart.find(c => c.item.id === it.id);
      const inCart = S.cart.filter(c => c.item.id === it.id).reduce((s, c) => s + c.qty, 0);
      if (inCart + 1 > it.stock) return toast(t('notEnough', { n: it.stock }), 'err');
      if (ex) ex.qty++; else S.cart.push({ item: it, qty: 1, price: it.sell_price });
      renderCart();
    }
    else if (b.dataset.inc) { const c = S.cart[b.dataset.inc]; const inCart = S.cart.filter(x => x.item.id === c.item.id).reduce((s, x) => s + x.qty, 0); if (inCart + 1 > c.item.stock) return toast(t('notEnough', { n: c.item.stock }), 'err'); c.qty++; renderCart(); }
    else if (b.dataset.dec) { const c = S.cart[b.dataset.dec]; if (c.qty > 1) c.qty--; renderCart(); }
    else if (b.dataset.rm) { S.cart.splice(+b.dataset.rm, 1); renderCart(); }
    else if (b.dataset.prm) { S.pays.splice(+b.dataset.prm, 1); if (!S.pays.length) S.pays.push({ account_id: defAcc, amount: '' }); renderPays(); }
    else if (b.classList.contains('addpay')) { S.pays.push({ account_id: defAcc, amount: '' }); renderPays(); }
    else if (b.classList.contains('fullpay')) {
      const rest = total() - paidSum(); if (rest <= 0) return;
      const empty = S.pays.find(p => !num(p.amount));
      if (empty) empty.amount = String(rest); else S.pays.push({ account_id: defAcc, amount: String(rest) });
      renderPays();
    }
    else if (b.classList.contains('save')) save(b);
  });
  root.addEventListener('input', e => {
    const el = e.target;
    if (el.classList.contains('search')) { S.q = el.value; renderItems(); }
    else if (el.dataset.price !== undefined) { const c = S.cart[el.dataset.price]; c.price = el.value; const lt = $(`[data-lt="${el.dataset.price}"]`, root); if (lt) lt.textContent = `${t('total')}: ${fmt(c.qty * num(c.price))}`; renderSummary(); }
    else if (el.dataset.pamt !== undefined) { S.pays[el.dataset.pamt].amount = el.value; renderSummary(); }
  });
  root.addEventListener('change', e => {
    const el = e.target;
    if (el.classList.contains('sdate')) { S.date = el.value || today; showEth(); }
    else if (el.dataset.pacc !== undefined) { S.pays[el.dataset.pacc].account_id = el.value; localStorage.setItem('fs_last_acc', el.value); }
  });

  async function save(btn) {
    if (!S.cart.length) return toast(t('cartEmpty'), 'err');
    for (const c of S.cart) {
      if (num(c.price) <= 0) return toast(t('zeroPrice', { x: c.item.name }), 'err');
      if (opts.role === 'sales' && num(c.price) < num(c.item.min_price)) return toast(t('belowMin', { x: c.item.name, y: fmt(c.item.min_price) }), 'err');
    }
    const tot = total(), pd = paidSum();
    if (pd > tot + 0.001) return toast(t('overpaid'), 'err');
    const cust = $('.cust', root).value.trim(), ph = $('.cphone', root).value.trim();
    if (tot - pd > 0.001) {
      if (!cust && !ph) return toast(t('needCustomer'), 'err');
      if (!confirm(t('confirmBalance', { x: money(tot - pd) }))) return;
    }
    const payload = {
      id: uuid(), sale_date: S.date, customer_name: cust, customer_phone: ph,
      note: $('.cnote', root).value.trim(), delivery_status: $('.deliv', root).value,
      items: S.cart.map(c => ({ item_id: c.item.id, qty: c.qty, unit_price: num(c.price) })),
      payments: S.pays.filter(p => num(p.amount) > 0).map(p => ({ account_id: +p.account_id, amount: num(p.amount) }))
    };
    btn.disabled = true; btn.textContent = t('saving');
    try {
      const res = await submitSale(payload);
      toast(res.queued ? t('queued') : t('saved'), res.queued ? '' : 'ok');
      for (const c of S.cart) c.item.stock -= c.qty;           // keep stock right on screen
      localStorage.setItem('fs_catalog', JSON.stringify(catalog));
      S.cart = []; S.pays = [{ account_id: defAcc, amount: '' }];
      $('.cust', root).value = ''; $('.cphone', root).value = ''; $('.cnote', root).value = ''; $('.deliv', root).value = 'delivered';
      renderCart(); renderPays();
      opts.onSaved && opts.onSaved(res, payload);
    } catch (e) { toast(errMsg(e), 'err'); }
    btn.disabled = false; btn.textContent = t('saveSale');
  }

  showEth(); renderItems(); renderCart(); renderPays();
  return S;
}

/* ---------- PWA + "Install app" button ---------- */
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
let _installEvt = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); _installEvt = e;
  const hdr = document.querySelector('header.top'); if (!hdr || document.getElementById('installBtn')) return;
  const b = document.createElement('button'); b.id = 'installBtn'; b.textContent = '⬇ ' + t('installApp');
  b.onclick = async () => { _installEvt.prompt(); await _installEvt.userChoice; b.remove(); _installEvt = null; };
  hdr.insertBefore(b, hdr.children[1]);
});
