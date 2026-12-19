# Furniture Store — Sales app + Management app

Two apps that share one database:

| App | Who uses it | What it does |
|---|---|---|
| **sales.html** (Sales · ሽያጭ) | Shop staff | Pick items, set price (not below the lowest price), take payment split across accounts, record balances owed, fill in missed sales up to 2 days back, see only their own sales. Works without internet: sales are kept on the phone and upload by themselves. |
| **admin.html** (Management · አስተዳደር) | Owner / manager | Everything: prices, items, carpenters, stock, restocking, cash flow per account, expenses, customer balances, weekly/monthly reports, staff logins, Telegram, backups. Can add sales for any missed day. |

This store has **its own database and its own logins**. Nothing is shared with the laundry or hotel apps.

---

## ✅ Already done for you
The database is set up inside your existing Supabase project **"Hotel apps"** (the free plan only allows 2 projects). All furniture tables start with `fs_` and are completely separate from the hotel's tables. `config.js` is already filled in.
**One thing left in Supabase:** Authentication → Sign In / Providers → Email → turn **OFF "Confirm email"** → Save. Then go to step 2.

## 1. (Only if you ever move to a new Supabase project) Create the database

1. Go to **supabase.com** and sign up with the furniture business's own email (a separate account keeps it fully apart from the laundry; the free plan allows 2 projects per account).
2. **New project** → name it `furniture-store` → choose a strong database password → region closest to Ethiopia (e.g. *Frankfurt* or *Mumbai*) → Create.
3. Left menu → **SQL Editor** → **New query** → open `setup.sql`, copy everything, paste, press **Run**. You should see "Success".
4. Left menu → **Authentication** → **Sign In / Providers** → **Email** → turn **OFF "Confirm email"** → Save.
   (Staff log in with a username; no real email is ever sent.)
5. Left menu → **Project Settings** → **API** (or the **Connect** button) → copy:
   - **Project URL**
   - **anon / publishable key**
6. Open `config.js` and paste them in place of `YOUR-PROJECT-ID…` and `YOUR-ANON-PUBLIC-KEY`.

## 2. Put the apps online (GitHub Pages — free)

1. On GitHub create a new repository, e.g. `furniture-store`.
2. **Add file → Upload files** → drag in **everything in this folder** (including the `icons` folder) → Commit.
3. Repository **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / root → Save.
4. After a minute your apps are at:
   - `https://YOUR-NAME.github.io/furniture-store/` (chooser page)
   - `…/sales.html` and `…/admin.html`

## 3. First-time setup

1. Open **admin.html** → press **First-time setup (owner account)** → enter name, username, password. This only works once.
2. **Items** tab: your 23 items are already listed with price 0. **Items with price 0 are hidden from the Sales app**, so set each item's:
   - **Carpenter** (use *+ Add carpenter* in the list). Same item from two carpenters = two items; the carpenter's name shows everywhere so they're never mixed up.
   - **Cost price**, **Selling price**, **Lowest price** (how far sales staff may discount; leave empty = no discount allowed)
   - **Restock when stock is at or below** (low-stock alert level)
   - Then **Count stock** to enter how many you have now.
3. **Cash flow** tab → edit each account's **opening balance** (what is in Bekele CBE 1/2/3, other bank, Telebirr, cash today). Rename or add accounts here.
4. **Staff** tab → add each salesperson (username + password, role *Sales*). Add a manager with role *Management* if needed.
5. Give staff the link to **sales.html**. On Android: open in Chrome → ⋮ → *Add to Home screen*.

## Opening setup (do this first)
Management → **Opening setup**:
- **Opening balances** — today's money in each Bekele CBE account, other bank, Telebirr and cash.
- **Opening inventory** — for every item: carpenter, how many you have, what one was bought for, and the price (**fixed**, or a **range** from lowest to highest — sales staff can sell anywhere in the range). Save once.

## Deliveries (stock coming in)
Management → **Deliveries → New delivery**: add every item that came together, how many and what each was bought for, then the **transport** cost. Transport is shared onto the items (by value or by number of items), so each item's **full cost = bought for + its share of transport**. Later costs (e.g. loading) can be added from **Expenses** → Transport → *For delivery*.
Each delivery shows **how many are left now**. Sales are taken from the oldest delivery first, so profit uses the true cost.

## Selling screen (Sales app, and the Sell tab in the Owner app)
- Items show as a **picture grid** (▦) or a **swipe view** (▯) like TikTok — tap **Add** to put an item in the sale.
- Prices are hidden from customers' eyes: tap **🔒 Price check** and enter your **PIN** to see prices for 3 minutes. The first time, the app asks you to create a PIN (4–6 numbers). 🔑 in the top bar changes it.
- **Checkout**: price it was sold at, **time** (now, can be changed), **customer name** (filled as *Customer 1, 2, 3…* automatically — type a real name if you like), phone, and **how they paid** (split across accounts if needed).
- Price changes made by management reach the Sales app within a minute.
- **Pictures**: Items → Edit → 📷 to take or choose a photo. The drawn pictures are placeholders until real photos are added.
- The **Cash flow** tab in the Owner app asks for the owner's PIN. Staff PINs can be set or reset in the **Staff** tab.

## 4. Daily use

- **Sales staff** record every sale. A customer paying part now → enter what they paid; the rest shows as **Balance owed** (customer name or phone required). They press **Collect balance** when the customer pays the rest.
- **Missed a day?** Sales staff can fill in up to **2 days back** (change in Settings, 0–7). Older days: Management → **Daily** → pick the date (missed days are highlighted) → **Add a sale for this day**.
- **Restock** (Items tab): quantity, cost each, and either the account you paid from or **Not paid yet** — unpaid amounts show as **Owed to carpenter** in the Carpenters tab, until you **Pay carpenter**.
- **Expenses** tab: Transport, Salaries, Utilities, Rent, Carpenter payment, Miscellaneous — each paid from an account.
- **Cash flow** tab: live balance of every account, money moved between accounts (e.g. cash deposited to CBE), and day-by-day in/out.
- **Reports** tab (today / this week / last week / this month / last month / custom): revenue, profit, expenses, best sellers, what needs restocking (including *weeks of stock left*), not-sold items, by category, by carpenter, **same item from different carpenters side by side**, new items added, sales per staff, days with no sales. **Download CSV** opens in Excel.
- **Cancel sale** (Management only) puts the stock back and cancels its payments; a reason is required.
- Every price change is logged (Items → Edit → *Price changes*).

## 5. Telegram (when you are ready — optional)

Nothing is sent until you add a bot. When ready:
1. In Telegram open **@BotFather** → `/newbot` → follow the steps → copy the **token**.
2. Send "hi" to your new bot (or create a group with the owner + manager, add the bot, and say "hi" in the group).
3. Management → **Settings** → paste the token → **Find chat ID** → tap your chat → **Save** → **Send test**.

You then get: a message for every sale (with items, carpenter, accounts and any balance), low-stock alerts, cancelled sales, balance payments, a **nightly report at 22:30**, a **weekly report on Sunday night** and a **monthly report on the 1st**. Each can be switched off in Settings.

## 6. Make phone/computer apps (PWABuilder)

Once online, go to **pwabuilder.com**, paste the link to `sales.html` → *Package for stores* → **Android** (gives an APK). Repeat with `admin.html`. Windows packages work the same way.

## Security notes

- Sales staff cannot see cost prices, other people's sales, cash flow, reports or settings — the database itself blocks it, not just the screen.
- Sales staff cannot sell below the lowest price, sell more than is in stock, or record sales further back than allowed.
- **Block** a staff member in the Staff tab and they can no longer log in to either app.
- Use **Settings → Download backup** every week or so and keep the file safe.

## Files

| File | Purpose |
|---|---|
| `setup_part3.sql` | Pictures, sale time, automatic customer names, PINs (run after part 2) |
| `setup_part2.sql` | Deliveries, transport-in-cost and opening inventory (run after setup.sql) |
| `setup.sql` | Creates the database, rules, reports and scheduled Telegram messages (safe to run again after updates) |
| `config.js` | Your Supabase address and key — **the only file you edit** |
| `sales.html`, `admin.html`, `index.html` | The apps |
| `common.js`, `common.css` | Shared code, English + Amharic text |
| `sw.js`, `manifest-*.json`, `icons/` | Offline support and installable-app files |
