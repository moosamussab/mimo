# JAM: notes for Claude

**JAM** (Just Another Money tracker) is Mussab's personal spending and earnings tracker (MVR). It's a home-screen web app on iPhone. He prefers short, direct answers.

## How it works
- **App:** `docs/index.html` is a single file with all the HTML, CSS and JS. It's served by **GitHub Pages** from `main` → `/docs` at https://moosamussab.github.io/jam/
- **Data:** stored in Mussab's own **Google Sheet** through an Apps Script web app (`apps-script/Code.gs`). The app POSTs `{key, ops}` and gets all rows back. The URL and secret key are entered in the app and kept in localStorage. Never put them in the repo.
- **Offline:** changes queue in localStorage (`mt.queue`) and sync when back online. `docs/sw.js` caches the app shell.
- **PWA files:** `docs/manifest.webmanifest`, `docs/icon-192.png`, `docs/icon-512.png`, `docs/apple-touch-icon.png` (wallet icon).

## Tabs and data
- **Spending** and **Earnings:** an add form (hero amount, category chips, description, date), then the month total, category breakdown and entries below the first screen ("See this month ↓").
- **Analytics:** a 6 / 12 months / All range, 4 summary cards, a spent-vs-earned chart (spent = red, earned = green), spending by category, a month-by-month table (tap a row to jump to that month) and a category-by-month grid.
- **Entry shape:** `{kind:"out"|"in", date:"yyyy-mm-dd", amount, category, desc, createdAt, updatedAt}`
- **Spending categories:** Food & Drinks, Groceries & Home, Transport, Bills, Subscriptions, Shopping, Health & Care, Fun & Travel, Other.
- **Earnings categories:** Salary, Freelance, Gifts, Refunds, Other.
- Category colours must stay clear of red (spent) and green (earned).

## Design decisions Mussab made
- Dark mode is neutral black and grey (bg `#0a0a0a`, cards `#121212`) with no blue tint.
- There's no "amount left" or net figure. He removed it on purpose, so don't add it back unless asked.
- The month total must not be visible on the first screen.
- The app's name is **JAM** everywhere, including the repo (`jam`, renamed from `money-tracker`) and web address. The `mt.` storage keys stay as they are, because changing them would lose saved data. Renaming the repo again would break the installed app, because GitHub Pages does not redirect old addresses.
- Keep categories few and broad. This app is personal and unrelated to Studio Blank.

## Shipping a change
1. Edit the files in `docs/`.
2. **Bump `CACHE` in `docs/sw.js`** (e.g. `mt-v11` → `mt-v12`) so phones pick up the update.
3. Commit and push to `main`. It's live in about a minute. Normal updates need no reconnecting. An icon change needs the iPhone home-screen app to be removed and added again.
4. If `Code.gs` changes, Mussab must paste it into Apps Script and use **Deploy → Manage deployments → Edit → New version**. That keeps the same URL.
