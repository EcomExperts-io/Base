# Cloud setup

Claude builds and tests on a cloud machine, on a real store, while your computer is off.

Parts 1 and 2 are the cloud. Part 3 adds an always-on laptop. Do one step, check it, go to the next.

**Want Claude to walk you through it?** After step 3, upload this file to the project's **Context** tab and send:

```text
Read 01-cloud-setup.md in this project's files and walk me through it from step 4.
One step at a time, then wait until I say "done". Never ask me for a password in chat.
```

---

## Part 1. The cloud, steps 1 to 9

### Step 1. A store and a repository

- **Repository:** the new theme gets its own. Never build in the repository that feeds the live theme.
- **Store:** a dev store is safest. On a client's real store, work only on unpublished themes.

**Check:** you can open the store's admin and push to the repository.

### Step 2. Connect GitHub to Claude

Open <https://claude.ai/code>, connect GitHub, and install the [Claude GitHub App](https://github.com/apps/claude) on the repository. An organization's repository needs an owner's approval.

**Check:** GitHub lists the repository under the app's **Repository access**.

### Step 3. Create the project

In Claude: **Projects** > **New project**. A name, a one-line goal, and the repository (and Base) under **Context**.

**Check:** the project's conversation opens. No **New project** button? Ask an owner of your Claude organization to turn Projects on.

### Step 4. Get the store's passwords

| Password | Where |
|---|---|
| **Theme Access** | The free [Theme Access](https://apps.shopify.com/theme-access) app on the store. **Create theme password**, open the link in the e-mail. It shows once and starts with `shptka_` |
| **Storefront** | Admin > **Online Store** > **Preferences** > password protection. An open store has none |

**Check:** you have them. Never paste one into a chat. They only go into step 6.

Make one Theme Access password only for this. Then a leaked one can be deleted without stopping anybody else.

### Step 5. Allow the network

**Project settings** > **Environment** > **Cloud environment** > the gear. Set **Network access** to **Limited**, keep **Allow package managers** ticked, and paste under **Allowed domains**:

```text
theme-kit-access.shopifyapps.com
*.myshopify.com
cdn.shopify.com
*.shopifycdn.com
shopify.dev
www.shopify.com
cdn.playwright.dev
playwright.download.prss.microsoft.com
*.browserstack.com
www.THE-LIVE-SITE.com
THE-LIVE-SITE.com
```

**Check:** one per line, and the live site is there, with and without `www`. A live site that is not on the list answers `403` and Claude can't compare with it.

### Step 6. Add the variables

Same window, **Environment variables**:

```text
SHOPIFY_FLAG_STORE=your-store.myshopify.com
SHOPIFY_CLI_THEME_TOKEN=your-theme-access-password
SHOPIFY_FLAG_STORE_PASSWORD="your-storefront-password"
```

The Shopify CLI reads these three names by itself.

**More than one store?** Give each its own pair, such as `DEV_THEME_TOKEN` and `DEV_STORE_PASSWORD`, and tell Claude which is which.

**Variables, not network secrets.** A network secret on `theme-kit-access.shopifyapps.com` overwrites every password sent there. A second store then answers with the first store's themes.

### Step 7. Add the setup script

Same window, **Setup script**:

```bash
npm install -g @shopify/cli lighthouse
playwright install --with-deps firefox webkit
```

Chrome and Playwright are already there. Don't install Playwright again: another version can't find the browsers.

**Check:** it saves. **Only new threads get a changed environment.** A running thread keeps the old one.

### Step 8. Paste the project instructions

From `00-start-here.md`.

### Step 9. Test it

Send the first message from `00-start-here.md`. **Check:** the store's theme list and three pictures of the home page.

On a Team or Enterprise plan, an owner can make one shared cloud environment, so not everybody repeats steps 5 to 7.

---

## Part 2. What Claude must know about the cloud machine

**Before every Shopify command, in the same shell:**

```bash
export NODE_USE_ENV_PROXY=1 SHOPIFY_CLI_NO_ANALYTICS=1
```

Without the first, every call fails with `ENOTFOUND`.

**Passwords**

- Start `theme dev` with the password in the process's environment, never as an argument.
- Never run `ps`, `pgrep -a` or `env`: they print passwords. Find a server by asking its port.
- A second store: `SHOPIFY_CLI_THEME_TOKEN="$DEV_THEME_TOKEN" shopify theme list --store dev-store.myshopify.com`.

**The commands that matter**

| Job | Command |
|---|---|
| See the themes | `shopify theme list` |
| Run the theme privately | `shopify theme dev`. With no `--theme` it makes a hidden theme of your own |
| New unpublished theme | `shopify theme push --unpublished --theme "Name"` |
| Send one file | `shopify theme push --theme ID --nodelete --only sections/x.liquid` |
| Get the store's version of a file | `shopify theme pull --theme ID --only templates/index.json --path /tmp/pull` |
| Take a file off the theme | Delete it locally, then `theme push --only <file>` **without** `--nodelete` |
| Remove your hidden theme at the end | `shopify theme delete --development` |

**Never**

- `theme dev` with `--theme` on a theme your other threads or the client use. It uploads the whole theme at start and overwrites their work.
- `theme dev` on a theme linked to GitHub. Shopify commits every save as "Update from Shopify".
- `theme push` without `--nodelete` on a shared theme. Files that exist only on the store are deleted.
- Push `templates/*.json` or `settings_data.json` from the repository over a store that people edit. Pull that file, change it, push only it.

**The machine is temporary.** Commit and push often. Anything else worth keeping goes to `/mnt/project-files/`.

**Pages in the cloud browser:** wait for `load`, never for `networkidle`. Shopify's tracking calls are blocked here, so the page never goes quiet.

### What the cloud can't do

| It can't | Instead, in the cloud | On the laptop |
|---|---|---|
| Sign in to the admin, so no real theme editor | Edit the JSON the editor would save, and fire the editor's events (`scripts/editor.js`) | **Works** |
| Add products, menus or pages | Start from a store with test data, or give you a CSV file to import | **Works** |
| Use a real iPhone or real Safari | Playwright's WebKit, and `scripts/old-safari.py` for one known fault | **Works**, through BrowserStack Live |
| Pass "Just a moment..." or a captcha | Stop, wait, go slower | A normal Chrome is usually let in |
| Show you its local address | Pictures, films, or a preview link | Not needed |

---

## Part 3. The always-on laptop

The cloud still does the building and most of the testing. The laptop does only the jobs in the table above, because its browser is signed in. You send it work from the same project, from anywhere.

### Step 10. Prepare it

Plug it in, turn off sleep, leave the lid open. Install the [Claude desktop app](https://claude.com/download), signed in to the same account.

### Step 11. Let Claude use it

In the app, **Settings** > **Code**:

1. **Use Remote Control from your phone and other devices**: **Continue and start new sessions**.
2. **Keep computer awake for Claude Code**: **While Remote Control is on**.
3. Add one new, empty folder to **Folders**.

Then in **Project settings** > **Environment**, add that folder to **Folders Claude can use without asking**.

### Step 12. Connect Chrome

Install the [Claude in Chrome](https://chromewebstore.google.com/detail/claude/fcoeoabgfenejglbffodgkkbkcdhcgfn) extension. In that Chrome, sign in to the store's admin and to BrowserStack. Nothing else.

### Step 13. Test it

Choose **Work locally** from the **+** menu and send:

```text
On the laptop, open the store's theme editor on an unpublished theme and send me a picture. Change nothing and don't press Save.
```

### What cost us time on the laptop

- **One thread drives it at a time.** Two fight over the same Chrome.
- **An old Shopify CLI** (3.93) made `shopify store auth` fail with every permission missing. Update the CLI first.
- **A theme password can't create products.** Use `shopify store auth` and `shopify store execute` on the laptop, or import a CSV in the admin.
- **Browser names swap** between computers. Check that the browser says Windows or macOS before the first click.
- **A message typed in the thread may not reach a session already running on the laptop.** Stop it and start it again with the message.
- **Its Chrome window may refuse to resize.** For an exact 1440 or 390, load the page into an `<iframe srcdoc>` of that width. It has no touch, so check motion and keyboard in the normal tab.
- Claude installs nothing there without your yes.

---

## Part 4. If something breaks

| What you see | Fix |
|---|---|
| `shopify: command not found` | Step 7, then a new thread |
| `Authorization is required` | The names in step 6, then a new thread |
| `403` on an address | Add it in step 5, then a new thread |
| `ENOTFOUND` on Shopify commands | `export NODE_USE_ENV_PROXY=1` |
| Themes of the wrong store | A network secret is overwriting the password. Delete it (step 6) |
| Every page is `401` or the password page | The CLI's session ended. Restart `theme dev` |
| Every page is `500` | One file was refused. Read its name in the output; it is often not the file you edited |
| Firefox can't open the preview address | Use `theme dev` for Firefox |
| "Just a moment...", "Verify you are human", many `429` | Stop every browser. `04-testing.md`, part 8 |
| No space left | Delete old pictures, films and builds |
| A password leaked | Delete it in the Theme Access app, make a new one, update step 6 |

More: [Claude projects](https://code.claude.com/docs/en/claude-projects) · [Cloud environments](https://code.claude.com/docs/en/cloud-environments) · [Theme Access](https://shopify.dev/docs/storefronts/themes/tools/theme-access) · [Shopify CLI](https://shopify.dev/docs/storefronts/themes/tools/cli)
