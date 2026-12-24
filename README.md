# JAM

**Just Another Money tracker.** A personal spending and earnings tracker (MVR). It runs as a home-screen web app hosted on GitHub Pages, and your data lives in your own Google Sheet.

```
docs/          the app (published by GitHub Pages)
apps-script/   Code.gs, the Google Sheet backend (pasted into the Sheet)
```

The repo is public, so the app's code is visible to anyone, but no data is stored here. Entries live only in your Google Sheet, and the Sheet answers only to your secret key, which never goes into this repo.

## One-time setup

### 1. GitHub Pages (hosting)
1. In this repo: **Settings → Pages**.
2. Under **Build and deployment**: Source **Deploy from a branch**, Branch **main**, folder **/docs**, then click **Save**.
3. After about a minute the page shows your link: `https://<your-username>.github.io/money-tracker/`

Every update pushed to `main` goes live automatically.

### 2. Google Sheet (your data)
1. Create a new Google Sheet and name it **JAM**.
2. **Extensions → Apps Script.** Delete what's there, paste all of `apps-script/Code.gs`, then click **Save**.
3. In the toolbar's function menu pick **setup**, then click **Run**.
   - Google asks for permission: **Review permissions →** your account **→ Advanced → Go to … (unsafe) → Allow**. This is normal for your own scripts.
   - The **Execution log** shows `Your secret key: …`. Copy it.
4. **Deploy → New deployment →** gear icon **→ Web app**
   - Execute as: **Me**
   - Who has access: **Anyone** (the secret key is what protects your data)
   - **Deploy**, then copy the **Web app URL** (it ends in `/exec`).

### 3. Phone
1. Open the GitHub Pages link in Safari (iPhone) or Chrome (Android).
2. Tap **Connect**, paste the Web app URL and the secret key, then tap **Connect**.
3. Add it to your home screen: on iPhone, **Share → Add to Home Screen**; on Android, **⋮ → Add to Home screen / Install app**.

## Good to know
- **Offline:** entries are kept on the phone and upload by themselves when you're back online.
- **Editing in the Sheet:** you can fix or add rows directly in the Sheet. Keep the date as `yyyy-mm-dd` and the Type as `Spending` or `Earning`.
- **Updating the script later:** after pasting a new Code.gs, use **Deploy → Manage deployments → ✎ → Version: New version → Deploy**. The URL stays the same.
- **New key:** run `resetKey` in Apps Script, then enter the new key in the app's Google Sheet settings.
