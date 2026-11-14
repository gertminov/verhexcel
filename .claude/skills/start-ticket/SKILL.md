---
name: start-ticket
description: Start work on a ticket in a persistent agent worktree (wt1/wt2).
argument-hint: <path to .scratch/<feature>/issues/NN-slug.md>
disable-model-invocation: true
---

# Start ticket

Ticket: $ARGUMENTS

Agents work in the persistent worktrees `.claude/worktrees/wt1` and `.claude/worktrees/wt2`. `main` is checked out in the main repo folder. Every ticket gets its own branch cut directly from `main`. The user reviews the branch and merges it into `main` themselves.

## 1. Preflight

1. Confirm you are in a worktree: `git rev-parse --show-toplevel` must end in `/.claude/worktrees/wt1` or `/.claude/worktrees/wt2`. If it doesn't, stop and tell the user.
2. If `git status --porcelain` shows any changes, stop and ask the user what to do with them. Don't stash or discard them.
3. If no ticket path was given, ask for one.

## 2. Clean up the previous ticket branch

If the current branch is `ticket/*`:

- If `git merge-base --is-ancestor HEAD main` succeeds, the branch is merged. Remember its name and delete it after step 3 with `git branch -d <name>`.
- If it fails, the branch is **not merged**. Stop and ask the user whether it is still in review. Never force-delete it.

## 3. Cut the new branch

Derive the branch name from the ticket filename: `.scratch/<feature>/issues/NN-slug.md` → `ticket/<feature>-NN-slug`.

```sh
git switch -c ticket/<feature>-NN-slug main
```

The local `main` is shared by all worktrees. Don't fetch, pull, or push.

## 4. Prepare the environment

- If `pnpm-lock.yaml` differs from the previous `HEAD`, or `node_modules` is missing, run `pnpm install`.
- `.env` should be a symlink to the main repo's file. If it is missing, notify the user.
- `local.db` is this worktree's own copy of the main checkout's database. If it is missing, notify the user. Don't copy it over an existing one.
- `.scratch` should be a symlink to `../../../.scratch`, the main checkout's tickets. The worktree excludes `.scratch/` with sparse checkout, so ticket edits go straight to the main checkout and never into this branch. If the symlink is missing or `.scratch` is a real directory, stop and tell the user. Don't recreate the setup yourself. The setup is:

  ```sh
  git sparse-checkout set --no-cone '/*' '!/.scratch/'
  git config --worktree sparse.expectFilesOutsideOfPatterns true
  ex="$(git rev-parse --absolute-git-dir)/info/exclude"; mkdir -p "$(dirname "$ex")"; printf '/.scratch\n.claude/settings.local.json\n' > "$ex"
  git config --worktree core.excludesFile "$ex"
  ln -s ../../../.scratch .scratch
  ```
- When you need the dev server, use the port for this worktree: wt1 → `pnpm dev --port 3001`, wt2 → `pnpm dev --port 3002`. Port 3000 belongs to the user's main checkout.

## 5. Work the ticket

Read the ticket and implement it following `AGENTS.md`. Commit as you go with normal commits on this branch.

## 6. Hand off for review

Tell the user:

- the branch name
- a short summary of the changes
- how to test it

Then wait. Address review comments with new commits on the same branch. Don't merge into `main`, rebase, push, or force-push. Once review is done, the user runs `/finish-ticket` to commit and squash the branch, then merges it.
