# Agentic Portfolio Studio

Turn a rough conversation and a few photos into an editable portfolio. Work locally with Studio or ask a coding agent to help shape your first draft.

**[Start here → Open the illustrated handbook](docs/SETUP.md)**

Choose **Use this template** to start your own repository, or download the source ZIP from **Code** → **Download ZIP**.

Downloaded the ZIP? Extract it and double-click **START-HERE.html**. It opens offline before you install anything.

Begin with one empty draft. Talk through an idea, choose the photos you have permission to use and shape the story in Portfolio Studio. **Save locally** writes supported changes to this folder. **Download Preview** makes rendered pages that can include drafts. Keep the editable folder until you have verified a complete backup.

## Quick start

Use Node.js 22 and its bundled npm. From this folder, run the following commands.

```sh
npm ci
npm test
npm run build
npm run dev
```

Open the printed **Studio** link. Press **Ctrl+C** in the terminal to stop. Keep this server private. It has no login. The build replaces `dist/` with the public homepage, visible ready pages, referenced media and a missing-page response. Source files and drafts can be read by anyone who receives this repository.

## Edit from GitHub later

Once you’ve sent your reviewed files to GitHub, you can [connect ChatGPT or Codex](docs/SETUP.md#edit-from-a-chat-without-a-local-folder) and ask for changes without keeping a local working folder. Review a pull request before merging. A connected host may build that version automatically. You can bring the files back whenever you want to use Studio.

## Working with an agent

- [Agent instructions](AGENTS.md)
- [Turn a conversation into a project](docs/FIRST-PROJECT.md)
- [Creative Intelligence and learning](docs/portfolio-creative/CREATIVE-GUIDE.md)

Edit [the handbook source](docs/SETUP.md) and its local illustrations. Run `npm run guide` to regenerate the standalone edition. Tests check that it matches.

## Boundaries and license

Local saving never commits or publishes. Newly imported opening videos are preview-only. The cloud adapters are inactive, hosted Studio needs separate engineering and PDF export is paused.

The starter code is available under the [MIT license](LICENSE). Keep the notice with copies. Check rights for your own content. npm installs esbuild and Marked under their respective MIT licenses.
