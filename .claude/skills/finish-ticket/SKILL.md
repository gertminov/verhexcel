---
name: finish-ticket
description: Wrap up a reviewed ticket branch in an agent worktree (wt1/wt2) by committing all remaining changes and squashing the branch into one commit.
disable-model-invocation: true
---

# Finish ticket

Run this after the ticket is implemented and the user's review is done. When you finish, the branch holds exactly one commit on top of its merge-base with `main`, ready for the user to merge.

## 1. Preflight

1. Confirm you are in a worktree: `git rev-parse --show-toplevel` must end in `/.claude/worktrees/wt1` or `/.claude/worktrees/wt2`. If it doesn't, stop and tell the user.
2. The current branch must match `ticket/*`. If it doesn't, stop and tell the user.
3. Derive the ticket file from the branch name: `ticket/<feature>-NN-slug` → `.scratch/<feature>/issues/NN-slug.md`. Feature names can contain hyphens, so split at the two-digit ticket number: `ticket/absence-rework-03-delete-button` → `.scratch/absence-rework/issues/03-delete-button.md`. If no file matches, ask the user.
4. If `git merge-base --is-ancestor HEAD main` succeeds, the branch is already merged. Stop and tell the user.

## 2. Verify

Run `pnpm exec eslint .`. If it fails, stop and report the output. Don't commit or squash a broken branch.

## 3. Mark the ticket resolved

Set the `Status:` line in the ticket file to `resolved`. Don't make any other edits to the ticket file.

`.scratch` is a symlink to the main checkout's tickets, so this edit lands in the main checkout as an uncommitted change. It is not part of this branch and doesn't appear in `git status` here. The user commits ticket changes on `main`.

## 4. Commit the remaining changes

1. Run `git status --porcelain` and read the list. Leave out anything that doesn't belong to this ticket, such as stray scratch files, logs, `local.db`, or secrets like `.env*`. If you aren't sure whether a file belongs, ask the user.
2. Stage the files that belong with `git add <paths>` and commit them as a normal commit. This commit is a safety net: the work is in history before you squash.

## 5. Squash

1. Record the current tip so the user can recover it: `git rev-parse HEAD`.
2. Compute the base: `BASE=$(git merge-base HEAD main)`. If the branch merged `main` in during review, the merge-base is the latest merged `main` commit, so the squash only contains this ticket's changes.
3. Read the branch's commit messages with `git log --format='%s%n%b' $BASE..HEAD` and `git diff --stat $BASE..HEAD`. You will write the squash message from them.
4. Squash:

   ```sh
   git reset --soft "$BASE"
   git commit
   ```

5. Check the result. `git rev-list --count main..HEAD` must print `1`. `git diff <old tip> HEAD` must be empty.

Nothing is pushed or force-pushed. Never touch `main`.

## 6. Squash commit message

- Subject: `<area>: <what the ticket delivers>`, imperative, lowercase, no period, matching the repo's existing style (e.g. `absence: delete button clears type`).
- Body: a few lines on what changed and why, written for someone reading `git log` later. Fold in the review fixes as part of the result instead of listing "address review comments". Mention new migrations.

## 7. Report

Tell the user:

- the branch name and the squashed commit's SHA and subject
- the old tip SHA, so they can recover it with `git reset --hard <sha>` if needed
- that the branch is ready to merge

Don't merge into `main`; the user merges.
