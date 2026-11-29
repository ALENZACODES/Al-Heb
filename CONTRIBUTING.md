# Contributing

Al-Heb is the repository for Aleph, a Hebrew course. It is not an open-source project and is not seeking outside contributions. All rights are reserved; see [LICENSE](LICENSE).

If you have been given access, open a GitHub issue to report a defect. Never put secrets, tokens or anyone's private data in the repository or in an issue. Do not mark Hebrew, audio or images as reviewed or approved unless a person has reviewed them and that review is recorded in the repo.

Run these before you push:

```sh
npm test
node tools/docs/linkcheck.mjs
node tools/meta/scan.mjs --text
```

`npm test` is the fast unit tier. The CI workflow on `main` also runs the browser tier and the `build-dist` job. See [README.md](README.md) and [docs/INDEX.md](docs/INDEX.md).

## Commit authorship

Every commit is authored by the maintainer under one identity:

```sh
git config user.name "John Khan"
git config user.email "johnnykhan1@gmail.com"
```

Commits merged through the GitHub web UI or API carry the account's no-reply address instead; `.mailmap` folds those back into the same identity in `git log` and `git shortlog`. Do not add co-author trailers, and keep the names of outside tools out of commit messages, branch names and files (`node tools/meta/scan.mjs --text` checks the files). Branches are named `john/<topic>-<date>`. To tidy stray branch names left by earlier workflows, run `sh tools/git/branch-cleanup.sh` for a dry run and add `--apply` to carry it out: a branch that `main` already contains is deleted, and any other is renamed to `john/…` so that its work and its open pull request survive.
