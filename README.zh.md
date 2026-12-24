# ![veriDSH](docs/assets/brand/veriDSH-light.png)

<div align="center">

[English](README.md) | 中文

</div>

<p align="center"><strong>全球首个搭载形式化验证微内核的智能体框架。</strong></p>

<p align="center">
  <a href="https://github.com/vharness/veriDSH/releases"><img alt="veriDSH Releases" src="https://img.shields.io/badge/download-releases-1462E8"></a>
  <a href="https://arxiv.org/abs/2612.20556"><img alt="arXiv 2612.20556" src="https://img.shields.io/badge/arXiv-2612.20556-B31B1B"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-244575"></a>
  <a href="https://github.com/vharness/veriDSH/actions/workflows/veridsh-ci.yml"><img alt="veriDSH CI" src="https://github.com/vharness/veriDSH/actions/workflows/veridsh-ci.yml/badge.svg?branch=veriDSH"></a>
</p>

## 最新动态

**2026 年 12 月 24 日** · veriDSH 桌面版现已支持 macOS（Apple 芯片）！欢迎前往 GitHub Releases 下载体验。祝大家平安夜快乐！

## 为什么选择 veriDSH？

一批工具调用执行到一半，你按下了 **Ctrl-C**。一个文件已经修改，另一个工具还在等待授权。你给智能体下达了新指令。这时，之前的授权请求才收到批准，会发生什么？

**veriDSH 会拒绝这次迟到的授权。** 它保留已完成的结果，并为未完成的调用记录取消标记。下一轮提示会包含这两项信息，模型就能知道还有哪些工作没做完。

**veriDSH 在接口层面与 DeepSeek Harness 100% 兼容。** 你可以继续使用原有的终端、Web 界面、模型服务商和插件。

**vHarness** 以 [WebAssembly](vendor/vharness-dist/sdk/dsh/wasm-manifest.json) 形式在同一进程中运行，执行以下三条规则。

- **保持对话完整。** 每次工具调用都对应一条结果或取消标记。新指令会等到当前批次结束后再生效。恢复会话时，系统会隔离未完成的工作。
- **只执行你批准的操作。** 每次授权只能使用一次，且仅适用于当前轮次和已批准的参数。受管文件工具会检查工作区路径，并在写入修改前比对原文件。
- **隔离重载前后的插件。** 内核拒绝循环依赖，跟踪资源清理进度。如果清理超时，相关资源会继续隔离。

https://github.com/user-attachments/assets/299745be-d4c2-466c-af73-147a5c24e005

<a id="run"></a>

## 快速开始

请使用 Node.js 24.22.3。你可以同时安装上游的 `dsh` 和 `vdsh`。

### macOS

[RC.4 安装脚本](scripts/sedsh/install-macos.sh) 会按 Node.js 的架构选择安装包，核对 SHA-256，并在启动 Web 界面前测试会话文件锁。请在可写且没有 `veriDSH-rc4` 子目录的文件夹中运行以下命令。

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

如果 macOS 拦截了浏览器下载包中的 `system.node`，请先退出旧服务，再使用新目录。RC.4 的 `--vh-verify` 只校验内核，请确认终端还显示 `veriDSH native session lock OK`。下次启动时运行 `./veriDSH-rc4/veriDSH/bin/vdsh web`。如果设备要求软件必须经过公证，请在许可范围内[从源码构建](#run-from-source)或联系管理员。请保持 macOS 门禁功能开启。

### Linux

从 [Releases](https://github.com/vharness/veriDSH/releases) 下载 Linux x64 压缩包，解压后进入 `veriDSH` 目录运行以下命令。

```sh
./bin/vdsh --vh-verify
./bin/vdsh web
```

### 运行第一个任务

1. 如果浏览器没有自动打开，请访问终端输出的登录链接。请勿分享该链接。
2. 在**设置 → 模型**中填写 [DeepSeek API 密钥](https://platform.deepseek.com/)，或[配置其他模型服务商](docs/user/guide/providers.zh.md)。
3. 点击**选择工作区**，选中你信任的项目。在授予工具权限前，请阅读[安全说明](SAFETY.zh.md)。
4. 新建会话，试着问「这个应用从哪个文件启动？请解释启动流程，不要修改任何文件。」

如果只想在终端执行一次任务，请设置环境变量 `DEEPSEEK_API_KEY`，然后在项目目录中运行 `/path/to/veriDSH/bin/vdsh headless "Summarize this project"`。

https://github.com/user-attachments/assets/4a44144b-e435-41c3-863b-ddfc1bf729f2

<a id="run-from-source"></a>

## 从源码构建

请安装 Node.js、pnpm 和[原生构建工具](docs/development.zh.md)。

```sh
git clone --branch veriDSH https://github.com/vharness/veriDSH.git
cd veriDSH
pnpm install --frozen-lockfile
pnpm build
pnpm vdsh --vh-status
pnpm vdsh web
```

如果构建瞬间结束或缺少 `verified-profile-tree.ts`，请运行 `pnpm exec node -v`，对照[开发指南](docs/development.zh.md)检查 Node.js 版本。内存有限时可使用 `pnpm run build --serial`。

## 验证范围

Verus 验证 Rust 微内核的控制逻辑。证明依赖宿主、原生插件和操作系统正确执行内核的决策。

`vdsh --vh-verify` 会核对内嵌内核的 SHA-256 摘要。

[架构](https://github.com/vharness/veriDSH/blob/veriDSH/docs/sedsh/ARCHITECTURE.md) · [安全策略差异](https://github.com/vharness/veriDSH/blob/veriDSH/docs/SECURITY_DIFFERENCES.md) · [维护指南](https://github.com/vharness/veriDSH/blob/veriDSH/docs/UPSTREAM_SYNC.md)

## 引用

如果你在研究中使用了 veriDSH，请引用 [vHarness 论文](https://arxiv.org/abs/2612.20556)。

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

## 许可证与致谢

[MIT](LICENSE) · [第三方声明](THIRD_PARTY_NOTICES.md)

veriDSH 基于 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 构建。我们衷心感谢 DeepSeek AI 的 DSH 团队和社区贡献者。原框架及其各项功能均由他们设计和实现。

我们的工作是将经过形式化验证的微内核 vHarness 集成到 DSH 中，目标是在保留 DSH 原有功能和用户体验的同时，提升安全性和可靠性。

我们承诺持续跟进 DSH 的上游版本。每个 veriDSH 发行版都会明确标注所基于的 DSH 版本，并完整保留上游的原始发布信息，包括发布说明、贡献者署名、版权声明和许可条款。

原项目的使用说明见[上游文档](https://deepseek-harness.github.io/deepseek-harness/)。
