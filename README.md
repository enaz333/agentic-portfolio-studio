# Agentic Portfolio Studio

Build a portfolio from a conversation, a few images and your own words. Edit the examples in a local visual editor or ask a coding agent to turn your materials into a new draft.

**[Start here — illustrated handbook](docs/SETUP.md)** · [What’s new in v1.1](CHANGELOG.md) · [Upgrade an existing portfolio](docs/SETUP.md#upgrade-from-version-10)

![The fictional starter portfolio with an introduction, Contact and Projects controls, and the Paper Peaks illustration project](docs/figures/starter.png)

## Try it locally

Choose **Use this template** to create your own repository or download the ZIP and extract it. Double-click **START-HERE.html** for the offline handbook. You can try the editor without a GitHub account, hosting service or AI subscription.

Use **Node.js 22** and its bundled npm. Open a terminal in the folder containing `package.json` and run these commands.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the printed **Portfolio** and **Studio** links. Keep the server on this computer. It has no login. Stop it with **Ctrl+C**.

## Make it yours

1. In **Opening → Name & contact**, replace the fictional display name. Edit the greeting, bio and credentials separately. [Set up the contact form](docs/SETUP.md#set-up-the-contact-form) when you’re ready. Demo mode sends nothing.
2. In **Projects**, try **Paper Peaks** for a card with highlights and **Loop Lab** for a simpler one. Change a title, undo the edit, then try **Full homepage** on desktop and mobile. The Projects menu follows the order of visible ready projects.
3. Choose **Save locally** to keep changes in the editable folder. Refresh the Portfolio tab to see the saved version. To make a new project, use the [first-project workflow](docs/FIRST-PROJECT.md).

**Before sharing**, hide or replace both examples and check the bio, credits, contact details, social links and published URL. Anyone who receives the source can read hidden projects, drafts and unused files. Keep private originals, transcripts and recovery files elsewhere.

## Keep your work safe

- **Save locally** writes supported edits and selected prepared images. It never commits or publishes. New opening video imports are preview-only.
- **Recovery → Download current changes** saves a private record of edits and original values without media. When browser storage is available, Studio keeps a temporary backup in the same tab for up to 24 hours. [Recover an interrupted edit](docs/SETUP.md#recover-unsaved-changes).
- **Download Preview** produces rendered pages that can include drafts. Keep a separate backup of your editable folder.
- **`npm run build`** replaces `dist/` with the public site. Deploy only that directory at the root of your domain. The editor and recovery tools stay local.

## Work with an agent

Read [AGENTS.md](AGENTS.md) for editing and verification instructions, [Creative Intelligence](docs/portfolio-creative/CREATIVE-GUIDE.md) for editorial preferences and [connected editing](docs/SETUP.md#edit-from-a-chat-without-a-local-folder) for GitHub workflows.

To update the handbook, edit [docs/SETUP.md](docs/SETUP.md) and run `npm run guide`. The tests check the offline edition against its source.

## License and scope

The starter is available under the [MIT license](LICENSE). Keep the notice with copies and check rights for any content you add. The npm dependencies esbuild and Marked have their own MIT licenses. Hosted Studio and cloud publishing are disabled in the starter. PDF export is paused.
