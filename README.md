<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Obsidian Prism Logo" />

# Licy · Obsidian Prism（个人深度魔改版）

**基于 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) `v1.1.3` 深度定制的 Google Antigravity 光学 UI 与体验增强套件**

[魔改亮点](#-licy-深度魔改亮点) · [54 态灵球 SVG 图鉴](#-完整-54-态灵球-svg-与触发场景一览) · [快速安装](#-快速安装与使用) · [开源许可](#-开源许可与上游归属) · [Licy-Model-Motion](https://github.com/Licy-0802/Licy-Model-Motion)

<p>
  <img src="https://img.shields.io/badge/Version-1.1.3-0f172a?style=flat-square" alt="Version 1.1.3" />
  <img src="https://img.shields.io/badge/Antigravity-v2.43.1%20Ready-d97745?style=flat-square" alt="Antigravity 2.43.1 Ready" />
  <img src="https://img.shields.io/badge/Platform-macOS%20%7C%20Windows%20%7C%20Linux-1e293b?style=flat-square" alt="Platform" />
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Upstream-RMvdesi%2Fobsidian--prism-8b5cf6?style=flat-square" alt="Upstream Attribution" /></a>
</p>

</div>

> **Fork 与免责声明**
>
> 本仓库为 [**`RMvdesi/obsidian-prism`**](https://github.com/RMvdesi/obsidian-prism) 的个人定制 Fork，以 `main` 作为个人定制主线，按需从上游合并新版本。项目遵循 **GPL-3.0** 协议，不修改宿主 `app.asar` 与本地数据库，与 Google LLC 无任何隶属或背书关系。

---

## ✨ Licy 深度魔改亮点

在完整合并官方 **`v1.1.3`**（支持 Antigravity `2.43.1` 与原生多语言共存）的基础上，本定制版新增并打磨了以下核心体验：

### 1. 模型选择器重构 × 九大品牌专属思考档位动效（Licy Model Motion）

<p align="center">
  <img src="assets/screenshots/licy-model-motion.png" width="100%" alt="Licy Model Motion 九大品牌专属思考档位动效总览" />
</p>

- **9 套品牌专属画布动效 + 3 款未知模型兜底**：覆盖 Gemini 彩虹星云、GPT 深银雾星标、Claude 晨曦星尘、DeepSeek 蓝鲸星海、Qwen 星云棱镜、GLM 黑曜光场、MiniMax 红曜琉璃、Grok 黑洞余辉；未知模型切换时随机落入暖金星砂 / 青瓷浮光 / 珠光晶雾（切档不变款）。
- **整行流光与品牌色联动**：选中模型行挂载同帧时钟的无粒子流动柔光，仅选中行点亮彩色品牌原始 SVG（Gemini 四色 / MiniMax 双色），档位文字跟随品牌色；隐藏冗余 `2/4` 计数与原生滚动条同时保留丝滑滚动。
- **独立开源复用**：动效引擎已单独以 MIT 开源发布至 [**`Licy-0802/Licy-Model-Motion`**](https://github.com/Licy-0802/Licy-Model-Motion)（在线演示：[GitHub Pages](https://licy-0802.github.io/Licy-Model-Motion/)）。

---

### 2. Borealis 54 态程序化动态灵球（输入框智能交互伴侣）

**动态灵球在项目里是干什么的？**

它直接嵌入在 **Antigravity 对话输入框右下角**，把「**发送按钮 + 停止按钮 + 实时 Agent 状态指示器 + 桌面情绪小搭档**」融合成一颗零依赖程序化 SVG 奶油球：

- **日常操作入口**：输入框为空时常驻待机并跟随你的鼠标视线；输入文字后切为就绪态，点击发送；AI 运行时变为运行/停止态，点击可立即中断生成，且完整保留原生语音输入与底部工具栏。
- **实时感知 Agent 生命状态**：通过轻量 DOM 传感器监听 Antigravity 真实运行阶段，自动在思考、流式输出、网页搜索、文件阅读、写代码、执行命令、浏览器操控、等待用户审批、完成回复、报错告警等状态间弹簧过渡切换。
- **细腻互动与情绪反馈**：打字、删字、添加附件、切换模型、输入危险命令、戳一戳（点击/连点）、长按蓄力、鼠标滚轮 360° 旋转、空窗发呆/打盹/入睡，都会触发对应的微表情与专属 SVG 装饰动画。

<p align="center">
  <img src="assets/screenshots/licy-orb-gallery.png" width="100%" alt="Borealis 54 态程序化动态灵球图鉴" />
</p>

#### 🎨 完整 54 态灵球 SVG 与触发场景一览

以下全部 54 个图标均由仓库内真实 `vendor/power-suite/orb-engine.js` 渲染导出为独立矢量 SVG：

#### 生命周期（18 态）

| 灵球 SVG | 状态 | OP 真实触发场景 |
| :---: | :--- | :--- |
| <img src="assets/orb-states/idle.svg" width="44" height="44" alt="待机" /> | **待机**<br/>`idle` | 输入框为空且无操作时默认待机（跟随鼠标视线）；输入文字待发时进入就绪态 |
| <img src="assets/orb-states/listening.svg" width="44" height="44" alt="聆听" /> | **聆听**<br/>`listening` | 点击语音按钮开始录音 / 语音输入中 |
| <img src="assets/orb-states/thinking.svg" width="44" height="44" alt="思考" /> | **思考**<br/>`thinking` | 发送消息后模型深度思考（前 12 秒） |
| <img src="assets/orb-states/streaming.svg" width="44" height="44" alt="输出中" /> | **输出中**<br/>`streaming` | AI 正在逐字流式输出正文回复 |
| <img src="assets/orb-states/searching.svg" width="44" height="44" alt="搜索中" /> | **搜索中**<br/>`searching` | 执行搜索、网页抓取或「正在探索」类工具步骤 |
| <img src="assets/orb-states/reading.svg" width="44" height="44" alt="阅读中" /> | **阅读中**<br/>`reading` | 执行读取、查看、分析或列举文件/目录等工具步骤 |
| <img src="assets/orb-states/working.svg" width="44" height="44" alt="工作中" /> | **工作中**<br/>`working` | 执行其他常规工具或 MCP 调用（未命中专用分类时兜底） |
| <img src="assets/orb-states/coding.svg" width="44" height="44" alt="写代码" /> | **写代码**<br/>`coding` | 执行编辑、写入、创建或更新文件/代码类工具步骤 |
| <img src="assets/orb-states/running.svg" width="44" height="44" alt="运行中" /> | **运行中**<br/>`running` | 执行终端命令、Shell、测试、构建或 Git 命令步骤 |
| <img src="assets/orb-states/computing.svg" width="44" height="44" alt="计算中" /> | **计算中**<br/>`computing` | 执行计算/规划工具、深度思考满 12 秒，或点「提示词优化」生成中 |
| <img src="assets/orb-states/controlling.svg" width="44" height="44" alt="控制中" /> | **控制中**<br/>`controlling` | 执行桌面操控（Cua Driver）、截图，或内置浏览器操作中 |
| <img src="assets/orb-states/waiting.svg" width="44" height="44" alt="等待" /> | **等待**<br/>`waiting` | 弹出权限/操作确认卡片等待审批、接管，或语音暂停中 |
| <img src="assets/orb-states/blocked.svg" width="44" height="44" alt="受阻" /> | **受阻**<br/>`blocked` | 空输入框直接按回车发送，或会话出现权限拒绝/报错/超限提示 |
| <img src="assets/orb-states/finished.svg" width="44" height="44" alt="完成" /> | **完成**<br/>`finished` | 普通短回答结束（< 15 秒且无工具调用）回到待机 |
| <img src="assets/orb-states/failed.svg" width="44" height="44" alt="失败" /> | **失败**<br/>`failed` | 运行中手动点击停止中止生成，或本轮请求异常中断 |
| <img src="assets/orb-states/sleeping.svg" width="44" height="44" alt="睡眠" /> | **睡眠**<br/>`sleeping` | 空闲无操作满 90 秒自动进入休眠（接在关闭过渡后） |
| <img src="assets/orb-states/waking.svg" width="44" height="44" alt="苏醒" /> | **苏醒**<br/>`waking` | 休眠（90 秒后）状态下移动鼠标、打字或点击小球唤醒 |
| <img src="assets/orb-states/ready.svg" width="44" height="44" alt="就绪待发" /> | **就绪待发**<br/>`ready` | 输入框已有待发送文字时进入就绪态，悬浮/点击即可直接发送 |

#### 表情反应（17 态）

| 灵球 SVG | 状态 | OP 真实触发场景 |
| :---: | :--- | :--- |
| <img src="assets/orb-states/happy.svg" width="44" height="44" alt="开心" /> | **开心**<br/>`happy` | 给回复点赞（好评）；或在待机单点小球 / 空闲 18 秒随机池中抽中 |
| <img src="assets/orb-states/excited.svg" width="44" height="44" alt="兴奋" /> | **兴奋**<br/>`excited` | 切到 XHigh/Max/Ultra 推理深度；或复杂/工具任务完成（3 态轮换） |
| <img src="assets/orb-states/laughing.svg" width="44" height="44" alt="大笑" /> | **大笑**<br/>`laughing` | 输入「哈哈哈 / lol / 😂」；或在待机单点 / 空闲 18 秒随机池抽中 |
| <img src="assets/orb-states/proud.svg" width="44" height="44" alt="得意" /> | **得意**<br/>`proud` | 点复制按钮、切到 High 深度，或复杂/工具任务完成（3 态轮换） |
| <img src="assets/orb-states/curious.svg" width="44" height="44" alt="好奇" /> | **好奇**<br/>`curious` | 打开模型选择面板、输入 / 弹出指令列表，或展开顶栏普通胶囊 |
| <img src="assets/orb-states/playful.svg" width="44" height="44" alt="调皮" /> | **调皮**<br/>`playful` | 输入「嘻嘻 / 嘿嘿 / 喵」；或在待机单点 / 空闲 18 秒随机池抽中 |
| <img src="assets/orb-states/shy.svg" width="44" height="44" alt="害羞" /> | **害羞**<br/>`shy` | 鼠标悬停待机小球 0.7 秒；或输入「厉害/谢谢/可爱」等夸奖词 |
| <img src="assets/orb-states/surprised.svg" width="44" height="44" alt="惊讶" /> | **惊讶**<br/>`surprised` | 粘贴大段文字（≥60/120 字）；或待机单点 / 空闲 18 秒随机池抽中 |
| <img src="assets/orb-states/suspicious.svg" width="44" height="44" alt="怀疑" /> | **怀疑**<br/>`suspicious` | 输入「?? / 真的吗 / @」，或打开输入框权限菜单 |
| <img src="assets/orb-states/angry.svg" width="44" height="44" alt="生气" /> | **生气**<br/>`angry` | 1.8 秒内连续猛戳待机小球 5 次，或给回复点踩（差评） |
| <img src="assets/orb-states/confused.svg" width="44" height="44" alt="困惑" /> | **困惑**<br/>`confused` | 输入框末尾敲问号「? / ？」，或按 ⌘Z / Ctrl+Z 撤销 |
| <img src="assets/orb-states/sad.svg" width="44" height="44" alt="难过" /> | **难过**<br/>`sad` | 在输入框删字退格，或点 × 移除已添加的附件 |
| <img src="assets/orb-states/drowsy.svg" width="44" height="44" alt="困倦" /> | **困倦**<br/>`drowsy` | 空闲无操作满 60 秒，或把模型推理深度切到 Low |
| <img src="assets/orb-states/bored.svg" width="44" height="44" alt="无聊" /> | **无聊**<br/>`bored` | 空闲无操作满 35 秒进入发呆无聊（60 秒后转困倦） |
| <img src="assets/orb-states/scared.svg" width="44" height="44" alt="害怕" /> | **害怕**<br/>`scared` | 输入「rm -rf / drop table」等高危词，或长草稿（≥40 字）按 ⌘A 全选 |
| <img src="assets/orb-states/celebrate.svg" width="44" height="44" alt="庆祝" /> | **庆祝**<br/>`celebrate` | 提示词优化点「替换/应用」；或复杂/工具任务完成（3 态轮换） |
| <img src="assets/orb-states/approving.svg" width="44" height="44" alt="认可" /> | **认可**<br/>`approving` | 点击允许/确认权限按钮，或切换模型 / 切回常规推理深度 |

#### 变形装饰（13 态）

| 灵球 SVG | 状态 | OP 真实触发场景 |
| :---: | :--- | :--- |
| <img src="assets/orb-states/orbit.svg" width="44" height="44" alt="环绕" /> | **环绕**<br/>`orbit` | 打开底部 Git 分支/Worktree 弹窗，或正在派生/运行子代理 |
| <img src="assets/orb-states/radar.svg" width="44" height="44" alt="雷达扫描" /> | **雷达扫描**<br/>`radar` | 打开历史搜索弹窗，或把光标聚焦到页面任意搜索框 |
| <img src="assets/orb-states/progress.svg" width="44" height="44" alt="进度" /> | **进度**<br/>`progress` | 展开顶栏上下文胶囊（显示真实 %），或输入框每写满 100 字里程碑 |
| <img src="assets/orb-states/spawning.svg" width="44" height="44" alt="生成" /> | **生成**<br/>`spawning` | 打开新会话、切换对话页面，或插件首次加载小球时出场 |
| <img src="assets/orb-states/loading.svg" width="44" height="44" alt="加载" /> | **加载**<br/>`loading` | 从别的窗口切回 Antigravity，或页面/会话内容正在加载 |
| <img src="assets/orb-states/dictating.svg" width="44" height="44" alt="听写" /> | **听写**<br/>`dictating` | 语音说完后正在实时转写文字（波形律动） |
| <img src="assets/orb-states/sending.svg" width="44" height="44" alt="发送" /> | **发送**<br/>`sending` | 按下发送消息起飞瞬间（0.48 秒），或运行中插队补充指令 |
| <img src="assets/orb-states/receiving.svg" width="44" height="44" alt="接收" /> | **接收**<br/>`receiving` | 往输入框成功添加图片、文件附件或引用胶囊时 |
| <img src="assets/orb-states/uploading.svg" width="44" height="44" alt="上传" /> | **上传**<br/>`uploading` | 拖拽本地文件到窗口上方，或正在选择/上传附件文件 |
| <img src="assets/orb-states/writing.svg" width="44" height="44" alt="书写" /> | **书写**<br/>`writing` | 在输入框正常打字或中文拼音输入组合过程中 |
| <img src="assets/orb-states/alerting.svg" width="44" height="44" alt="警告" /> | **警告**<br/>`alerting` | 展开顶栏 Pulse 面板且存在配额/上下文红色告警（warn=2） |
| <img src="assets/orb-states/bouncing.svg" width="44" height="44" alt="弹跳" /> | **弹跳**<br/>`bouncing` | 高速连打（1.2 秒 ≥10 次）、点「回到底部」，或空闲/单点随机池 |
| <img src="assets/orb-states/powering-down.svg" width="44" height="44" alt="关闭" /> | **关闭**<br/>`powering-down` | 无弹窗时快速双击 Esc 键，或空闲满 87.8 秒即将休眠前 |

#### 产品交互（3 态）

| 灵球 SVG | 状态 | OP 真实触发场景 |
| :---: | :--- | :--- |
| <img src="assets/orb-states/humming.svg" width="44" height="44" alt="哼唱" /> | **哼唱**<br/>`humming` | 空闲满 18 秒自发随机播放，或待机状态下单击小球随机抽中 |
| <img src="assets/orb-states/notifying.svg" width="44" height="44" alt="通知" /> | **通知**<br/>`notifying` | AI 在后台完成回复后，切回 Antigravity 窗口时弹出提醒 |
| <img src="assets/orb-states/dragging.svg" width="44" height="44" alt="拖拽" /> | **拖拽**<br/>`dragging` | 长按待机小球 0.36 秒（或按住拖动），或拖拽文字/非文件元素 |

#### 品牌 · OP 原创（3 态）

| 灵球 SVG | 状态 | OP 真实触发场景 |
| :---: | :--- | :--- |
| <img src="assets/orb-states/logo.svg" width="44" height="44" alt="OP 棱镜标志" /> | **OP 棱镜标志**<br/>`logo` | 双击待机小球，或打开设置页面 / OP 设置面板 |
| <img src="assets/orb-states/showcase.svg" width="44" height="44" alt="Borealis 巡礼" /> | **Borealis 巡礼**<br/>`showcase` | 右键点击待机小球，或在输入框键入 /orb 触发 12 秒巡礼 |
| <img src="assets/orb-states/turntable.svg" width="44" height="44" alt="360° 旋转展示" /> | **360° 旋转展示**<br/>`turntable` | 鼠标移到小球上滚动滚轮触发 360° 旋转（待机/有字均可） |

---

### 3. Borealis 极简陶瓷首页 & 细节精修

<p align="center">
  <img src="assets/screenshots/licy-borealis-home.png" width="100%" alt="Borealis 极简陶瓷首页与琥珀金灵球效果" />
</p>

- **极简主页布局**：移除首页冗余灵感提示词行与底部调色盘，默认锁定琥珀金（`amber_gold`）灵球与陶土暖阳（`terracotta`）画室，底部配额胶囊自动居中，优化底部留白。
- **跨重启配置持久化**：将 Borealis 的**阅读缩放（`borealisReadingScale`）**、**陶瓷轻音（`borealisCeramicAudio`）**与**紧凑排布（`sidebarCompact`）**四端同步落盘至 `config.json`，彻底解决 Antigravity 每次重启随机端口导致 `localStorage` 重置的问题。
- **Antigravity 2.43.1 全方位细节打磨**：
  - 修复 Borealis 代码块行内文本无法鼠标拖选复制的问题；
  - 独立可折叠 `Recent / 最近` 分组、会话标题防遮挡与完成徽章品牌化；
  - 修复侧栏「更多」展开项（如「插件」）双层缩进错位，以及设置侧栏 2.43.1 新增「用量」项与图标文字不齐的问题；
  - 隐藏顶栏冗余主题切换按钮（保留 Dock / 快捷设置内切换），支持 `/` 斜杠菜单分类筛选与中文一句话提示。

---

## 🚀 快速安装与使用

```bash
git clone https://github.com/Licy-0802/obsidian-prism.git
cd obsidian-prism
node tools/install-plugin.cjs --install
```

- **macOS**：安装完成后使用生成的 `~/Applications/Antigravity Prism.app` 启动（无损注入，不改动 `/Applications/Antigravity.app`）。
- **常用命令**：`node tools/install-plugin.cjs --status`（查看守护进程状态） · `npm run compat:probe`（实机兼容性自检）。
- **原版功能完整说明**：可查阅仓库内保留的 [原版简体中文文档](./docs/README.zh-CN.md) 与 [Changelog](./CHANGELOG.md)。

---

## 📜 开源许可与上游归属

- **上游项目**：[**`RMvdesi/obsidian-prism`**](https://github.com/RMvdesi/obsidian-prism)（`GPL-3.0-only`）
- **许可与声明**：完整保留 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)；各品牌标志归其各自权利人所有，仅用于界面识别与本地展示。
