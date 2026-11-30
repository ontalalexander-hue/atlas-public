# Set up your own Atlas: step by step

Atlas is a personal AI assistant that runs on the internet around the clock. You can chat with it from a web page, Discord or Telegram, and watch it and its AI team work in a 3D office.

This guide gets your own copy running. It takes about 30 minutes, and you don't need to know how to code. You'll copy and paste a few things, and you never need to touch the code itself.

Your Atlas will be **yours alone**: your own server, your own AI account, your own data. Nobody else can see your chats, including whoever shared this project with you.

---

## What you need

| | What | Cost |
|---|---|---|
| 1 | A **GitHub** account: [github.com/signup](https://github.com/signup). This is where your copy of the code lives. | Free |
| 2 | A **Railway** account: [railway.com](https://railway.com). Sign up with your GitHub account. This is the server Atlas runs on. | Hobby plan, about $5 a month. Check [railway.com/pricing](https://railway.com/pricing). |
| 3 | An **AI to power it**, one of these: a **Claude** plan (Pro or Max) or a **ChatGPT** plan, or an API key from Anthropic, OpenAI, OpenRouter or DeepSeek. | Your plan, or pay as you go for a key |

If you're not sure which AI to pick, a Claude Max plan works best: Atlas does a lot of work for you, and Pro runs out quickly.

---

## Step 1: Make your own copy of the code

1. Open **https://github.com/ontalalexander-hue/atlas-public**
2. Click **Fork** (top right), then **Create fork**.

You now have your own copy at `github.com/YOUR-NAME/atlas-public`. Your Atlas will always run from **your copy**, so nothing changes on your server unless you choose it.

## Step 2: Create the server on Railway

1. Go to [railway.com/new](https://railway.com/new) and choose **Deploy from GitHub repo**.
2. If Railway asks, let it see your GitHub repositories. Allowing only `atlas-public` is fine.
3. Pick **YOUR-NAME/atlas-public**, the copy you just made, not the original.

Railway starts building straight away. **The first try will fail, and that's normal:** Atlas needs storage before it can start. That's the next step.

## Step 3: Add storage

Atlas keeps its memory, chats and settings in storage that stays when the server restarts.

1. In your Railway project, right-click the **atlas-public** box, or an empty spot on the canvas, and choose **Attach volume** (it may say **Add Volume**). Or press **Ctrl+K** (on a Mac, **Cmd+K**), type `volume` and choose **Add Volume**. If Railway asks which service it's for, pick **atlas-public**.
2. Set the **mount path** to exactly: `/data`
3. Save.

## Step 4: Set your password and your secret key

Click the **atlas-public** box, open the **Variables** tab, and add these two. Use **New Variable** for each one.

**`SETUP_PASSWORD`** is the password you'll use to log in to Atlas. Make it long and hard to guess, because Atlas is on the internet and anyone who has the password can use it.

**`ENCRYPTION_KEY`** is a secret that locks the passwords and keys Atlas stores. It must be 64 random letters and numbers. To make one:

- **On Windows:** open **PowerShell**, paste this line and press Enter:
  ```powershell
  $b = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); ($b | % { $_.ToString('x2') }) -join ''
  ```
- **On a Mac:** open **Terminal**, paste this and press Enter:
  ```bash
  openssl rand -hex 32
  ```

Copy the long line it prints into the variable.

> **Keep both safe, somewhere like a password manager.** Never change `ENCRYPTION_KEY` once Atlas is running: if you do, Atlas can no longer open what it stored, and you'd have to enter every key again. Never share either one, and never put them in the code on GitHub.

Railway asks to **Deploy** the changes. Click it.

## Step 5: Give Atlas a web address

1. In the **atlas-public** box, open **Settings**, then **Networking**.
2. Click **Generate Domain**.

You get an address like `atlas-public-production-1234.up.railway.app`. Wait until the box shows **Active** (a few minutes), then open the address in your browser.

## Step 6: Log in and connect your AI

1. Log in with your `SETUP_PASSWORD`.
2. The setup wizard asks you to **Choose your AI**:
   - **Claude plan:** open **Terminal** in Atlas's menu. That's a terminal on your server, not on your computer. Type `claude auth login`, press Enter, open the link it shows, approve, and paste back the code if it asks.
   - **ChatGPT plan:** first, in ChatGPT go to **Settings → Security** and turn on **Enable device code sign-in for Codex**. Then in Atlas click **Sign in with ChatGPT** and type the code it shows on the page that opens.
   - **An API key:** paste the key, click **Test**, then **Use this AI**. Set a monthly spending limit with that company first, so a busy month can't surprise you.
3. Say hello in the chat. If it answers, Atlas is working. 🎉

More detail on every AI is in [providers.md](providers.md).

## Step 7: Open the 3D office

Go to your address with `/office/` at the end, for example `https://atlas-public-production-1234.up.railway.app/office/`.

- You'll see Atlas and its team working in the office. When you give Atlas a job, you can watch who picks it up.
- **Boss mode** (the button in the side panel, or the **B** key) lets you walk around:
  - **Walk:** **W A S D**, or the on-screen stick on a phone.
  - **Talk to the front desk or sit down:** **E**.
  - **Switch between first person and third person:** **V**.
- **Your own rooms:** in the side panel, click **Edit room plan** to name the rooms after your own businesses or projects.
- **Hide the side panel:** click the **⇥** button next to the bell, or press **P**.

---

## Optional extras

Do these whenever you like, from **Settings → Channels** in Atlas. Each one has step-by-step instructions on the page.

- **Discord or Telegram:** chat with Atlas from your phone's chat apps. The main [README](../README.md#channel-setup) explains how to get each bot token.
- **Your own domain** (like `atlas.yourname.com`): in Railway, **Settings → Networking → Custom Domain**. Railway tells you the two records to add wherever you bought your domain.
- **A daily backup** of Atlas's memory to a **private** GitHub repository: see `GITHUB_BACKUP_REPO` in the [README](../README.md#environment-variables).

---

## Getting new features later

When this project gets improvements, your copy doesn't change on its own. To take them in:

1. Open your copy on GitHub: `github.com/YOUR-NAME/atlas-public`
2. Click **Sync fork**, then **Update branch**.

Railway notices and updates your Atlas within a few minutes. Your chats, memory and settings are kept, because they live in the storage from Step 3.

---

## Keep it safe

- **Only you should know your `SETUP_PASSWORD`.** Anyone who logs in can make Atlas act on your accounts.
- **Never put a password or key into the code on GitHub.** Your copy is public. Keys go in Railway's **Variables** or in Atlas's **Settings**, which are private.
- **Set a spending limit** on any API key you give Atlas.
- Atlas can run commands on its own server. That's what makes it useful, so only connect accounts you're comfortable letting it use.

---

## If something goes wrong

| What you see | What to do |
|---|---|
| The deploy fails right at the start | Check Step 3: the volume must be mounted at exactly `/data`. |
| The address says "Application failed to respond" | Wait a few minutes after a deploy. If it stays, open the **Deployments** tab in Railway, then **View logs**, and look at the last red lines. |
| Your password doesn't work | Check `SETUP_PASSWORD` in Railway's **Variables**. It's case-sensitive, so watch for extra spaces. |
| Atlas says the AI isn't connected | Go to **Settings → AI** in Atlas and run the sign-in again (Step 6). |
| The office looks old after an update | Close the tab and open it again. |

Atlas is a fork of [Tarsee](https://github.com/projectservan8n/Tarsee). Its 3D office is adapted from Agent Office. Both are used under the MIT licence: see [LICENSE](../LICENSE) and [office-app/NOTICE.md](../office-app/NOTICE.md).
