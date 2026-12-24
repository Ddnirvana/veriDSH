# 维护 veriDSH

[English](UPSTREAM_SYNC.md) | 中文

## 分支与兼容性

[veriDSH 仓库](https://github.com/vharness/veriDSH)在 `veriDSH` 分支上维护验证版。对当前源码做回归对比时，请使用 [DeepSeek Harness PR #10732](https://github.com/deepseek-ai/deepseek-harness/pull/10732) 的合并提交。它比 [RC.4](https://github.com/deepseek-ai/deepseek-harness/tree/dsh-v0.3.0-rc.4) 多 258 个提交。已发布的 RC.4 二进制文件仍基于发布标签。

## 检查发行包

[运行时清单](../vendor/vharness-dist/runtime.json)固定编译后的模块、类型声明、内核、清单和声明文件。工作区的 prepare 钩子检查清单摘要和文件集合，再为构建前就要导入 Cordis 的工具生成本地入口。如果安装时禁用了脚本，请先运行 `pnpm vh:prepare`。构建时会再次检查完整性。[内核清单](../vendor/vharness-dist/sdk/dsh/wasm-manifest.json)记录工具链和二进制文件摘要。这些检查确认文件与所选版本一致。请从可信来源获取该版本。

```sh
pnpm install --frozen-lockfile
pnpm vh:verify
pnpm build
pnpm vdsh --vh-verify
pnpm vdsh --vh-status
pnpm vh:smoke
```

在干净的工作区构建后，运行 `pnpm vh:pack-release`，即可在 `dist/` 生成平台压缩包和校验和。打包脚本在创建压缩包前检查暂存的运行时。只发布已检查的文件。压缩包不得包含 SDK 源码仓库、源码映射或构建目录。

发布草稿前，用 `veriDSH-<tag>-SHA256SUMS.txt` 校验该标签对应的 CLI 压缩包、桌面版文件、独立 Wasm 内核和内核清单。

## 合并上游版本

先确认分支工作区干净。只需添加一次用于拉取的远程仓库。将 `REF` 设为发布引用（例如 `refs/tags/dsh-v0.3.0-rc.4`），只同步源码时设为 `refs/heads/master`。

```sh
git remote add upstream https://github.com/deepseek-ai/deepseek-harness.git
git remote set-url --push upstream file:///dev/null
git fetch origin veriDSH
git switch -c integrate-dsh origin/veriDSH
git fetch --no-tags upstream "$REF"
git rev-parse FETCH_HEAD
git diff --stat HEAD...FETCH_HEAD
git merge --no-ff FETCH_HEAD
```

检查 [Desktop](../apps/desktop/README.zh.md#package) 的 veriDSH 应用身份、安装包编号和共享配置。确认上游打包、发布和灰度更新任务仍会跳过本仓库。veriDSH 工作流在 PR 上运行插件与会话迁移专项测试。安装包仅在候选发布分支、发布标签和手动勾选时构建。

逐项检查英文文档 `docs/sedsh/ARCHITECTURE.md` 列出的集成点，重新生成受影响的目录。运行上面的构建和检查命令，再运行 `pnpm test`。推进分支前，将失败用例与本次拉取的上游提交和英文文档 `docs/SECURITY_DIFFERENCES.md` 中的已知策略差异逐一比对。

## 更新运行时

只接受 Wasm 摘要和适配器清单均已获批的编译发行包。更新清单固定值之前，一并检查二进制文件与适配器的变更。开发仓库保持独立。浏览器可以查看它执行的 JavaScript，代码压缩无法保密。
