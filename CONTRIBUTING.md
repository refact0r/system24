# contributing

this theme depends on [midnight](https://github.com/refact0r/midnight-discord) for its core styles. if you're looking to contribute, please consider which theme you actually want to work on. feel free to open an issue and ask if you're unsure.

this theme uses a dev script to check for changes in the /src .css files and combine them into a build file in /build. note that both the /src files and the /build file are tracked in git, so any changes you contribute should exist in both places!!

to run locally:

1. clone the repository.
2. run `npm i`.
3. create a `.env` file in the project root with the paths of any local theme files you want to update (comma separated)

```
DEV_OUTPUT_PATH=C:\Users\USERNAME\AppData\Roaming\Vencord\themes\system24-dev.theme.css
```

4. run `npm run dev`.
5. make changes to any file in `/src` or the main theme file. the local theme files you listed will automatically be updated, along with the build file in `/build`.
6. make a pull request with your changes!

## verify the committed build

The GitHub Actions check rebuilds the theme and compares it with the committed CSS. To run the same check locally on a committed revision, run these commands in order:

```sh
npm run build
git diff --exit-code -- build/system24.css
npm run verify-theme
```

`verify-theme` checks that the main theme file and every flavor start with the build import and declare the same public variables as `theme/system24.theme.css` (and `src/main.css`), that every CSS file has balanced braces, strings and comments, and that every `@version` header matches `package.json` and every jsDelivr link to this repository uses its major version (`@2`). The workflow also lists classes missing from Discord Canary in its run summary, without failing.

## publish a release

Theme files import the build through jsDelivr's `@2` version range (`theme.config.js`), which serves the newest `v2.x.y` tag. A commit on `main` reaches users only once a tag points at it, and jsDelivr can take up to a day to pick up a new tag. To publish:

1. Make sure `main` passes the build check above.
2. Bump the version in `package.json` and in the `@version` header of `theme/system24.theme.css` and every flavor, run `npm run verify-theme` (it fails on any header you missed), then commit.
3. Tag that commit and push the tag:

```sh
git tag -a v2.1.1 -m "v2.1.1"
git push origin v2.1.1
```

To roll back, publish a new patch version that reverts the bad change; do not move or delete a published tag. A change that breaks the public variables or the import needs a new major version, and the `@2` in `theme.config.js`, the theme files, `src/` and the README moves with it; `verify-theme` lists any link left behind.

## update midnight

System24 imports Midnight's built stylesheet by commit in `src/main.css`. To update it, choose the upstream commit that matches the published Midnight stylesheet, verify the commit-pinned URL serves that CSS, then update the import and regenerate the System24 build. Check the theme against the Discord build you use before publishing the update.

## identify the Discord class snapshot

`npm run check-classes` checks the mirror's Stable snapshot. Use `npm run check-classes -- --canary` to check Canary and add `--refresh` to download a fresh copy. After either run, inspect the source, Discord build identifiers, and download time in the cache:

```sh
node -e "const {source, data, fetchedAt} = require('./.theme-dev/classes.json'); console.log({source, channel: data.channel, fetchedAt: new Date(fetchedAt).toISOString()})"
```

The download time records when the snapshot was fetched. Compare the version under `channel` with the Discord build you are investigating, especially if the checker misses many selectors at once. For a repeatable check against a saved snapshot, run `npm run check-classes -- --source path/to/snapshot.json`.
