# Agentic Portfolio Studio handbook

Version 1.1.0 starts with a fictional portfolio you can edit. Try a title change, personalize the introduction and add your first project. Everything you need to edit and preview the site runs on your computer.

**Already have a portfolio?** [Upgrade from version 1.0](#upgrade-from-version-10) in a separate folder to protect your work.

![Codex edits files, Studio previews and saves, and you apply ChatGPT suggestions. After review, send a version to GitHub. A connected Cloudflare build can put the site online.](figures/changes.svg)

**Just trying it?** [Open the folder and try one edit](#1-set-up-your-computer). If Studio is already open, [set up your name, bio and contact form](#set-up-your-portfolio).

## Which tool should I open?

| I want to… | Open | Try this |
| --- | --- | --- |
| Start a project or make a bigger change | **Codex** | Open your folder and [paste the first-project request](#2-make-your-first-project) to turn an interview and photos into a page. |
| Think through a detail | **ChatGPT** | Paste one paragraph for a shorter version. Copy the words you like into Studio or ask Codex to apply them. |
| Edit something I can see | **Studio** | Choose **Projects**, change a caption or crop and check **Mobile**. Choose **Save locally** to keep it. |

**GitHub** stores versions of the files you send there. **Cloudflare** can host the pages your project builds once you connect it.

You can try the portfolio and Studio without either account. Codex and ChatGPT are optional AI tools with their own sign-in. For this guide, “Codex” means the coding assistant working in your local folder. A regular chat can suggest wording. You choose what to apply.

**Already on GitHub?** [Connect ChatGPT or Codex and edit without a local folder](#edit-from-a-chat-without-a-local-folder).

## Contents

1. [Set up your computer](#1-set-up-your-computer)
2. [Make your first project](#2-make-your-first-project)
3. [Refine it in Studio](#3-refine-it-in-studio)
4. [Keep a copy on GitHub](#4-keep-a-copy-on-github)
5. [Go live with Cloudflare](#5-go-live-with-cloudflare)
6. [Make changes later](#6-make-changes-later)

**Quick links** · [Personalize your portfolio](#set-up-your-portfolio) · [Connect a contact form](#set-up-the-contact-form) · [Recover unsaved edits](#recover-unsaved-changes) · [Troubleshooting](#if-something-goes-wrong)

Chapters 1–3 work on your computer. Chapters 4 and 5 are optional.

## 1. Set up your computer

You’ll open two views in a browser and try an edit you can undo. You need a Mac or Windows computer and an internet connection for the first install.

### Find the right folder

1. On the release page, download **agentic-portfolio-studio-v1.1.0.zip** under **Assets**. On a GitHub repository page, use [**Code** → **Download ZIP**](https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives). A ZIP is a packed copy of the files. Downloading one doesn’t create a repository in your account.
2. On a Mac, double-click the ZIP. On Windows, right-click it and choose **Extract All**, then **Extract**.
3. Move the extracted folder to a place you can find tomorrow. Choose a private location on your computer outside automatic sharing or syncing. Keep the ZIP as a clean backup.
4. Open the folder. If all you see is one more folder, open that too. Find **START-HERE.html**, **package.json**, **sites** and **scripts** together. This is the project folder, sometimes called its *root*.

Double-click **START-HERE.html** to read this guide offline. If you already have your own working copy, use that folder and skip extraction. Never unpack a fresh ZIP over work you want to keep.

### Let Codex start it

1. Follow [OpenAI’s desktop setup](https://developers.openai.com/codex/quickstart/) to download the app for your computer. Install it, open it and sign in. You may see the name ChatGPT on the app.
2. Choose the option to open a folder on this computer. Select the folder with **package.json** inside it. Check its name before granting access. Avoid selecting your entire Documents folder.
3. Start a chat for that folder. Copy the request below. Click in the message box, paste with **Command+V** on Mac or **Ctrl+V** on Windows, then press Return or Enter.

**In Codex · Start my local preview**

```text
Read this starter’s README.md, AGENTS.md
and package scripts. Check for Node.js
22 and npm. Help me install anything
missing, asking before changing my
computer. Install the locked packages,
run the checks and start the local
preview. Give me the Portfolio and
Studio links and tell me how to stop the
preview. Keep my files and the sample
projects intact. Don’t connect accounts or
publish.
```

**You should see** two links in the reply after setup. Open **Studio** and [try your first edit](#try-one-edit). If Codex cannot keep the preview running, use the manual path below. Never paste the paragraph above into a terminal.

### Start without Codex

A *terminal* is a window where you type short instructions to your computer. Node.js runs the portfolio tools. Its companion npm installs the pieces they need.

1. Install **Node.js 22** if you don’t already have it. On the [Node.js download page](https://nodejs.org/en/download), choose a version starting with **22** and the installer for your computer. Open the Mac `.pkg` or Windows `.msi` file and keep npm selected.
2. Open a terminal in the project folder. Choose the instructions for your computer.
   - **Mac** — Press **Command+Space**, type `Terminal` and press Return. Type `cd` followed by a space, drag the project folder from Finder into the window and press Return. This puts the terminal inside that folder.
   - **Windows** — Open the project folder in File Explorer. Click its address bar, type `cmd` and press Enter. A Command Prompt opens there.
3. In that window, type or paste **one line at a time**. Press Enter after each line and wait for it to finish.

**In Terminal or Command Prompt · Check the tools**

```sh
node -v
npm -v
```

**You should see** a number beginning with `v22.` and then an npm version number. If the first number differs, ask Codex to help select Node 22 without replacing versions used by your other projects. If a command is missing, close and reopen the terminal after installation.

4. Run these lines in the same window. The first installs the packages listed in `package-lock.json`. The next two check the files and build the public pages. The last starts your local preview.

**In Terminal or Command Prompt · Install and start**

```sh
npm ci
npm test
npm run build
npm run dev
```

Leave the window open. The last command keeps running. On a fresh copy, the build reports three public pages and four assets. It also creates a missing-page response. If you see a message about a missing `package.json`, go back to [Find the right folder](#find-the-right-folder).

### Try one edit

1. Open the printed **Portfolio** link in your browser. Usually it is [http://127.0.0.1:8877/](http://127.0.0.1:8877/). This address stays on this computer. Keep the server private because it has no password.
2. Open **Studio** in a second tab, usually [http://127.0.0.1:8877/studio](http://127.0.0.1:8877/studio).
3. In **Projects**, find **Paper Peaks**. If you can’t see the fields under the row, click its title once. On a narrow screen, look below the preview.
4. Under **Copy**, type a different **Title**. Click outside the box.
5. Choose **Undo** at the top. This restores the sample title.

**You should see** the title change and change back. The Portfolio tab shows two fictional projects, Paper Peaks and Loop Lab. Replace or hide both before sharing your site. A *draft* is work you can edit in Studio while keeping it out of the public pages.

> **You can stop here.** Save any edits you want to keep. Close the tabs and press **Ctrl+C** in the terminal running the preview. If Codex started it, ask it to stop that local server. Tomorrow, open the same folder, run `npm run dev` or ask Codex to start it, and reopen the printed Studio link. Repeat `npm ci` only for a fresh copy or a changed lockfile.

### Set up your portfolio

Open **Studio → Opening**. Alex Rivera, the biography, location and both projects are fictional examples. Keep the Portfolio tab open next to Studio.

**Choose a starting point.** To practice, edit the two samples in place. For your own portfolio, keep them as references and [add a draft with its own address](#2-make-your-first-project). To start with a blank homepage, hide both samples under **Projects → Copy**, clear the biography and credentials, choose **Hide Contact** and save. Clear the display name to use the site title instead.

#### Add your name and bio

1. In **Name & contact**, enter your **Display name**. This appears in the homepage tab, footer and the header that stays at the top as visitors scroll. Use a short name if space is tight on a phone.
2. Open **Biography**. Replace the greeting and write a sentence about what you make and who it’s for. The greeting can be informal, even if you use your full name in the header.
3. In **Credentials**, replace or remove the sample location and services. You can use these columns for collaborators, selected clients or links. Check every link.
4. **Opening video** and **Philosophy** are optional. With no video, the bio sits directly above your projects. Use **Opening order** if you add a video. A newly imported video is preview-only.
5. Choose **Save locally**, refresh the Portfolio tab and scroll. Click your name to return to the top. On a standalone project page it returns to the homepage.

#### Set up the contact form

In **Opening → Name & contact**, choose a **Contact form** option. Website, Instagram and LinkedIn take full HTTPS links. Leave unused fields blank. When Contact is visible, any email you enter appears as a link. Even when Contact is hidden, saved fields remain in the source files. Remove any information you would not want a repository reader to see.

| Option | What to enter | What visitors see on the built site |
| --- | --- | --- |
| Demo | Nothing | They can try the form. No message leaves the page. |
| Open email app | A public email address | The visitor reviews a draft and presses Send in their email app. |
| Send to form endpoint | A public HTTPS submission URL | The form sends directly to the configured service. |
| Hide Contact | Nothing | The button and contact links disappear. |

**Direct delivery needs a compatible service.** Choose **Open email app** for the simplest setup without a server. For direct delivery, follow these steps.

1. Create a form with a service or server you control. Verify your destination inbox there. Enable spam protection and rate limits.
2. Confirm that the service accepts a JSON POST with `name`, `email` and `message`. It must respond directly with a successful HTTP status and JSON containing `{"ok":true}`. A redirect to a thank-you page won’t work. A different domain must allow your site’s origin and the browser’s OPTIONS request.
3. Choose **Send to form endpoint**. Paste the public HTTPS submission URL in **Public HTTPS form endpoint** and save. Anyone who can read this page’s source can see that address. Keep passwords, private tokens and API keys on the server.

**Test before sharing.** Save locally. Studio, downloaded previews and the Portfolio tab served by `npm run dev` always simulate form submissions. The email and social links themselves are real. To verify delivery, serve the built `dist/` folder on a test host you control. Send yourself a test message and check the inbox and reply address. An acceptance message only confirms that the service accepted the request. If the service fails or takes longer than 20 seconds, the form keeps the message and gives control back to the visitor. It never resends automatically.

#### Choose what appears in Projects

Open **Projects → Full homepage** and use **Preview**. Drag project rows to reorder them. The menu follows that order and includes visible ready projects only. To remove a sample from the website, select its row, open **Copy**, check **Hide project from website** and save. Repeat for the other sample. A hidden project remains in the editable folder. If you reuse a sample, replace its title, sample label, credits, images, captions, highlights and story.

Open the **Projects** menu as a visitor. Select a title to jump to its card or use the copy button beside it to share a direct link. On desktop, hover over the row or focus it with the keyboard. Escape closes the menu. Host the site at the domain root. Once you have a domain, enter its full HTTPS address in **Opening → Name & contact → Published site URL**. Copied links will use that address. The homepage sharing image comes from your video poster or the first visible project’s lead image. Without a published address, the browser copies the current site address and offline previews hide the copy button. Local links only work on your computer.

**You should see** your greeting and credentials on the homepage, your name after scrolling, and the same project order on the homepage and individual project pages. Check **Desktop** and **Mobile**. Save locally before leaving.

[Next · Tell your story](#2-make-your-first-project) · [Contents](#contents)

## 2. Make your first project

Open your starter folder in Codex. Paste this request into the conversation and press Enter. You can start before you have the photos.

**In Codex · Turn a conversation into a draft**

```text
Read AGENTS.md and docs/FIRST-PROJECT.md
in this folder. Help me turn a
conversation and the materials I share
into one editable project. First tell me
where to put my transcript and media
outside the project. I may send several
batches. Wait until I say
“That’s everything” before drafting.

Then look at what you can actually open.
Find what I made, what I contributed and
the decision that makes this story worth
telling. Ask up to three short questions
only if the answers would change the
page. If you have enough, start writing.

Create a new draft alongside the
examples. Keep my voice, credit
collaborators and use only material I’ve
cleared for this draft. Choose and
sequence the images. Build the story
with Studio-editable text and photos
where supported. Save it in this folder.
Show me the Studio link, explain your
choices and tell me what you couldn’t
verify. Leave the project a draft. Don’t
upload or publish it.
```

**You should see** a suggestion for a separate input folder and a promise to wait. Codex should hold off on writing the page until you finish sharing.

![Gather rough speech and cleared images. Find one decision, make a draft, then check the page in Studio and decide whether to approve it.](figures/story.svg)

Give Codex your words and any images you can share. It will look for a decision that shaped the work and build a draft. You review it in Studio and decide when it’s ready.

### Tell it to a curious friend

Record a voice memo or type a few lines. Thirty seconds can be enough. Five minutes or half an hour can work too. Start with the part you remember most clearly.

- What did someone see, hear or do when they encountered the work?
- What almost went differently? What made you change your mind?
- Which part was yours? Who else should get credit?
- What changed afterward? What were you only hoping would change?
- If you could show me one photo, what should I notice in it?

You don’t have to answer every question. A correction halfway through a sentence can be the most useful part.

### Turn speech into text

A *transcript* is the written version of what you said. Rough is fine.

1. On a supported iPhone, open **Voice Memos** and record yourself. Tap the recording when you’re finished.
2. Tap **More** (the three dots), then **Copy Transcript**. To select a shorter passage use **View Transcript**. [Apple’s instructions](https://support.apple.com/guide/iphone/view-a-transcription-iph00953a982/ios) cover supported devices, languages and regions.
3. Paste the text into a private note. Transfer it to your computer using a method you trust. Check names, roles, numbers and any places where the transcription missed a word like “didn’t”.
4. Paste the approved text into the Codex conversation, or save it as `story.txt` in the separate input folder.

**No transcript button?** Dictate into a note using the microphone on your phone keyboard, or type the parts you remember. On any device, a brief text summary works. If Codex can’t open audio, video or attachments, give it the relevant words and a description of what a frame shows. It can leave the actual file out.

### Share only what you’ve cleared

Letting an AI tool read a file can share its contents with that service. Publishing a website is a separate decision. Get permission for both uses where needed. Keep confidential material, personal addresses, private conversations and uncleared faces out of the material you share.

1. Create a folder called **Project inputs** beside the starter. For example, keep `Documents/Project inputs` and `Documents/agentic-portfolio-studio` as two separate folders.
2. Put the rough text and selected photos, sketches, screenshots, notes or short clips in **Project inputs**. Keep originals outside the starter, including its web media folders.
3. Tell Codex the folder’s location and which items it may read and use. It may ask for permission to read that folder. Grant only the access needed. You can point to individual files or paste approved text instead.
4. Send as many batches as you like. Say who took a photo, who made the work and which details are off limits. For a text-only page, say “Use just the words for now.”

**In Codex · Choose images and write captions**

```text
When I finish sending material, choose
the smallest set of cleared images that
explains the work. Tell me which one
should lead and why. Describe what’s
visible in the alternative text. Use
each caption to tell me something the
picture can’t. Leave out anything you
can’t open or don’t have permission to
use.
```

You’ll get the image choices and captions with the draft, after you finish sending materials.

### Give the signal

1. Send **That’s everything** as a new message in Codex. A line in a file doesn’t give that signal.
2. If Codex asks a question, a short answer works. “I designed the lettering. Jo printed the cards. We never counted visitors.” It’s also fine to say you don’t know.
3. Look for a saved draft, a Studio link, a short explanation of the image order and any facts still in doubt. If the old preview is running, ask Codex to restart it after writing the files.

### A small example

**Fictional voice memo**

> “So the door was, um, always propped open. Which meant my sign was facing the wall. I tried a strip on the floor instead. I cut the letters from the same blue tape we used for the stalls.”

**Photo description** — Blue tape spells “MARKET” on the floor across a doorway.

**Draft title** — A sign under your feet

**Opening paragraph** — With the door propped open, my market sign faced the wall. So I cut letters from blue tape and put the sign on the floor.

**Caption** — The tape came from the same roll we used to mark the stalls.

**Alternative text** — Blue tape letters spell MARKET across the floor of an open doorway.

**Left out** — The draft makes no claim about how many more people found the market. The speaker didn’t say.

### Review before you decide

1. Open **Projects** in Studio and select your new title. Choose **Preview** and **Full project details** to read the story on the card when a story is present.
2. Check who did what, the spelling of each name and whether you’re allowed to show every image. Check each caption against the photo. Ask Codex to remove any statement you can’t support.
3. Switch between **Desktop** and **Mobile**. Follow [the Studio steps](#3-refine-it-in-studio) for changes. Save before you ask Codex to edit the same files.
4. Leave the project on **Private draft** until you choose otherwise. You can share a rendered preview privately for feedback. A public GitHub repository would expose draft files too.

If you only get an outline, ask Codex to write the actual draft in the open folder and show you the running Studio link. If Studio still shows the old title, save any changes you want to keep before you restart the preview.

The examples live in `sites/personal/src/portfolio/projects/paper-peaks/` and `sites/personal/src/portfolio/projects/loop-lab/`. Changing a title keeps its original URL. For a new URL, ask Codex to create a new project folder.

**In Codex · Start a second project**

```text
Read AGENTS.md and
docs/FIRST-PROJECT.md. Make a separate
draft with a new folder and address.
Keep every existing project and its
position. Append this one at the end.
Tell me where to put the next batch of
materials and wait for
“That’s everything” before drafting.
Leave it unpublished.
```

Look for both titles under **Projects** after the second draft is built. If the first one is missing, stop before saving. Ask Codex to check both project folders and their order.

[Next · Refine the draft](#3-refine-it-in-studio) · [Contents](#contents)

## 3. Refine it in Studio

Use the Studio tab from chapter 1. You’ll keep one small edit, close the tab and find the change again. Leave any public sharing for later.

### Save one change and come back

1. Choose **Projects** and select the title of your draft if its row is closed.
2. Under **Copy**, change **Title**. Click outside the box. Look for **Unsaved changes**.
3. Choose **Undo** to step back. Choose **Redo** to put your edit back.
4. Choose **Save locally** at the top. Wait for **Saved locally**. This saves supported changes across *all* projects and the opening to the folder on this computer.
5. Close the Studio tab. Stop the preview with **Ctrl+C** in its terminal. If Codex started the preview, ask it to stop it.
6. Reopen the same project folder tomorrow. Ask Codex to start the preview again, or run `npm run dev` from that folder. Open the new Studio link.

**You should see** your edited title. **Reset** asks before it discards unsaved edits across the workspace. Cancel to keep working. Confirm to return to the last version the server loaded or saved. Reset won’t erase an edit already saved to disk.

> **If saving fails, keep the tab open.** Choose **Recovery → Download current changes** and keep the JSON somewhere private. A newer save in another tab or a file change by Codex can make this tab out of date. Open a fresh tab to compare. After direct file edits, restart the server first. Reapply only the changes you still need. If a save stays stuck or a build reports an interrupted save, keep the hidden folder named `.portfolio-save-local`. Ask Codex to compare its backups with your files before changing anything.

### Recover unsaved changes

**Save locally** is the durable copy. While editing, look for **Tab backup updated**. If the server stops or you lose the preview, keep this tab open. Choose **Recovery → Download current changes**. It works offline and contains the changed fields and original values for manual review. Keep the JSON private and outside your project. It contains no photos or video. The separate **Download Preview** action creates rendered pages.

If you reloaded Studio, look for **Recovery available** in the same tab within 24 hours. Choose a backup, then **Restore tab changes**. Check the preview, use Undo if needed, and choose **Save locally**. Restore does not write files. If the saved version changed, use **Download backup** and compare the changes manually. New edits do not replace earlier unreviewed backups. Closing the tab, blocked browser storage and switching to a different browser or port can make recovery unavailable. Temporary media may need to be imported again after restarting the server.

**If Studio fails to start**, check the terminal and use **Retry startup**. For an interrupted preview, wait for the automatic retry or choose **Retry preview**. A timed-out save may already have reached disk. Studio never repeats it automatically. Check the saved files before retrying. If a photo batch stops, review the results in Gallery, keep the photos already added and select only the missing ones. Supply alternative text before saving.

### What survives closing the window?

![Four places to look. Unsaved tab edits are temporary. Reopen saved files in Studio, pushed versions in GitHub and deployed pages at the site address.](figures/keep.svg)

| Where | How to get back |
| --- | --- |
| Unsaved tab | Save before closing. After a reload, check **Recovery available** in the same tab. |
| Private changes JSON | Open it locally to compare original and edited values. It has no media or automatic import. |
| Editable folder | Start the preview there and open Studio. Keep a private backup of the folder. |
| Version sent to GitHub | Open the repository and check the commit history. Unsaved work and later local changes aren’t there. |
| Public deployment | Open the address from Cloudflare. It shows the deployed build. |
| Downloaded preview | Open the HTML file, or extract the ZIP and open `index.html`. This is a rendered copy. You cannot restore editing from it. |

**Download Preview** uses current changes even before you save. Select **Current project** for one HTML file, or **Entire portfolio** for a ZIP with its media. The portfolio ZIP can include drafts. Check it before sharing. For a large file, choose the ZIP.

### Work with photos

Use images you have permission to keep in the project. Try a JPEG smaller than 20 MB. Keep private originals elsewhere.

1. Open **Gallery** and choose **+ Add photos**. Select one or more images.
2. Select a thumbnail under **Full Gallery**. Open **Caption and alternative text**. Fill in **Alternative text** for every new photo before saving or downloading. Describe the visible information someone would miss.
3. Put the reason the image matters in **Caption (optional)**. Check **Show captions on website** if you want to display them.
4. Under **Move in gallery**, use **Earlier** or **Later**. The star adds a photo to **Featured slideshow** on the card. Use **Move in slideshow** to change that order separately.
5. Under **Crop and mobile image**, adjust **Crop position** or choose a different **Mobile image**. Switch **Desktop** and **Mobile** over the preview to check faces, text and edges.
6. To replace a photo in one spot, choose **Edit** above the preview. Click the displayed photo, choose another in **Replace photograph**, review its description and caption, then choose **Use photograph**. The other placements can keep their own images.
7. Close any expanded photo panel with **Done**. Choose **Save locally**. Reopen the project to confirm.

Studio saves selected, prepared JPEG copies under the project’s `assets/web/`. Removing a photo from the gallery can leave the file on disk. Review unused images before sending files to GitHub.

**Opening video** imports are temporary. Download a preview if needed. Choose **Opening** → **Opening video** → **Discard video preview** before saving other edits. For a lasting video, ask Codex to place a cleared web MP4 and matching poster in the opening’s assets and update the source.

### Edit words and layout

**Title** supplies the mobile heading and project menu label. Use **Desktop title lines** for up to three custom lines. When you rename a project, revise those lines too or clear them to use the same title everywhere.

1. Choose **Preview** to use links and open **Full project details**. Choose **Edit** to click a supported story paragraph. Change the text and choose **Done**. If an item won’t open, ask Codex to edit it in the source.
2. Use **Spacing** to adjust the card for the selected device. Use **Align** to move a supported element. Switch views and check nearby text for overlap.
3. Use **Chapters** to reorder existing sections. Drag project rows or use the arrow buttons to change project order. **Save locally** before switching to file edits.

**In ChatGPT · Try a smaller wording change**

```text
Give me two shorter versions of the
paragraph I paste next. Keep my voice
and every credit. Don’t add results or
turn an intention into a claim. Tell me
if a shorter version loses a detail.
```

Paste only cleared text. Choose a version, then apply it in Studio or use the next request.

**In Codex · Apply the wording I picked**

```text
I’ll paste the current passage and my
approved replacement next. Find that one
passage in this draft, including any
Studio overrides. Change only that text,
keep its editing key, and check both
layouts. Tell me which file changed and
show me how to review it locally.
```

Look for the new words in the same section on both screen sizes. If there’s more than one match, point Codex to the exact project and paragraph.

**In Codex · Change one section**

```text
In the draft’s first story section,
place the process photo beside the
explanation on desktop and below it on a
phone. Keep the existing type and
colors, preserve editing keys and leave
other projects alone. Check the actual
result in Studio. Keep the draft
unpublished.
```

Check that the photo sits alongside the words on desktop and below them on a phone. If the text gets cramped, ask Codex to put the picture below it on both screens.

Ask Codex for new sections, new projects and structural changes. It can also compare corrections you accept over time. The creative guides start without learned preferences. With a ZIP, you can tell it which corrections to remember without using Git. Leave private details out of those guides.

### Decide when it belongs on the site

**In Codex · Check readiness without changing it**

```text
Review this draft as a first-time
visitor. Check the story, title,
description, credits, image permissions,
alternative text, featured images and
highlights. Check the desktop and phone
layouts. List missing facts, media or
approvals. Don’t invent filler, change
status, send files or publish.
```

Use the list Codex returns to check gaps. A ready project needs a title, a subtitle or an unlabeled description in Additional text, a gallery with alternative text and a story file. If you set a featured list, include at least one photograph.

In **What's cool**, choose **+ Add highlight**. Write one point in **Lead line** and explain it in **Explanation**. Turn on **Show “What makes it cool?”** for three to eight complete points. Turn it off to keep the text in Studio and omit it from the site. Paper Peaks demonstrates the panel and Loop Lab shows the simpler card.

Read the actual story. A successful check can’t establish truth or permission.

1. When you approve it, open **Copy** → **Project status** and choose **Ready**. Leave **Hide project from website** unchecked.
2. Choose **Save locally**. Refresh the Portfolio tab. Check the card, **Full project details** and the separate page, such as `/paper-peaks/` for the first example. This is still a local preview.
3. To take it out of the next build, check **Hide project from website** and save, or return it to **Private draft**. An already live page stays live until you deploy the updated build. Earlier commits, shared previews and older deployments may still contain the material.

[Next · Keep a version on GitHub](#4-keep-a-copy-on-github) · [Contents](#contents)

## 4. Keep a copy on GitHub

This optional step sends selected files to your GitHub account. You’ll use [GitHub Desktop](https://desktop.github.com/) so you can see every file before sending it. If you just want to work locally, [skip to the maintenance checklist](#6-make-changes-later).

A **repository** is a folder with version history. A **commit** records a snapshot on your computer. A **push** sends recorded commits to GitHub. Sending a private copy still shares the files with that service.

### Check before you send

Save your edits and stop the preview. Anyone who can read the repository can read drafts, prepared media, hidden contact settings and the learning guides. Keep private changes JSON files and recovery folders outside the repository. Check the public name and email you want on commits. Keep the original MIT notice with the code and check permissions for your own work.

**In Codex · Review only**

```text
Show me the files this folder would send
to a new GitHub repository, including
hidden files, drafts, unused media and
earlier commits if any. Flag private
material, credentials, identifying
metadata, missing permissions or license
placeholders without echoing private
content. Compare that list with the
public dist folder. Tell me what I
should leave out. Don’t stage, commit,
push, delete or contact a service.
```

Expect two lists. The repository may include source files that won’t appear in the built website. If the public folder is missing, ask Codex to run `npm run build` and repeat the comparison.

### Make a new personal copy from the ZIP

1. Create a [GitHub account](https://github.com/signup) if needed. Install GitHub Desktop and sign in. Check your Git name and email in the app’s Git settings.
2. In GitHub Desktop choose **File** → **New Repository** or the welcome option to create a new repository on your hard drive. Give it an unused name such as `my-portfolio`. Choose a private local parent folder. Desktop creates a new folder inside it.
3. Leave the optional README, ignore rules and license additions off. Choose **Create Repository**. A *branch* is a line of versions. Check **Current branch** is `main`. If another branch name appears, settle that name before using the settings in chapter 5.
4. Copy the reviewed files from the starter **into** this new folder. Put `package.json` directly inside it. Include `package-lock.json`, `.gitignore`, the root guides and license, and the `docs`, `scripts`, `sites`, `tests` and `workers` folders. On a Mac, **Command+Shift+.** reveals hidden files. On Windows, turn on **View** → **Show** → **Hidden items**.
5. Leave out `.git`, `node_modules`, `dist`, `.env` files, `.portfolio-save-local`, `private-studio-changes-*.json`, other recovery files, ZIPs, private inputs and originals. Keep the new folder’s own Git data intact. If anything is uncertain, pause and repeat the review in that folder.
6. Use this **new folder** for future edits. Open a [new terminal here](#start-without-codex). Run `npm ci`, then `npm test` and `npm run build`. Start the preview with `npm run dev`. Confirm your work opens from this copy before storing the old one as a backup.

Already working in your own independent repository with history? Open it in GitHub Desktop. Check the account and folder, then use the update steps below. Avoid a second nested repository.

### Send the first reviewed version

1. Open **Changes** in GitHub Desktop. Select each filename to inspect it. Check only what you intend to include. If a file contains anything sensitive, stop and keep it out of the folder. Don’t rely on ignoring it after a commit.
2. Type a short **Summary**, such as “Add the reviewed portfolio files”. Select **Commit to main**. Check **History** for the snapshot. All local commits in this branch can be sent together.
3. Choose **Publish repository**. Check the destination account and name. Leave **Keep this code private** checked. Unchecking it allows others to read the source. Confirm **Publish repository** only when you’re ready to send it.
4. Open the repository on GitHub in a browser. Match the account and repository in the address, the private label, branch, latest message and file list. Open a file you changed to check its contents.

**You should see** your chosen files on GitHub. Nothing in this starter deploys by itself. The next chapter connects a website builder. See [GitHub’s illustrated Desktop walkthrough](https://docs.github.com/en/desktop/getting-started-with-github-desktop/creating-your-first-repository-using-github-desktop).

### Edit from a chat without a local folder

Once the reviewed files are on GitHub, **GitHub can be your working copy**. You can ask for a caption change from another computer, review it online and update the site without opening a terminal. Keep a private backup and your originals. Verify every change you need has reached GitHub before setting a local folder aside.

![ChatGPT or Codex reads GitHub. A tool with write access proposes a separate change. You review the pull request. Merging into main can trigger a connected Cloudflare build.](figures/connected.svg)

#### Connect once

1. In ChatGPT open **Settings** → **Plugins** → **GitHub**. Install or connect if prompted. On GitHub, check the account and select only your portfolio repository. [OpenAI’s GitHub instructions](https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt) cover permissions and missing repositories.
2. Copy the repository address from GitHub into your chat. Paste the request below and press Enter. Never paste a password or access token.

**In ChatGPT · Check the connection**

```text
Use GitHub to read the portfolio
repository I just linked. Tell me the
owner, repository, branch and one
project title from the files on main.
Can you read files, propose a change
on a branch, open a pull request and
run checks here? Say which you can do
without trying any writes. Change
nothing.
```

**You should see** the same title and repository you see on GitHub. If they differ, stop and check the connection. [Available actions](https://help.openai.com/en/articles/20001256-plugins-in-chatgpt) vary. A chat that can read your site may only be able to suggest words.

#### Make the next edit

1. If your GitHub plugin supports edits and pull requests, continue in that chat. For changes that need a working project and tests, use [Codex Cloud](https://developers.openai.com/codex/cloud/). On the web or desktop, start a chat and choose **Work in** → **Cloud**. Select an available environment, the workspace where Codex runs. Connect GitHub if asked and select your repository or give Codex its address. If Cloud is missing, check workspace access or use the local route.
2. Give the project title, current caption and exact new wording. Paste this request. A *pull request* is a proposal you can inspect before combining it with `main`. A *merge* accepts the changes into that branch.

**In Codex or a connected chat · Prepare a caption edit**

```text
Start from the latest main in the
portfolio repository I named. Read
AGENTS.md. Change just the caption I
specified, including any Studio override
that controls it. Preserve the photo,
credits and visibility. Show the exact
change. With Node 22, run npm ci if
needed, npm test and npm run build.
Show desktop and mobile views if
possible. Tell me what you couldn’t
check. Wait for my review before
sending changes to GitHub. Don’t merge
or deploy.
```

3. Check the proposed words, files and test results. If the chat can only suggest edits, give the approved wording to Codex Cloud. For a new story, use [the conversation prompt](#2-make-your-first-project) with cleared text and supported attachments. A cloud task can’t see a folder on your computer. Keep raw inputs out of GitHub.
4. When the change is safe to share, ask the tool to open a pull request from a separate branch into `main`. This sends files to GitHub. **A connected host may already create a public preview of that branch.** Review [preview settings](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) before sending the branch. Keep private material out.
5. Open the pull request on GitHub. Check the destination is your repository’s `main`. Inspect [**Files changed**](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/reviewing-proposed-changes-in-a-pull-request), the images and available checks. Ask for corrections in the same task if needed. Leave it open until you’re satisfied.
6. When you approve the change and any public rebuild, choose [**Merge pull request**](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/merging-a-pull-request) if available and confirm. Check the changed file on `main`. With [automatic hosting](#5-go-live-with-cloudflare) connected, check the deployment and open the live page too.

**Want Studio again?** In GitHub Desktop, choose [**File** → **Clone Repository**](https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories-from-github-desktop). Select your repository and a fresh location. Choose **Clone** to bring the files back. Follow [chapter 1](#1-set-up-your-computer) from that folder. Studio’s visual controls and **Save locally** need a running local copy. The GitHub connection works without a hosted Studio.

### Send a later update from your computer

Before editing an existing local copy, check for unsaved or unpushed work. Keep it safe. If you have changes in both places, ask Codex to compare them before combining them. For a clean folder, select `main` in GitHub Desktop, choose [**Fetch origin** and then **Pull origin**](https://docs.github.com/en/desktop/working-with-your-remote-repository-on-github-or-github-enterprise/syncing-your-branch-in-github-desktop) if updates are available. This brings the latest files from GitHub to your computer. Restart Studio after updating the files.

After your edits, review **Changes**, enter a summary, select **Commit to main** and review **History**. When you approve all outgoing commits, choose **Push origin**. [GitHub’s commit guide](https://docs.github.com/en/desktop/making-changes-in-a-branch/committing-and-reviewing-changes-to-your-project-in-github-desktop) shows the review controls. With automatic hosting connected, this push can make a public change.

For a mistaken edit in an existing commit, use **History**. Right-click the commit and choose [**Revert Changes in Commit**](https://docs.github.com/en/desktop/managing-commits/reverting-a-commit-in-github-desktop). This creates a new correction. Test it before pushing. Reverting leaves history intact. If a secret was exposed, revoke it with its provider immediately and follow [GitHub’s sensitive-data guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

[Next · Connect hosting](#5-go-live-with-cloudflare) · [Contents](#contents)

## 5. Go live with Cloudflare

This optional chapter can put a website on the public internet. Use **Cloudflare Pages** with its GitHub connection. It can read a private repository and serve only the public build. Studio stays on your computer.

### Check what visitors will get

**Before your first deployment**, replace the sample name, location and services. Hide or fully replace Paper Peaks and Loop Lab. Check your public links, decide whether to show Contact and verify the domain used by copied links. Check what appears in the built pages separately from what will be readable in the source repository.

1. Stop the local preview with **Ctrl+C** if it’s running. In your working folder, run the commands below before you connect anything. A *build* makes a fresh set of pages from your saved files.

**In Terminal or Command Prompt · Check and build**

```sh
npm test
npm run build
```

2. Open `dist` in your file manager. Look for `index.html`, `404.html`, a folder for each visible ready project and the web media used by those pages. The starter includes both sample project folders. The [404 page](https://developers.cloudflare.com/pages/configuration/serving-pages/) makes unknown addresses show a missing page.
3. Start the preview again with `npm run dev` and check the Portfolio tab. Review the opening, which can appear even with no ready projects. Check the matching commit on GitHub. Cloudflare reads that version. It cannot see unsent local changes.

### Connect only your repository

1. Sign in to your own [Cloudflare dashboard](https://dash.cloudflare.com/). Open **Workers & Pages**. Choose **Create application** if prompted.
2. Follow the link near the bottom to **Pages**. Choose **Import an existing Git repository**, then **GitHub**. If you see a Worker deployment form, return to the [Pages connection steps](https://developers.cloudflare.com/pages/get-started/git-integration/).
3. When asked about GitHub access, choose [**Only select repositories**](https://developers.cloudflare.com/pages/configuration/git-integration/github-integration/) and grant access to just this repository. Keep existing unrelated permissions unchanged. If you can’t limit access, pause.
4. Select your repository and choose **Begin setup**. Check the owner again. Use the following values under the build settings.

| Setting | Value |
| --- | --- |
| Project name | A name you’re happy to have in the public address |
| Production branch | `main`, the branch you just reviewed |
| Framework preset | None |
| Root directory | Leave blank. The repository root contains `package.json`. |
| Install | Pages installs dependencies automatically. Keep `package-lock.json` in GitHub. |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Environment variable | Set `NODE_VERSION` to `22`. No secrets are required. |

Check [build directories](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [Node version settings](https://developers.cloudflare.com/pages/configuration/build-image/) if the form changes. Never set the output to the whole repository or run `npm run dev` on the host.

### Make the first deployment

1. **This is the public step.** Select **Save and Deploy** only when the listed version may go live. A *deployment* puts the built pages online.
2. Watch the build log. After success, choose **Continue to project**. Match the deployment’s commit to the one you reviewed. Copy the assigned production address, typically `your-project.pages.dev`.
3. Open that address in a private browser window. Check the homepage, a ready project page, a picture and the phone layout. Visit `/studio`, a draft address and a made-up address. You should see the missing-page response at each.
4. Check **Settings** → **Build** → **Branch control**. With automatic production deployments enabled, a push to `main` starts a rebuild. A successful deployment can replace the live site. Other branches can create [public preview addresses](https://developers.cloudflare.com/pages/configuration/preview-deployments/). Set [preview branch control](https://developers.cloudflare.com/pages/configuration/branch-build-controls/) to **None** if you don’t want those builds.

**If the live version is wrong**, find the last known-good production build under **All deployments**, open its three-dot menu and choose [**Rollback to this deployment**](https://developers.cloudflare.com/pages/configuration/rollbacks/). Correct the GitHub version before the next automatic build. Review the site again.

You can add a custom domain later. A hosted editor would need separate authentication, private storage, recovery and deployment checks. This path hosts static pages only. **Publish** stays disabled in your local Studio.

[Next · Return to your project](#6-make-changes-later) · [Contents](#contents)

## 6. Make changes later

**Working from GitHub?** [Start a connected chat](#edit-from-a-chat-without-a-local-folder). Check the latest `main`, describe the edit, review the proposed files and checks, then merge when ready. Confirm the new version on GitHub and any live deployment. You can skip the local checklist.

**Working in Studio?** [Bring in any GitHub changes first](#send-a-later-update-from-your-computer).

Start with the same folder you last saved in. If you followed chapter 4, use the repository folder you created there.

1. Run `npm run dev` or ask Codex to start the local preview.
2. Edit in Studio and choose **Save locally**. Wait for **Saved locally** before closing the tab. If Codex edits files directly, restart the preview and refresh the browser.
3. Check Desktop, Mobile and the Portfolio tab. Stop the preview. Run `npm test` and `npm run build`. Review `dist`.
4. If you use GitHub, check **Changes**. Review the project’s `project.json`, story files and selected `assets/web/` images. Also check `site/site-config.json` for order and `site/homepage/opening.json` for the introduction. Look for anything you don’t want to send.
5. Commit the approved changes. Push only when the outgoing versions can be shared and any connected public rebuild may start.
6. If hosted, check the latest production deployment, commit and public address. Reopen the exact page you changed.

### Upgrade from version 1.0

Your portfolio is an independent copy. A new starter release won’t update it automatically. Keep the old folder until you’ve checked the new build.

1. Save locally, stop the preview and back up the entire editable folder privately. If you have a Git repository, preserve its history. Extract version 1.1.0 into a **separate** folder.
2. In the new folder, move the two sample project directories outside `sites/personal/src/portfolio/projects/`. Copy your old project folders there, including their content and web images. Keep all existing slugs.
3. Under `sites/personal/src/portfolio/`, copy your old `site/site-config.json`, `site/homepage/opening.json`, any `site/homepage/assets/` and `media.json`. Keep your existing `docs/portfolio-creative/` notes private. If you customized other code or styles, compare the versions and bring those edits across individually.
4. Run `npm ci`, `npm test`, `npm run build` and `npm run dev` in the new folder. Check the opening, project order, titles, images, standalone pages and hidden projects. Make sure there’s no example content on your public site. Save a small edit and reopen Studio to verify it.
5. When satisfied, use the reviewed files for your next update. If anything is missing, stop the new preview and reopen your untouched backup. Keep the old copy until the new version is verified.

Older profiles start with Contact hidden. Set your display name and links in **Opening → Name & contact**. Older projects without the new highlights setting keep their existing highlights. Once you change the switch, enabled highlights appear on the homepage card only. Turning them off keeps the text in the editable project.

**In Codex · Upgrade an existing copy**

```text
Compare my current portfolio with the
fresh starter in a separate folder.
Preserve my projects, URLs, media, Studio
edits, settings and customizations.
Keep example content out of my site.
Test the upgraded copy on desktop and
mobile and show me what changed.
Keep my original folder intact.
Do not commit, push or deploy.
```

### If something goes wrong

| What happened | Try this first |
| --- | --- |
| A command isn’t recognized | Install Node.js 22 with npm. Open a fresh terminal and check both versions. |
| The terminal can’t find `package.json` | Go back to the folder containing that file and **START-HERE.html**. |
| Port 8877 is busy | In the terminal already running this preview, press **Ctrl+C**. Ask Codex to identify any unfamiliar process before stopping it. |
| The homepage is blank | Check **Projects** in Studio. Drafts and hidden projects have no public page. Check the opening separately. |
| A photo is missing | Check the chosen photo, featured star, gallery visibility, filename and capitalization. Confirm the web copy was saved and included in the commit. |
| An edit disappeared | Check the folder and [look for a tab backup](#recover-unsaved-changes). A rendered preview can help you retype text. |
| A tab is stale | Keep it open. Download your changes privately and compare with the newest saved version in a fresh tab. |
| The contact form says Demo | Local and downloaded previews simulate delivery. Check the saved mode and the [built-site test](#set-up-the-contact-form). |
| A build failed | Read the first useful error in the [build log](https://developers.cloudflare.com/pages/configuration/debugging-pages/). Check Node, the lockfile, image paths and required project fields. |
| AI changed the words but the site still looks the same | Check for a proposed change that hasn’t been merged. A chat suggestion or cloud task alone leaves `main` unchanged. |
| The live page hasn’t changed | Compare the local commit, GitHub’s `main` and the deployed commit. Check automatic builds and the production address before refreshing. |

**In Codex · Diagnose a build error**

```text
I’ll paste the first error from my build
with private paths, names and secrets
removed. Explain it simply. Inspect this
starter, make the smallest local
correction that preserves my work, then
rerun the checks. Tell me what changed.
Don’t push, publish or change any
account.
```

Expect an explanation, a local fix and the result of the new checks. If you still see an error, share the first redacted line from the new run.

### What was checked

This guide was walked through on a Mac with Node.js 22 and Chrome at desktop and phone sizes. The local checks used fictional material, including a text-only story and a project with synthetic images. The offline guide, saving, reopening, preview downloads and public build were checked locally. Provider instructions come from the linked documentation. No live site was deployed for the walkthrough. Windows, physical phones, connected GitHub edits, Codex Cloud, hosted Studio and an independent beginner study remain untested. PDF export is paused.

[Return to contents](#contents) · [Start a new conversation](#2-make-your-first-project)
