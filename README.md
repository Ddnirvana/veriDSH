

https://github.com/user-attachments/assets/109df7ae-0ee7-47a2-a9e9-1f69546177e3




https://github.com/user-attachments/assets/299745be-d4c2-466c-af73-147a5c24e005


# veriDSH

English | [中文](README.zh.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/brand/hero-evolution-dark.png">
    <img src="docs/assets/brand/hero-evolution-light.png" width="100%" alt="DeepSeek Harness and vHarness combine to form veriDSH.">
  </picture>
</p>

<p align="center"><strong>DeepSeek Harness with a formally verified microkernel.</strong></p>

<p align="center">
  <a href="https://github.com/vharness/veriDSH/releases"><img alt="veriDSH Releases" src="https://img.shields.io/badge/download-releases-1462E8"></a>
  <a href="https://arxiv.org/abs/2612.20556"><img alt="arXiv 2612.20556" src="https://img.shields.io/badge/arXiv-2612.20556-B31B1B"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-244575"></a>
  <a href="https://github.com/vharness/veriDSH/actions/workflows/ci-and-release.yml"><img alt="veriDSH CI" src="https://github.com/vharness/veriDSH/actions/workflows/ci-and-release.yml/badge.svg?branch=veriDSH"></a>
</p>

**veriDSH** is an independent fork of DeepSeek Harness, a plugin-based framework for AI agents that read code, edit files and run commands.

## Why veriDSH?

You hit **Ctrl-C** halfway through a batch of tool calls. One file has already changed. Another call is waiting for permission. You give the agent new instructions. What happens when the old permission callback finally returns?

**veriDSH rejects the late approval.** It keeps the completed result and records a cancellation marker for the unfinished call. The next prompt contains both outcomes, so the model can see which work remains.

You keep the DeepSeek Harness terminal, Web UI, providers and plugins. Inside the same process, **vHarness** runs as [WebAssembly](vendor/vharness-dist/sdk/dsh/wasm-manifest.json) and enforces three rules.

- **Keep the conversation intact.** Each tool call stays paired with its result or a cancellation marker. Steering waits for the batch to close. Recovery fences off unfinished work.
- **Run only what you approved.** A single-use permission binds the live turn to the approved arguments. Managed file tools check workspace paths and compare the original file before publishing an edit.
- **Reload without crossing generations.** The kernel rejects dependency cycles and tracks cleanup. A timed-out disposer leaves its resource quarantined.

<a id="run"></a>

## Quick start

Use Node.js 24.22.3. You can keep upstream `dsh` installed alongside `vdsh`.

### macOS

The [RC.4 installer](scripts/sedsh/install-macos.sh) selects the archive for your Node.js architecture, verifies its SHA-256 and tests the native session lock before starting the Web UI. Run this in a writable folder without an existing `veriDSH-rc4` directory.

```sh
(
  set -e
  script=$(mktemp)
  trap 'rm -f "$script"' EXIT
  /usr/bin/curl -q -fsSL --proto '=https' https://raw.githubusercontent.com/vharness/veriDSH/veriDSH/scripts/sedsh/install-macos.sh -o "$script"
  printf '%s  %s\n' '4b67a918efa4b3f5f173975d3b9b7abb4f71fef1f77a5b74d6f8a397c1254c14' "$script" | /usr/bin/shasum -a 256 -c -
  /bin/sh "$script"
) && ./veriDSH-rc4/veriDSH/bin/vdsh web
```

If macOS blocked `system.node` in a browser download, quit the previous server and use the new copy. RC.4's `--vh-verify` checks the kernel alone. Wait for `veriDSH native session lock OK`. To restart, run `./veriDSH-rc4/veriDSH/bin/vdsh web`. If your Mac requires notarized software, use an approved [source build](#run-from-source) or contact your administrator. Keep Gatekeeper enabled.

### Linux

Download the Linux x64 archive from [Releases](https://github.com/vharness/veriDSH/releases). Extract it and run these commands in the `veriDSH` directory.

```sh
./bin/vdsh --vh-verify
./bin/vdsh web
```

### Run your first task

1. If the browser does not open automatically, open the login link printed in your terminal. Keep the link private.
2. In **Settings → Models**, enter your [DeepSeek API key](https://platform.deepseek.com/) or [configure another provider](docs/user/guide/providers.md).
3. Click **Choose workspace** and select a project you trust. Review the [safety guide](SAFETY.md) before granting tool permissions.
4. Start a session and ask “Which file starts this application? Explain how it works without changing any files.”

For a single terminal task, set `DEEPSEEK_API_KEY` in your environment and run `/path/to/veriDSH/bin/vdsh headless "Summarize this project"` from your project directory.

<a id="run-from-source"></a>

## Build from source

Install Node.js, pnpm and the [native build tools](docs/development.md).

```sh
git clone --branch veriDSH https://github.com/vharness/veriDSH.git
cd veriDSH
pnpm install --frozen-lockfile
pnpm build
pnpm vdsh --vh-status
pnpm vdsh web
```

If the build finishes immediately or `verified-profile-tree.ts` is missing, check `pnpm exec node -v` against the [development guide](docs/development.md). For lower memory usage, run `pnpm run build --serial`.

## What is verified?

Verus checks the Rust microkernel’s control logic. The proofs rely on the host, native plugins and operating system to carry out the kernel’s decisions.

`vdsh --vh-verify` compares the embedded kernel with its recorded SHA-256 digest.

[Architecture](https://github.com/vharness/veriDSH/blob/veriDSH/docs/sedsh/ARCHITECTURE.md) · [Security differences](https://github.com/vharness/veriDSH/blob/veriDSH/docs/SECURITY_DIFFERENCES.md) · [Maintainer guide](https://github.com/vharness/veriDSH/blob/veriDSH/docs/UPSTREAM_SYNC.md)

## Citation

If you use veriDSH in your research, please cite the [vHarness paper](https://arxiv.org/abs/2612.20556).

```bibtex
@article{vharness,
      title={vHarness: Formally Verifying AI Agent Harnesses via a Microkernel Architecture},
      author={Hengbin Zhang and Dong Du and Erhu Feng and Ming Fu and Yubin Xia and Haibo Chen},
      year={2026},
      eprint={2612.20556},
      archivePrefix={arXiv},
      primaryClass={cs.OS},
      url={https://arxiv.org/abs/2612.20556},
}
```

## License and acknowledgments

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)

veriDSH builds on [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) by DeepSeek AI and its contributors. See the [upstream documentation](https://deepseek-harness.github.io/deepseek-harness/) for the original project.
