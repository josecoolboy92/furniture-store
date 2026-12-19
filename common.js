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
    opening2:'Opening stock', adjustW:'Stock count', paidItems:'Items paid from', deliveries:'deliveries', fullCost:'Full cost',
    time:'Time', checkout:'Checkout', addToSale:'Add', soldOut:'Sold out', priceCheck:'Price check', soldAt:'Price sold at', howPaid:'How they paid',
    enterPin:'Enter your PIN', unlock:'Unlock', wrongPin:'Wrong PIN', createPin:'Create your PIN', changePin:'Change my PIN', oldPin:'Old PIN', newPin:'New PIN', again:'again',
    pinHelp:'PIN = 4 to 6 numbers. Keep it secret.', pinMismatch:'The two PINs are different', pinOffline:'Price check needs internet', myPin:'My PIN',
    belowMinNoNum:'Price for {x} is too low', tabSell:'Sell', photo:'Picture', takePhoto:'Take / choose picture', uploading:'Uploading…', setPin:'Set PIN', hasPin:'has PIN', noPin:'no PIN yet'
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
    opening2:'የመነሻ ክምችት', adjustW:'የክምችት ቆጠራ', paidItems:'ዕቃዎቹ የተከፈሉበት', deliveries:'ገቢዎች', fullCost:'ሙሉ ወጪ',
    time:'ሰዓት', checkout:'ወደ ክፍያ', addToSale:'ጨምር', soldOut:'አልቋል', priceCheck:'ዋጋ እይ', soldAt:'የተሸጠበት ዋጋ', howPaid:'የከፈሉበት መንገድ',
    enterPin:'ፒንዎን ያስገቡ', unlock:'ክፈት', wrongPin:'ፒኑ ተሳስቷል', createPin:'ፒን ይፍጠሩ', changePin:'ፒኔን ቀይር', oldPin:'የድሮ ፒን', newPin:'አዲስ ፒን', again:'ድጋሚ',
    pinHelp:'ፒን = ከ4 እስከ 6 ቁጥሮች። ሚስጥር ያድርጉት።', pinMismatch:'ሁለቱ ፒኖች አይመሳሰሉም', pinOffline:'ዋጋ ለማየት ኢንተርኔት ያስፈልጋል', myPin:'የኔ ፒን',
    belowMinNoNum:'የ{x} ዋጋ በጣም ዝቅ ብሏል', tabSell:'ሽጥ', photo:'ፎቶ', takePhoto:'ፎቶ አንሳ / ምረጥ', uploading:'በመጫን ላይ…', setPin:'ፒን አዘጋጅ', hasPin:'ፒን አለው', noPin:'ፒን የለውም'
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
  const { data, error } = await sb.from('fs_staff').select('id,username,full_name,role,active,created_at').eq('id', session.user.id).maybeSingle();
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

/* ---------- PIN (price check for sales, cash flow for management) ---------- */
let priceOpenUntil = 0;
const pricesOpen = () => Date.now() < priceOpenUntil;
function createPin(needOld) {
  return new Promise(resolve => {
    const m = openModal(`<h2>🔑 ${t(needOld ? 'changePin' : 'createPin')}</h2><p class="muted">${t('pinHelp')}</p>
      ${needOld ? `<label>${t('oldPin')}</label><input id="p0" type="password" inputmode="numeric" maxlength="6">` : ''}
      <label>${t('newPin')}</label><input id="p1" type="password" inputmode="numeric" maxlength="6">
      <label>${t('newPin')} (${t('again')})</label><input id="p2" type="password" inputmode="numeric" maxlength="6">
      <button class="primary" id="ps">${t('save')}</button><button class="btn" data-close style="width:100%;margin-top:8px">${t('cancel')}</button>`);
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) resolve(false); });
    $('#ps', m).onclick = async () => {
      const a = $('#p1', m).value, b = $('#p2', m).value;
      if (!/^\d{4,6}$/.test(a)) return toast(t('pinHelp'), 'err');
      if (a !== b) return toast(t('pinMismatch'), 'err');
      const { error } = await sb.rpc('fs_set_my_pin', { p_old: needOld ? $('#p0', m).value : null, p_new: a });
      if (error) return toast(errMsg(error), 'err');
      m.remove(); toast('✔ PIN', 'ok'); resolve(true);
    };
  });
}
function askPin(title) {
  return new Promise(resolve => {
    const m = openModal(`<h2>🔒 ${esc(title)}</h2><label>${t('enterPin')}</label>
      <input id="pn" type="password" inputmode="numeric" maxlength="6" autocomplete="off" style="font-size:26px;letter-spacing:10px;text-align:center">
      <button class="primary" id="pk">${t('unlock')}</button><button class="btn" data-close style="width:100%;margin-top:8px">${t('cancel')}</button>`);
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) resolve(false); });
    const go = async () => {
      const { data, error } = await sb.rpc('fs_check_pin', { p_pin: $('#pn', m).value });
      if (error) {
        if (/NO_PIN/.test(errMsg(error))) { m.remove(); return resolve(await createPin(false)); }
        return toast(isNetErr(error) ? t('pinOffline') : errMsg(error), 'err');
      }
      if (data) { m.remove(); resolve(true); } else { toast(t('wrongPin'), 'err'); $('#pn', m).value = ''; }
    };
    $('#pk', m).onclick = go; $('#pn', m).addEventListener('keydown', e => e.key === 'Enter' && go());
    setTimeout(() => $('#pn', m) && $('#pn', m).focus(), 60);
  });
}
async function unlockPrices() { if (pricesOpen()) return true; if (await askPin(t('priceCheck'))) { priceOpenUntil = Date.now() + 3 * 60 * 1000; return true; } return false; }

/* ---------- the selling screen (Sales app and Management "Sell" tab) ---------- */
const NO_IMG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#efe6da"/><text x="50" y="62" font-size="42" text-anchor="middle">🪑</text></svg>');
const imgOf = i => i.image_url || NO_IMG;
const nowTime = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Addis_Ababa', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
/* opts: { role, dates:[iso...] | anyDate:true, date, catalog, accounts, onSaved, priceLock } */
function mountSaleForm(root, opts) {
  const today = addisToday();
  const S = { date: opts.date || today, time: nowTime(), cart: [], pays: [], q: '', cat: '', view: localStorage.getItem('fs_view') || 'grid',
              cust: '', custAuto: true, phone: '', note: '', deliv: 'delivered' };
  let catalog = opts.catalog; const accounts = opts.accounts;
  const locked = () => !!opts.priceLock && !pricesOpen();
  const lastAcc = localStorage.getItem('fs_last_acc');
  const defAcc = (accounts.find(a => String(a.id) === lastAcc) || accounts.find(a => a.kind === 'cash') || accounts[0] || {}).id;
  const resetPays = () => { S.pays = [{ account_id: defAcc, amount: '' }]; };
  resetPays();
  const catsOf = () => CATEGORIES.filter(c => catalog.some(i => i.category === c)).concat([...new Set(catalog.map(i => i.category))].filter(c => !CATEGORIES.includes(c)));
  const dateCtl = opts.anyDate
    ? `<input type="date" class="sdate" max="${today}" value="${S.date}">`
    : `<select class="sdate">${opts.dates.map(d => `<option value="${d}" ${d === S.date ? 'selected' : ''}>${dayLabel(d)}</option>`).join('')}</select>`;

  root.innerHTML = `
    <div class="card sell-top">
      <div class="grid2"><div><label>${t('saleDate')}</label>${dateCtl}</div><div><label>${t('time')}</label><input type="time" class="stime" value="${S.time}"></div></div>
      <div class="muted sdate-eth" style="margin-top:4px"></div>
      <div class="row" style="margin-top:10px;flex-wrap:nowrap">
        <input class="search" type="search" placeholder="${t('searchItems')}" style="flex:1;min-width:0">
        <button class="btn vbtn" data-view="grid" title="Grid">▦</button><button class="btn vbtn" data-view="reels" title="Scroll">▯</button>
        ${opts.priceLock ? `<button class="btn plock"></button>` : ''}
      </div>
      <div class="chips"></div>
    </div>
    <div class="items"></div>
    <div class="cartbar hidden"><span class="cb-txt"></span><button class="btn brand cb-go">${t('checkout')} →</button></div>`;

  const total = () => S.cart.reduce((s, c) => s + c.qty * num(c.price), 0);
  const paidSum = () => S.pays.reduce((s, p) => s + num(p.amount), 0);
  const inCart = id => S.cart.filter(c => c.item.id === id).reduce((s, c) => s + c.qty, 0);
  const priceHtml = i => locked() ? `<button class="pcheck" data-pc="${i.id}">🔒 ${t('priceCheck')}</button>` : `<div class="iprice">${priceText(i)} ${t('birr')}</div>`;

  function renderTop() {
    $('.sdate-eth', root).textContent = niceDate(S.date);
    $$('.vbtn', root).forEach(b => b.classList.toggle('brand', b.dataset.view === S.view));
    const pl = $('.plock', root); if (pl) pl.textContent = locked() ? '🔒' : '🔓';
    $('.chips', root).innerHTML = ['', ...catsOf()].map(c => `<button class="chip ${S.cat === c ? 'on' : ''}" data-cat="${esc(c)}">${c ? esc(tCat(c)) : t('all')}</button>`).join('');
  }
  function renderItems() {
    const q = S.q.trim().toLowerCase();
    const list = catalog.filter(i => (!S.cat || i.category === S.cat) && (!q || itemLabel(i).toLowerCase().includes(q)));
    const box = $('.items', root); box.className = 'items ' + S.view;
    if (!list.length) { box.innerHTML = `<p class="muted card">${t('noItems')}</p>`; return; }
    box.innerHTML = list.map(i => {
      const left = i.stock - inCart(i.id), n = inCart(i.id);
      const meta = `${i.carpenter_name ? '🔨 ' + esc(i.carpenter_name) + ' · ' : ''}${t('stock')}: ${left}`;
      const add = `<button class="addbtn" data-add="${i.id}" ${left <= 0 ? 'disabled' : ''}>${left <= 0 ? t('soldOut') : '+ ' + t('addToSale')}${n ? ` (${n})` : ''}</button>`;
      return S.view === 'reels'
        ? `<div class="reel"><img src="${esc(imgOf(i))}" loading="lazy" alt=""><div class="reel-info"><div class="iname">${esc(i.name)}</div><div class="imeta">${meta}</div>${priceHtml(i)}${add}</div></div>`
        : `<div class="item"><img src="${esc(imgOf(i))}" loading="lazy" alt=""><div class="iname">${esc(i.name)}</div><div class="imeta">${meta}</div>${priceHtml(i)}${add}</div>`;
    }).join('');
  }
  function renderBar() {
    const bar = $('.cartbar', root), n = S.cart.reduce((s, c) => s + c.qty, 0);
    bar.classList.toggle('hidden', !n);
    $('.cb-txt', bar).textContent = `🛒 ${n} ${t('items')}` + (total() ? ` · ${money(total())}` : '');
  }
  function renderAll() { renderTop(); renderItems(); renderBar(); }

  root.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.dataset.cat !== undefined) { S.cat = b.dataset.cat; renderTop(); renderItems(); }
    else if (b.dataset.view) { S.view = b.dataset.view; localStorage.setItem('fs_view', S.view); renderTop(); renderItems(); }
    else if (b.dataset.pc !== undefined || b.classList.contains('plock')) {
      if (b.classList.contains('plock') && pricesOpen()) { priceOpenUntil = 0; } else await unlockPrices();
      S.cart.forEach(c => { if (!c.price && pricesOpen()) c.price = c.item.sell_price; });
      renderAll();
    }
    else if (b.dataset.add) {
      const it = catalog.find(i => i.id == b.dataset.add);
      if (inCart(it.id) + 1 > it.stock) return toast(t('notEnough', { n: it.stock }), 'err');
      const ex = S.cart.find(c => c.item.id === it.id);
      if (ex) ex.qty++; else S.cart.push({ item: it, qty: 1, price: locked() ? '' : it.sell_price });
      toast('🛒 ' + it.name, 'ok');
      renderItems(); renderBar();
    }
    else if (b.classList.contains('cb-go')) checkout();
  });
  root.addEventListener('input', e => { if (e.target.classList.contains('search')) { S.q = e.target.value; renderItems(); } });
  root.addEventListener('change', e => {
    if (e.target.classList.contains('sdate')) { S.date = e.target.value || today; renderTop(); }
    if (e.target.classList.contains('stime')) S.time = e.target.value || nowTime();
  });

  async function checkout() {
    if (S.custAuto) {
      S.cust = '';
      try { const { data } = await sb.rpc('fs_next_customer_no'); if (data) S.cust = `Customer ${data}`; } catch {}
    }
    const m = openModal(`<div class="row" style="justify-content:space-between"><h2 style="margin:0">🛒 ${t('cart')}</h2><button class="btn" data-close>✕</button></div>
      <div class="muted" style="margin:4px 0 8px">${niceDate(S.date)} · ${esc(S.time)}</div>
      <div class="cart"></div>
      ${locked() ? `<button class="pcheck" id="co_pc" style="width:100%;margin:6px 0">🔒 ${t('priceCheck')}</button>` : ''}
      <div class="grid2">
        <div><label>${t('customer')}</label><input class="cust" value="${esc(S.cust)}" placeholder="Customer …"></div>
        <div><label>${t('phone')} (${t('optional')})</label><input class="cphone" inputmode="tel" value="${esc(S.phone)}"></div>
      </div>
      <label>${t('delivery')}</label>
      <select class="deliv"><option value="delivered">${t('delivered')}</option><option value="pending" ${S.deliv === 'pending' ? 'selected' : ''}>${t('pending')}</option></select>
      <label>${t('note')} (${t('optional')})</label><input class="cnote" value="${esc(S.note)}">
      <h3 style="margin-top:14px">💳 ${t('howPaid')}</h3>
      <div class="pays"></div>
      <div class="row"><button class="ghost addpay">+ ${t('addPayment')}</button><button class="ghost fullpay">${t('payFull')}</button></div>
      <div class="summary"></div>
      <button class="primary save">${t('saveSale')}</button>`);
    const sum = () => {
      const tot = total(), pd = paidSum(), bal = tot - pd;
      $('.summary', m).innerHTML = `<div><span>${t('total')}</span><span class="big">${money(tot)}</span></div>
        <div><span>${t('paid')}</span><span>${money(pd)}</span></div>
        <div><span>${t('balance')}</span><span class="${bal < 0 ? 'bad' : bal > 0 ? 'warn' : 'good'}">${money(bal)}</span></div>`;
      renderBar();
    };
    const cart = () => {
      $('.cart', m).innerHTML = S.cart.length ? S.cart.map((c, ix) => `
        <div class="line"><div class="row" style="flex-wrap:nowrap"><img src="${esc(imgOf(c.item))}" class="thumb" alt="">
          <div style="flex:1;min-width:0"><b>${esc(c.item.name)}</b>${c.item.carpenter_name ? `<div class="muted">🔨 ${esc(c.item.carpenter_name)}</div>` : ''}
          ${locked() ? '' : `<div class="muted">${t('price')}: ${priceText(c.item)}</div>`}</div></div>
          <div class="lctl"><button data-dec="${ix}">−</button><span>${c.qty}</span><button data-inc="${ix}">+</button>
            <input type="number" inputmode="decimal" data-price="${ix}" value="${c.price}" placeholder="${t('soldAt')}"><button class="x" data-rm="${ix}">✕</button></div></div>`).join('')
        : `<p class="muted">${t('cartEmpty')}</p>`;
      sum();
    };
    const pays = () => {
      $('.pays', m).innerHTML = S.pays.map((p, ix) => `<div class="payrow">
        <select data-pacc="${ix}">${accounts.map(a => `<option value="${a.id}" ${a.id == p.account_id ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select>
        <input type="number" inputmode="decimal" placeholder="${t('amount')}" data-pamt="${ix}" value="${p.amount}"><button data-prm="${ix}">✕</button></div>`).join('');
      sum();
    };
    m.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.id === 'co_pc') { if (await unlockPrices()) { S.cart.forEach(c => { if (!c.price) c.price = c.item.sell_price; }); m.remove(); renderAll(); checkout(); } }
      else if (b.dataset.inc) { const c = S.cart[b.dataset.inc]; if (inCart(c.item.id) + 1 > c.item.stock) return toast(t('notEnough', { n: c.item.stock }), 'err'); c.qty++; cart(); }
      else if (b.dataset.dec) { const c = S.cart[b.dataset.dec]; if (c.qty > 1) c.qty--; cart(); }
      else if (b.dataset.rm) { S.cart.splice(+b.dataset.rm, 1); cart(); renderItems(); if (!S.cart.length) m.remove(); }
      else if (b.dataset.prm) { S.pays.splice(+b.dataset.prm, 1); if (!S.pays.length) resetPays(); pays(); }
      else if (b.classList.contains('addpay')) { S.pays.push({ account_id: defAcc, amount: '' }); pays(); }
      else if (b.classList.contains('fullpay')) {
        const rest = total() - paidSum(); if (rest <= 0) return;
        const empty = S.pays.find(p => !num(p.amount)); if (empty) empty.amount = String(rest); else S.pays.push({ account_id: defAcc, amount: String(rest) });
        pays();
      }
      else if (b.classList.contains('save')) save(b, m);
    });
    m.addEventListener('input', e => {
      const el = e.target;
      if (el.dataset.price !== undefined) { S.cart[el.dataset.price].price = el.value; sum(); }
      else if (el.dataset.pamt !== undefined) { S.pays[el.dataset.pamt].amount = el.value; sum(); }
      else if (el.classList.contains('cust')) { S.cust = el.value; S.custAuto = !el.value.trim() || /^customer\s*\d+$/i.test(el.value.trim()); }
      else if (el.classList.contains('cphone')) S.phone = el.value;
      else if (el.classList.contains('cnote')) S.note = el.value;
    });
    m.addEventListener('change', e => {
      if (e.target.dataset.pacc !== undefined) { S.pays[e.target.dataset.pacc].account_id = e.target.value; localStorage.setItem('fs_last_acc', e.target.value); }
      if (e.target.classList.contains('deliv')) S.deliv = e.target.value;
    });
    cart(); pays();
  }

  async function save(btn, m) {
    if (!S.cart.length) return toast(t('cartEmpty'), 'err');
    for (const c of S.cart) {
      if (num(c.price) <= 0) return toast(t('zeroPrice', { x: c.item.name }), 'err');
      if (opts.role === 'sales' && num(c.price) < num(c.item.min_price)) return toast(t('belowMinNoNum', { x: c.item.name }), 'err');
    }
    const tot = total(), pd = paidSum();
    if (pd > tot + 0.001) return toast(t('overpaid'), 'err');
    if (tot - pd > 0.001 && !confirm(t('confirmBalance', { x: money(tot - pd) }))) return;
    const payload = {
      id: uuid(), sale_date: S.date, sale_time: S.time, customer_name: S.custAuto ? '' : S.cust.trim(), customer_phone: S.phone.trim(),
      note: S.note.trim(), delivery_status: S.deliv,
      items: S.cart.map(c => ({ item_id: c.item.id, qty: c.qty, unit_price: num(c.price) })),
      payments: S.pays.filter(p => num(p.amount) > 0).map(p => ({ account_id: +p.account_id, amount: num(p.amount) }))
    };
    btn.disabled = true; btn.textContent = t('saving');
    try {
      const res = await submitSale(payload);
      toast(res.queued ? t('queued') : t('saved'), res.queued ? '' : 'ok');
      for (const c of S.cart) c.item.stock -= c.qty;
      localStorage.setItem('fs_catalog', JSON.stringify(catalog));
      Object.assign(S, { cart: [], cust: '', custAuto: true, phone: '', note: '', deliv: 'delivered', time: nowTime() }); resetPays();
      $('.stime', root).value = S.time;
      m.remove(); renderAll();
      opts.onSaved && opts.onSaved(res, payload);
    } catch (e) { toast(errMsg(e), 'err'); btn.disabled = false; btn.textContent = t('saveSale'); }
  }

  // re-lock prices on screen when the 3 minutes are up
  const relock = setInterval(() => { if (!document.body.contains(root)) return clearInterval(relock); if (opts.priceLock && !pricesOpen() && $('.iprice', root)) renderAll(); }, 10000);
  S.setCatalog = c => { catalog = c; S.cart.forEach(x => { const n = c.find(i => i.id === x.item.id); if (n) x.item = n; }); renderAll(); };
  S.busy = () => S.cart.length > 0 || !!document.querySelector('.modal');
  renderAll();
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
