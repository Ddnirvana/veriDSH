---
description: "Web 与桌面客户端的 veriDSH 侧栏图标和欢迎动画。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-brand-veridsh

[English](README.md) | 中文

## 概述

Web 与桌面客户端在侧栏显示 veriDSH 图标，可在此复制构建版本。首个空白对话会播放一段短动画，同一客户端随后打开的对话显示静态图标。嵌入式聊天或开启了减少动态效果的客户端会跳过动画。

## 目录

- [使用本包](#use-this-package)
- [了解实现](#understand-the-implementation)
- [模型体验](#model-experience)
- [开发备注](#dev-note)

<a id="use-this-package"></a>
## 使用本包

两个客户端都通过 [Web 组合](../../bundle/web-app/cordis.patch.yml) 选择本插件。每个组合只选择一个品牌。上游的 `ui-brand-official` 包仍可独立使用。

<a id="understand-the-implementation"></a>
## 了解实现

[客户端入口](src/client/index.ts) 注册 `sidebar.brand.mark` 和 `sidebar.brand.name`。`conversation.hero.frame` 层标识独立的空白对话。`conversation.hero.brand.mark` 插槽在每次客户端运行期间只播放一次动画，素材加载失败时回退到静态图标。

透明 WebP 排成两行四列，每格 440 × 450 像素。上排依次是远翼、近翼、鲸鱼和胸甲，下排依次是持剑手臂、另一只手臂、头盔和完整姿态。CSS 将八格对齐。

<a id="model-experience"></a>
## 模型体验

本插件不添加提示词、工具或会话事件。

<a id="dev-note"></a>
## 开发备注

同步后运行 `pnpm exec vitest run packages/client/ui-brand-veridsh` 和 `pnpm build`。检查前两个空白对话、侧栏折叠、复制版本和减少动态效果。
