# Maintaining veriDSH

## Branches and compatibility

The [veriDSH fork](https://github.com/vharness/veriDSH) maintains the verified edition on `veriDSH`. Its supported base is [DeepSeek Harness RC.2](https://github.com/deepseek-ai/deepseek-harness/tree/3c8592f5417a5cb74e52832ac656260f3a3b58ee). The stock `master` branch can be ahead of that base. Use the supported commit for regression comparisons.

## Check the distribution

The [runtime inventory](../vendor/vharness-dist/runtime.json) pins the compiled modules, declarations, kernel, manifest and notices. The build checks the inventory digest and its exact file set before preparing local modules. The [kernel manifest](../vendor/vharness-dist/sdk/dsh/wasm-manifest.json) records the toolchain and binary digest. The checks establish consistency with the selected revision. Obtain that revision from a trusted source.

```sh
pnpm install --frozen-lockfile
pnpm vh:verify
pnpm build
node apps/cli/lib/bin.js --vh-verify
node apps/cli/lib/bin.js --vh-status
pnpm vh:smoke
```

Use `pnpm vh:pack-release` after a clean build to create a platform archive and checksum in `dist/`. The package step checks the staged runtime before creating the archive. Publish only the checked files. Never add an SDK checkout, source maps or build directories to an archive.

## Integrate a supported upstream tag

Start in a clean fork checkout. Add the fetch remote once. Substitute the selected tag for `TAG` below.

```sh
git remote add upstream https://github.com/deepseek-ai/deepseek-harness.git
git remote set-url --push upstream file:///dev/null
git fetch origin veriDSH
git switch -c integrate-dsh origin/veriDSH
git fetch --no-tags upstream "refs/tags/$TAG"
git diff --stat HEAD...FETCH_HEAD
git merge --no-ff FETCH_HEAD
```

Check each [integration boundary](sedsh/ARCHITECTURE.md) and regenerate affected catalogs. Run the build and checks above, then `pnpm test`. Compare failed files with the same upstream tag and [documented policy differences](SECURITY_DIFFERENCES.md) before advancing the branch.

## Runtime updates

Accept only a compiled distribution with the approved Wasm digest and adapter inventory. Check the binary and adapter changes together before updating the inventory pin. Keep development repositories separate. A browser can inspect the JavaScript it executes. Minification does not provide confidentiality.
