# Creative Intelligence

This is a local editorial practice. An agent reads the creator’s accepted changes, records a small number of reusable lessons and uses them on the next project. No background job, external AI API or separate database is needed.

Start with [Copy](COPY.md), [Design](DESIGN.md), [Storytelling](STORYTELLING.md) and [learning state](learning-state.json). For new projects use [the intake and build workflow](../FIRST-PROJECT.md). The directions and fictional examples under **Starting guidance** are editable defaults. Each guide has a separate **Learned preferences** section. Begin with no assumptions about the creator.

## Establish a baseline

The bookmark is the last fully reviewed, accepted commit in **this copy**. A null value means there is no Git baseline yet. Skip the Alex Rivera profile, Paper Peaks, Loop Lab and upstream release changes when learning preferences. Only learn from the creator’s own accepted edits and feedback.

- **With history.** Identify the creator’s accepted starting point. If it is the current commit, `git rev-parse HEAD` gives its full ID. Record that ID as the bookmark. Never import lessons from prior history. Keep pending changes separate.
- **ZIP or no commits.** Leave the bookmark null. With permission, keep a private comparison copy of accepted editable files outside the project. Compare the next accepted version locally, then replace that copy only after review. If no earlier version is available, use direct feedback and establish a baseline now. Start a Git baseline when the creator begins using commits.

## Before drafting

1. Verify the bookmark belongs to this copy’s history. For a missing, unrelated or rewritten revision, leave it unchanged until you can establish a new accepted starting point. Never fetch a different repository to fill a gap.
2. From the root, substitute the saved full ID for `BOOKMARK` in `git log -p --reverse BOOKMARK..HEAD -- sites/personal/src/portfolio`. Inspect each accepted revision. A single combined diff can hide a sequence of small corrections. For uncommitted work use only changes the creator identifies as accepted.
3. Compare the effective page, including Studio overrides. Look at captions, labels, punctuation, credit order, gallery selection, mobile crops, visual offsets, transitions and chapter order. Read surrounding text and inspect images at the relevant size. Ignore formatting noise, automated changes and experiments.
4. Choose only lessons that apply to the new task. The creator’s current request takes priority over an older preference. Preserve factual accuracy, privacy and accessibility.

## Decide what the evidence supports

| Evidence | How to use it |
| --- | --- |
| Direct instruction | Follow its stated scope. A request for one caption can stay local to that caption. |
| Accepted revision | Record what changed and where. Keep the reason open unless the creator gave it. Look for repeated, independent choices before generalizing. |
| Agent draft, saved experiment, silence or guess | Never treat these as acceptance. Leave them out of learned preferences. |
| Visual warning | Run `node scripts/studio_visual_review.mjs` and inspect the affected device. Track resolution in the layout review, separate from taste. |

For example, if a creator changes “in the workshop” to “at the kitchen table,” that may correct a location. If they repeatedly replace broad labels with the exact place and explain that it matters, retain a lesson about naming the setting where it helps the story.

## At handoff

Review feedback from this session, including a one-word edit or a changed lead photo. Capture only accepted, reusable, non-sensitive guidance in the relevant **Learned preferences** section. State the decision, evidence, scope and any exception. Use a short exact before-and-after pair only if both versions are safe to keep. Never store transcripts, identifying details, sensitive filenames or private drafts. Summarize new lessons to the creator and consolidate duplicates.

Advance the bookmark only through the last fully reviewed and accepted revision, even if the review yielded no new lesson. Keep unreviewed work pending. Never create a commit simply to move the bookmark. When there is no history, update the approved comparison copy instead.
