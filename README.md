# Learn Agent Harness with Pi

> 一套**纯静态、零外部依赖、图表先行**的交互式 HTML 教程：以经典极简开源项目 [Pi (`earendil-works/pi`)](https://github.com/earendil-works/pi) 为蓝本，自底向上吃透现代 **Agent Harness（智能体运行壳）** 的分层架构、工程防线与设计思想。

## 在线浏览 / 本地阅读

- **GitHub Pages 在线版**（仓库开启 Pages 后自动生效）：`https://luck9527c-eng.github.io/learn-agent-harness-with-pi/`
- **本地离线阅读**：克隆或下载本仓库后，直接双击根目录的 [`index.html`](index.html) 即可在浏览器中打开，**无需安装 Node、无需打包构建、无需联网**。

```bash
git clone https://github.com/luck9527c-eng/learn-agent-harness-with-pi.git
# 然后直接双击打开 learn-agent-harness-with-pi/index.html
```

## 教程特点

- **分层主线，拒绝堆砌**：严格顺着 Pi 经典的四层解耦架构（`pi-ai` → `pi-agent-core` → `pi-coding-agent` → `pi-tui`）推进，末尾专设一课鸟瞰现代演进全景。
- **零假设 + 具象实验台**：不假设底层协议基础，先把“网络上到底飘过什么 JSON / 报文”画给你看，配合可点击切换的逐帧实验台（工具参数流式碎片、Prompt Cache 命中对照、跨模型清洗 Diff、可点击 JSONL 会话树、Project Trust 决策瀑布等）。
- **定制内联 SVG + 单步推演**：架构图、时序图、流程图与状态机全部使用离线内联 SVG，支持**点击放大全屏缩放**、**节点点击检视**与**单步自动播放**。
- **主干 + 进阶彩蛋分层**：正文保持顺畅直觉的主阅读线，精巧的底层实现细节（如 Copy Credit 限流、双栈异步队列、V8 防字符串切片泄漏等）收在可按需展开的折叠块中。
- **现代技术手册体验**：支持一键切换亮/暗双主题，四层架构使用固定语义色标贯穿全书。

## 课程目录

| 课次 | 架构层 | 主题 | 核心交互与图表 | 状态 |
| :---: | --- | --- | --- | :---: |
| **00** | 总览 | [课程总览与学习路线图](index.html) | 四层色标路线图 · 源码目录映射 | ✅ 已上线 |
| **01** | 全四层 | [全景鸟瞰：Agent Harness 职责边界与 Pi 四层架构](lessons/01-overview.html) | 四层依赖交互图 · 8 步端到端时序推演 · 三圈安全边界 | ✅ 已上线 |
| **02** | `pi-ai` | [统一流式协议、错误即数据与缓存友好消息模型](lessons/02-pi-ai.html) | 工具参数逐帧实验台 · 7 步流状态机 · Prompt Cache 命中模拟 · 跨模型清洗对比 | ✅ 已上线 |
| **03** | `pi-agent-core` | [双层 Agent Loop、并发工具编排与实时干预](lessons/03-agent-core.html) | 5 场景双循环推演 · 两段消息漏斗 · 并行工具保序交卷时间线 | ✅ 已上线 |
| **04** | `pi-coding-agent` | [极简四工具原语与工程防线](lessons/04-tools.html) | 保头 vs 保尾截断对比 · realpath 文件互斥锁 · Operations 后端切换 | ✅ 已上线 |
| **05** | `pi-coding-agent` | [树状 JSONL 会话、非破坏性压缩与自愈恢复](lessons/05-session-context.html) | 可点击 JSONL 会话树 · Compaction 切点演练 · LCA 分支摘要 · 自愈 5 步流 | ✅ 已上线 |
| **06** | `pi-coding-agent` | [扩展钩子、Skills 渐进披露与诚实安全边界](lessons/06-extensions-skills.html) | 生命周期瀑布检视 · 多扩展组合实验 · Skills 披露推演 · Project Trust 决策树 | ✅ 已上线 |
| **07** | `pi-tui` & Modes | [Headless Session、RPC 协议与差分终端渲染](lessons/07-modes-tui.html) | 5 形态适配图 · RPC 双向弹窗推演 · 行级 Diff 模拟 | ✅ 已上线 |
| **08** | 演进地图 | [从经典单进程 Harness 到现代 Pi 12 包全景](lessons/08-evolution-map.html) | 12 包交互全景图 · 演进对照实验 · 8 项架构决策清单 | ✅ 已上线 |
| **09** | 进阶扩展 | [Sub-agent 架构与多智能体编排实战](lessons/09-subagent.html) | 父子进程隔离架构图 · Single / Parallel / Chain 编排实验 · 5 道工程防线 | ✅ 已上线 |
| **10** | 进阶扩展 | [沙箱与隔离架构实战：Gondolin、Docker 与代理换密钥](lessons/10-sandbox.html) | 4 种隔离拓扑切换图 · 4 钩子沙箱扩展蓝图 · 纵深防御三件套 | ✅ 已上线 |

## 目录结构

```text
.
├── index.html                        # 教程总览与学习导航
├── README.md                         # 仓库说明
├── assets/
│   ├── style.css                     # 亮/暗双主题、四层色标、实验台与图表样式
│   └── app.js                        # 主题切换、目录滚动追踪、SVG 缩放灯箱、单步推演引擎
└── lessons/
    ├── 01-overview.html              # 第 01 课：全景鸟瞰与四层架构
    ├── 02-pi-ai.html                 # 第 02 课：pi-ai 统一流式协议
    ├── 03-agent-core.html            # 第 03 课：agent-core 双层循环
    ├── 04-tools.html                 # 第 04 课：极简工具集与工程防线
    ├── 05-session-context.html       # 第 05 课：树状会话与上下文工程
    ├── 06-extensions-skills.html     # 第 06 课：扩展、Skills 与信任边界
    ├── 07-modes-tui.html             # 第 07 课：多运行形态与 pi-tui 差分渲染
    ├── 08-evolution-map.html         # 第 08 课：仓库演进地图与 12 包全景
    ├── 09-subagent.html              # 第 09 课：Sub-agent 架构与多智能体编排
    └── 10-sandbox.html               # 第 10 课：沙箱与隔离架构实战
```

## 参考项目

本教程全部架构原理、状态机与源码相对路径均核对自开源项目 [earendil-works/pi](https://github.com/earendil-works/pi)（MIT License）。
