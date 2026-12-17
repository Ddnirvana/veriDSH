<h1 align="center">veriDSH</h1>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/hero-evolution-dark.png">
    <img src="docs/assets/brand/hero-evolution-light.png" width="100%" alt="DSH + vHarness = veriDSH. A blue whale takes on winged armour and a glowing sword.">
  </picture>
</p>

<p align="center"><strong>DeepSeek Harness with a formally verified control kernel.</strong></p>

<p align="center">
  <a href="https://github.com/deepseek-ai/deepseek-harness/tree/3c8592f5417a5cb74e52832ac656260f3a3b58ee"><img alt="Upstream dsh-v0.3.0-rc.2" src="https://img.shields.io/badge/upstream-dsh--v0.3.0--rc.2-1462E8"></a>
  <a href="docs/sedsh/ARCHITECTURE.md"><img alt="Verified kernel · Verus 0-Axiom Wasm" src="https://img.shields.io/badge/Verus-0--Axiom%20Wasm-007D86"></a>
  <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/badge/license-MIT-244575"></a>
  <a href="https://github.com/vharness/veriDSH/actions/workflows/ci-and-release.yml"><img alt="veriDSH build" src="https://github.com/vharness/veriDSH/actions/workflows/ci-and-release.yml/badge.svg?branch=veriDSH"></a>
</p>

## Why veriDSH?

You hit **Ctrl-C** halfway through a batch of tool calls. One file has already changed. Another call is waiting for permission. You give the agent new instructions. What happens when the old permission callback finally returns?

**veriDSH rejects the late approval.** It keeps the completed result and records a cancellation marker for the unfinished call. The next prompt contains both outcomes, so the model can see which work remains.

You keep the DeepSeek Harness terminal, Web UI, providers and plugins. Inside the same process, **vHarness** runs as [WebAssembly](vendor/vharness-dist/sdk/dsh/wasm-manifest.json) and enforces three rules.

- **Keep the conversation intact.** Each tool call stays paired with its result or a cancellation marker. Steering waits for the batch to close. Recovery fences off unfinished work.
- **Run only what you approved.** A single-use permission binds the live turn to the approved arguments. Managed file tools check workspace paths and compare the original file before publishing an edit.
- **Reload without crossing generations.** The kernel rejects dependency cycles and tracks cleanup. A timed-out disposer leaves its resource quarantined.

## Run veriDSH

This fork tracks [DeepSeek Harness RC.2](https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.2). Use the `veriDSH` branch for the verified edition. The `master` branch carries stock upstream code.

**Build from source.** Use Node.js 24.22.3, pnpm 11.28.5 and the [native build prerequisites](docs/development.md). The checkout includes a prebuilt WebAssembly kernel, compiled JavaScript adapters and type declarations. No additional checkout, Rust or Verus installation is required.

```sh
git clone --branch veriDSH https://github.com/vharness/veriDSH.git
cd veriDSH
pnpm install --frozen-lockfile && pnpm build
pnpm vdsh web
```

The build creates `apps/cli/lib/vdsh.js`. Use `pnpm vdsh` in this checkout or `bin/vdsh` in the portable archive. You can keep stock `dsh` installed alongside it.

> **Build finished instantly or missing `verified-profile-tree.ts`?** Check `pnpm exec node -v`. On Node.js 23, the build script can exit successfully without running any stages. Switch to Node.js 24.22.3 and rerun `pnpm install --frozen-lockfile && pnpm build`. Look for the `run-gates` summary before starting the CLI.

For a single terminal task, use `pnpm vdsh headless "summarize this workspace"`. If you have installed a custom `tui` profile, launch it with `pnpm vdsh tui`. RC.2 ships the Web UI and headless mode.

Check the kernel before starting a session.

```sh
pnpm vdsh --vh-status
pnpm vdsh --vh-verify
```

[Architecture](docs/sedsh/ARCHITECTURE.md) · [Security differences](docs/SECURITY_DIFFERENCES.md) · [Maintainer guide](docs/UPSTREAM_SYNC.md) · [Mascot gallery](docs/assets/brand/GALLERY.md)

> **Built on DeepSeek Harness.** Thank you to the DeepSeek-AI team and every [upstream contributor](https://github.com/deepseek-ai/deepseek-harness/graphs/contributors) for the open-source foundation of this independent, security-hardened fork.

---

> The original [DeepSeek Harness README](https://github.com/deepseek-ai/deepseek-harness/blob/3c8592f5417a5cb74e52832ac656260f3a3b58ee/README.md) follows unchanged. Its npm and clone commands install upstream DSH. Use the [veriDSH instructions above](#run-veridsh) for this edition.

# DeepSeek Harness

English | [中文](README.zh.md)

DeepSeek Harness (`dsh`) is an open-source agent harness developed by [DeepSeek AI](https://deepseek.com).

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

Documentation: [https://deepseek-harness.github.io/deepseek-harness/](https://deepseek-harness.github.io/deepseek-harness/)

## Developer preview

DeepSeek Harness is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from `npm`

Install `Node.js`, then run:

```sh
npx @deepseek-ai/dsh web
```

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` prepares the repository artifacts. `pnpm dsh web` uses those built artifacts without rebuilding.

## Community and support

- Submit feedback or bug reports through [GitHub Discussions](https://github.com/deepseek-ai/deepseek-harness/discussions).
- Add the [`dsh-plugin`](https://github.com/topics/dsh-plugin) topic to your plugin repository for discoverability.
- Join <a href="https://discord.gg/4MrtZUhpxg">DeepSeek Harness Discord community</a>.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
