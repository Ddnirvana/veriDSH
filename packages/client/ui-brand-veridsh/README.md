---
description: "veriDSH sidebar artwork and welcome animation for Web and Desktop."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-veridsh

English | [中文](README.zh.md)

## Summary

Web and Desktop show the veriDSH mark in the sidebar. Copy the build version there. The first blank conversation plays a short animation. Later conversations in the same client use the static mark. Embedded chats and users who prefer reduced motion skip the animation.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Model Experience](#model-experience)
- [Dev Note](#dev-note)

<a id="use-this-package"></a>
## Use this package

The [Web bundle](../../bundle/web-app/cordis.patch.yml) selects this plugin for both clients. Select one brand per bundle. The upstream `ui-brand-official` package remains available separately.

<a id="understand-the-implementation"></a>
## Understand the implementation

The [client entry](src/client/index.ts) registers `sidebar.brand.mark` and `sidebar.brand.name`. The `conversation.hero.frame` layer identifies standalone blank conversations. The `conversation.hero.brand.mark` slot claims the animation once per client runtime and falls back to the static mark if artwork fails to load.

The transparent WebP uses two rows of four 440 × 450 cells. The upper row holds the far wing, wing, whale and chest. The lower row holds the sword arm, free arm, helmet and complete pose. CSS aligns all eight cells.

<a id="model-experience"></a>
## Model Experience

The plugin contributes no prompts, tools or session events.

<a id="dev-note"></a>
## Dev Note

After a sync, run `pnpm exec vitest run packages/client/ui-brand-veridsh` and `pnpm build`. Check the first and second blank conversations, the collapsed sidebar, version copying and reduced motion.
