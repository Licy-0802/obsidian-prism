<div align="center">

<img src="assets/logo.svg" width="96" height="96" alt="Obsidian Prism Logo" />

# Licy · Obsidian Prism（个人深度魔改版）

**基于 [RMvdesi/obsidian-prism](https://github.com/RMvdesi/obsidian-prism) `v1.1.3` 深度定制的 Google Antigravity 光学 UI 与研发效率增强套件**

[魔改全景总览](#-魔改全景总览) · [模型动效与分组](#-一模型选择器动效与来源分组) · [54 态动态灵球](#-二borealis-54-态程序化动态灵球) · [收藏与全文搜索](#-三消息收藏与历史会话全文搜索) · [开发效率与同步](#-四开发效率增强与云端同步) · [快速安装](#-快速安装与使用)

<p>
  <img src="https://img.shields.io/badge/Version-1.1.3-0f172a?style=flat-square" alt="Version 1.1.3" />
  <img src="https://img.shields.io/badge/Antigravity-v2.43.1%20Ready-d97745?style=flat-square" alt="Antigravity 2.43.1 Ready" />
  <a href="https://github.com/Licy-0802/Licy-Model-Motion"><img src="https://img.shields.io/badge/Open%20Source-Licy--Model--Motion-6366f1?style=flat-square" alt="Licy-Model-Motion" /></a>
  <a href="https://github.com/Licy-0802/Licy-Agent-Orb"><img src="https://img.shields.io/badge/Open%20Source-Licy--Agent--Orb-ea580c?style=flat-square" alt="Licy-Agent-Orb" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-GPL--3.0-2563eb?style=flat-square" alt="License: GPL-3.0" /></a>
  <a href="./NOTICE"><img src="https://img.shields.io/badge/Upstream-RMvdesi%2Fobsidian--prism-8b5cf6?style=flat-square" alt="Upstream Attribution" /></a>
</p>

</div>

> **Fork 与开源声明**
>
> 本仓库为 [**`RMvdesi/obsidian-prism`**](https://github.com/RMvdesi/obsidian-prism) 的个人深度定制 Fork，以 `main` 作为个人主线，按需从上游合并新版本。项目遵循 **GPL-3.0** 协议，不修改宿主 `app.asar` 与本地数据库，与 Google LLC 无任何隶属或背书关系。
>
> 两套核心视觉动效引擎已单独开源，可脱离 OP 独立复用：
> - **九大品牌思考档位动效引擎**：[**`Licy-0802/Licy-Model-Motion`**](https://github.com/Licy-0802/Licy-Model-Motion)（MIT · [在线演示](https://licy-0802.github.io/Licy-Model-Motion/)）
> - **54 态程序化 SVG 动态灵球引擎**：[**`Licy-0802/Licy-Agent-Orb`**](https://github.com/Licy-0802/Licy-Agent-Orb)

---

## 📋 魔改全景总览

以合并的上游 `v1.1.3` 为基准，本定制版围绕视觉交互、模型管理、会话组织、研发效率与跨重启稳定性做了全方位增强：

- **一、视觉与交互动效**：九类模型专属思考档位特效 + 三款未知模型随机兜底；选中模型卡片流光、原色 Logo、品牌档位色与丝滑切换；Borealis 54 态程序化动态灵球；陶瓷化输入框、阅读字体、轻音反馈、紧凑布局与设置界面精修。
- **二、模型与额度管理**：Gemini、GPT、WorkBuddy、MiniMax、DeepSeek 按来源分组；第三方模型名称规范化、品牌识别与完成消息档位徽章；5 小时 / 周额度与缓存指标展示优化。
- **三、会话与项目管理**：项目与 `Recent` 独立分区，支持会话归类与拖拽；优化侧栏选中态和折叠逻辑；单条消息收藏、划词收藏、分类检索与导出；历史会话全文搜索（默认关闭，可按需启用）。
- **四、开发效率增强**：Git 分支胶囊、多仓库识别与 Worktree 管理；长文本自动转附件与 Markdown 导出；MCP 工具自动折叠与计划步骤展示优化；`/` 斜杠菜单按来源筛选、中文一句话技能说明与 `Tab` 快捷切组；Google Drive 配置与收藏同步。
- **五、细节与兼容性**：阅读缩放、陶瓷提示音、紧凑排布跨重启持久化；修复代码拖选复制、附件预览、侧栏闪烁、按钮错位与滚动条遮挡；完整适配 Antigravity `2.43.1` 及原生多语言共存。

---

## 🎨 一、模型选择器动效与来源分组

- **按来源清晰分组**：顶部提供 **Gemini、GPT、WorkBuddy、MiniMax、DeepSeek** 来源标签，支持一键切组与真实双池配额展示。
- **选中卡片流光 × 原色 Logo × 品牌档位色**：选中行挂载同帧无粒子流动柔光与原色彩色品牌 SVG（Gemini 四色 / MiniMax 双色），档位文字随品牌色联动，隐藏冗余 `2/4` 计数与原生滚动条。
- **九类品牌专属思考档位特效**：底部滑块集成 [**`Licy-Model-Motion`**](https://github.com/Licy-0802/Licy-Model-Motion) 九套品牌专属画布特效（Gemini 彩虹星云、GPT 深银雾星标、Claude 晨曦星尘、DeepSeek 蓝鲸星海、Qwen 星云棱镜、GLM 黑曜光场、MiniMax 红曜琉璃、Grok 黑洞余辉）及三款未知模型随机兜底（切档不变款）。

<p align="center">
  <img src="assets/screenshots/licy-model-picker-groups.png" width="380" alt="模型选择器真机实拍：五大来源分组、选中卡片流光、原色 Logo 与底部思考档位动效" />
</p>

<p align="center">
  <img src="assets/screenshots/licy-model-motion.png" width="100%" alt="Licy Model Motion 九大品牌专属思考档位动效总览" />
</p>

---

## 🫧 二、Borealis 54 态程序化动态灵球

**动态灵球在项目里是干什么的？**

它直接嵌入在 **Antigravity 对话输入框右下角**，把「**发送按钮 + 停止按钮 + 实时 Agent 状态指示器 + 桌面情绪小搭档**」融合成一颗零依赖程序化 SVG 奶油球（独立开源：[**`Licy-0802/Licy-Agent-Orb`**](https://github.com/Licy-0802/Licy-Agent-Orb)）：

- **日常操作入口**：输入框为空时常驻待机并跟随你的鼠标视线；输入文字后切为就绪态，点击发送；AI 运行时变为运行/停止态，点击可立即中断生成，且完整保留原生语音输入与底部工具栏。
- **实时感知 Agent 生命状态**：通过轻量 DOM 传感器监听 Antigravity 真实运行阶段，自动在思考、流式输出、搜索、阅读、写代码、执行命令、浏览器操控、等待审批、完成回复、报错告警等状态间弹簧过渡。
- **细腻互动与情绪反馈**：打字、删字、添加附件、切换模型、输入危险命令、戳一戳、长按蓄力、滚轮 360° 旋转、空窗发呆/打盹/入睡，均触发对应微表情与专属 SVG 装饰动画。

<p align="center">
  <img src="assets/screenshots/licy-orb-gallery.png" width="100%" alt="Borealis 54 态程序化动态灵球图鉴" />
</p>

<details open>
<summary><strong>点击展开 / 收起：完整 54 态灵球 SVG 与 OP 真实触发场景一览</strong></summary>

<br/>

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

</details>

---

## ⭐ 三、消息收藏与历史会话全文搜索

- **单条 / 划词消息收藏**：支持一键收藏单条对话或选中文字片段，自带侧栏分类标签、关键词检索、跨会话直达原消息以及 Markdown / JSON 导出。
- **历史会话全文搜索**：支持在本地对历史对话正文进行关键词全文检索与高亮定位（默认关闭，关闭态 `0 B` 占用，可在 Prism Dock 按需启用）。

<p align="center">
  <img src="assets/screenshots/licy-bookmarks-search.png" width="100%" alt="单条与划词消息收藏面板及历史会话全文搜索" />
</p>

---

## ⚡ 四、开发效率增强与云端同步

### 1. Git 分支胶囊 / Worktree 管理 · 长文本转附件 · MCP 自动折叠

- **Git 分支胶囊与 Worktree**：输入框旁常驻当前分支胶囊，支持多仓库识别、分支切换与 Worktree 弹窗管理。
- **长文本转附件 & Markdown 导出**：粘贴超长文本/日志自动转为附件保持输入框清爽；对话支持一键导出 Markdown。
- **MCP 自动折叠 & 计划步骤优化**：MCP 工具执行完成后自动收起降噪，优化计划步骤与执行轨迹的阅读层次。

<p align="center">
  <img src="assets/screenshots/licy-dev-suite.png" width="100%" alt="Git 分支胶囊与 Worktree 管理、长文本转附件、Markdown 导出与 MCP 自动折叠" />
</p>

### 2. `/` 斜杠菜单来源筛选与汉化 · Google Drive 配置与收藏同步

- **`/` 斜杠菜单增强**：支持按来源胶囊分组筛选（内置指令 / 个人技能 / 插件扩展）、`Tab` 键快速切组，并配齐中文一句话技能说明。
- **Google Drive 云端同步**：支持将 OP 配置（`config.json`）、消息收藏（`obsidian-prism-bookmarks.json`）、项目分区（`project-partitions.json`）和自定义 CSS 同步到本地 Google Drive 目录。默认会过滤 JSON 中的密钥字段，收藏正文和 CSS 内容仍需自行检查。关闭密钥过滤后，推送前需要再次确认。

<p align="center">
  <img src="assets/screenshots/licy-slash-and-sync.png" width="100%" alt="/ 斜杠菜单按来源筛选与中文说明，以及 Google Drive 配置与收藏同步" />
</p>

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
- **独立开源子项目**：[**`Licy-0802/Licy-Model-Motion`**](https://github.com/Licy-0802/Licy-Model-Motion)（MIT） · [**`Licy-0802/Licy-Agent-Orb`**](https://github.com/Licy-0802/Licy-Agent-Orb)
- **许可与声明**：完整保留 [`LICENSE`](./LICENSE)、[`NOTICE`](./NOTICE) 与 [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md)；各品牌标志归其各自权利人所有，仅用于界面识别与本地展示。

## 上游安装说明、署名与安全边界

以下保留上游项目的安装检查与授权说明。上游发布包不包含本分支的定制修改。

> **Non-Affiliation & Trademark Disclaimer**
>
> **Obsidian Prism is an independent open-source project and is not affiliated with or endorsed by Google LLC.**
> References to “Antigravity” and “Google” are strictly for compatibility and descriptive purposes. See the full [**5-Dimension Disclaimer & Safety Boundaries**](#disclaimer--safety-boundaries) below before installing.

```bash
# Run from the root of the intended checkout.

# 1. Full local plugin deployment (syncs all modules and starts the persistent background daemon)
npm run install:plugin

# 2. Verify installation health, background daemon, and on-demand modules
node tools/install-plugin.cjs --status
```
Then click the top-right **Prism Dock** icon (or press `Alt+Shift+P`) to open the right-hand control center (compatibility access is also available under **Settings → Appearance**).

### Standard CLI Checklist & Thought Translator Setup
- **Do NOT use `npm run inject` as an installer**: `npm run inject` only performs a one-shot temporary front-end injection. It does **not** install into `~/.gemini/config/plugins/obsidian-prism` and does **not** start the persistent background daemon — leaving Thought Translator, local telemetry, and wallpaper services offline and causing styles to disappear on reload, restart, or client update.
- **Verify `--status` output**: confirm `installed: true`, `daemonAlive: true`, `hasThoughtTranslator: true`, and `hasWallpaperChannel: true`. If `bareAntigravityRunning: true` (typical right after an in-app update relaunches without flags), close Antigravity and reopen it once via your configured Desktop or Start Menu shortcut (which automatically carries `--remote-debugging-port=0`).
- **Thought Translator Troubleshooting Checklist**:
  1. **OFF by default**: Thought Translator ships disabled (`thoughtTranslate: "off"`, `0 B` injected). Open **Prism Dock → AI** (or compatibility **Settings → Appearance → Obsidian Prism**) and explicitly select **Machine Translation (zero-config)** or **AI Streaming** (and optionally toggle automatic session-title translation).
  2. **No translation after enabling**: click the **1-Click Diagnose** button inside the Thought Translator card to inspect daemon bridge health, active mode/model configuration, OS proxy detection, and upstream connectivity — or re-run `node tools/install-plugin.cjs --status` to confirm `daemonAlive: true`.
  3. **UI reverted right after an Antigravity update**: accept the daemon/watcher's single non-repeating relaunch prompt, or simply restart Antigravity once via its configured shortcut.

---

## License, Derivative Rules & Citation

### 1. Open-Source License & Mandatory Attribution (`GPL-3.0-only` + `NOTICE`)
**Obsidian Prism** (`Copyright (C) 2026 RMvdesi`) is licensed under the **[GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)** with mandatory Section 7 attribution terms in **[`NOTICE`](./NOTICE)**.

- **Periodic Table Design Provenance**: The Channel 8 periodic-table model picker (both the default 2D flat mode and optional 3D keyboard mode) originates from the author's separate design study repository **[`RMvdesi/prism-periodic-console`](https://github.com/RMvdesi/prism-periodic-console)** (`All Rights Reserved`) and is implemented and released here by the original author under **`GPL-3.0-only`**.

Any fork, modification, port, or redistribution must comply with all three requirements:
1. **Same-License Copyleft**: Any derivative plugin, theme bundle, or installer incorporating code from Obsidian Prism must be distributed under **`GPL-3.0`** with complete corresponding source code disclosed. Proprietary bundling, obfuscation lock-in, or closed-source commercial resale is prohibited.
2. **Preserve Attribution Chain**: Retain [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), and [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md) intact, and keep visible credit linking back to `@RMvdesi` and `RMvdesi/obsidian-prism` in your README and settings UI.
3. **Mark Modifications & Non-Endorsement**: Document modification dates and summaries in altered files, and do not distribute modified forks under the unmodified `Obsidian Prism` name as official releases without written permission.

### 2. Upstream Open-Source Credits

Absorbed and adapted third-party components were originally released under the **MIT License** (compatible with `GPL-3.0-only`), with full copyright and permission notices preserved in [`THIRD_PARTY_NOTICES.md`](./THIRD_PARTY_NOTICES.md):

1. **[0DNANCY/agy-claude-style](https://github.com/0DNANCY/agy-claude-style)** — `MIT License`, `Copyright (c) 2026 0DNANCY` (Base palette tokens, spring physics foundation, WebGL2 horizon/glyph wavefield, pixel mascot foundation, and initial bundler).
2. **[ATtacK030130/antigrative-dashboard](https://github.com/ATtacK030130/antigrative-dashboard)** (`v0.9.1`) — `MIT License`, `Copyright (c) 2026 AG Pulse contributors` (Absorbed and adapted in `vendor/pulse-dashboard/` for live token throughput, cache hit rate, 5h/weekly quota forecasting, main/subagent token attribution, and CDP process-lineage discovery).
3. **[LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider](https://github.com/LLYSH-HANNARI/antigravity-Codex-Claude-effort-slider)** — `MIT License`, `Copyright (c) 2026 LLYSH-HANNARI` (Absorbed and adapted in `vendor/effort-slider/` for model-menu reasoning effort slider and smart coexistence yielding).
4. **[yiheng8023/antigravity-chinese](https://github.com/yiheng8023/antigravity-chinese)** (`v3.3.63`) — `MIT License`, `Copyright (c) 2026 Antigravity Chinese Localization Contributors` (Upstream `zh-CN` dictionary source & UI localization pattern reference; re-architected in `vendor/host-i18n/` as an on-demand runtime localization module without modifying host packages, featuring universal 4-layer auto-yield, ping-pong circuit breaker, and `WeakMap` lossless `destroy()`).
5. **[Nwflower/dsh-claude-style](https://github.com/Nwflower/dsh-claude-style)** — Minimalist Studio layout, composer framing, and warm alabaster daylight palette reference.
6. **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)** — Detent track snapping, hysteresis thresholds, and damped motion curve reference.
7. **[mobius/dsh-performance-slider](https://github.com/mobius/dsh-performance-slider)** — Performance tier slider interaction and live visual feedback reference.
8. **[claudenoshujin/claude-web](https://github.com/claudenoshujin/claude-web)** (by `lulu`) — Mascot stacking interaction reference (clean-room independent physics implementation).
9. **[wp3171216237/dsh-TUI](https://github.com/wp3171216237/dsh-TUI)** — `MIT License`, `Copyright (c) 2026 chimney (@wp3171216237)` (Visual silhouette, cobalt-blue + white-belly palette, and water-spout animation concept reference for the **Deepy** DeepSeek pixel whale mascot, cleanly adapted in `dual-mascot-rig.js`).

---

[贡献指南](.github/CONTRIBUTING.md) · [安全政策](.github/SECURITY.md)

## Disclaimer & Safety Boundaries

1. **Non-Affiliation & Trademark Boundary**: **Obsidian Prism** is an unofficial, independent community open-source project (`GPL-3.0-only`). It has **zero affiliation with, sponsorship by, or endorsement from Google LLC** or the official Antigravity team. References to `"Google"` and `"Antigravity"` are used strictly for compatibility and descriptive purposes.
2. **GPL-3.0 `"AS IS"` No Warranty & Host Upgrade Compatibility**: This software is provided **`"AS IS"` without warranty of any kind** (express or implied) pursuant to [`GPL-3.0-only`](./LICENSE) Sections 15–16. Upstream Antigravity host updates (UI, DOM, CSS, or host transport changes) may temporarily break or alter visual bridge behavior until adapted; users install and run it at their own discretion.
3. **Account Safety & Strict Separation from High-Risk Tools**: Upstream account risk-control policies and Terms of Service evolve independently, and users remain solely responsible for evaluating compliance with their own organization and upstream terms. **Crucially**, Obsidian Prism is **strictly a pure UI/workbench enhancement**: **zero `app.asar` binary patching**, **zero credential/token harvesting**, **zero API proxy/relay**, and **zero multi-account switcher**. `Ch13` telemetry in `auto` mode reads host state and may request a quota refresh through the foreground host when cached data is missing or stale. Enable `telemetryPassiveQuotaOnly` to suppress that extra refresh, or turn telemetry off, while `Ch5` Thought Translator and `Ch11` Prompt Suggester remain toggleable/opt-in.
4. **Data Backup & Supply-Chain / Tampered Fork Integrity**: Always back up local settings and workspaces before installing or upgrading (using the built-in sanitized `export` and conversation `archive` tools). Download release binaries **ONLY** from official [**`RMvdesi/obsidian-prism` Releases**](https://github.com/RMvdesi/obsidian-prism/releases) and verify CI-generated `SHA256SUMS.txt` digests (plus Authenticode signatures when enabled per [`docs/CODE_SIGNING_POLICY.md`](./docs/CODE_SIGNING_POLICY.md)) to guard against unofficial tampered forks or repacks.
5. **User-Supplied API Keys, Costs & Custom Media Copyright**: Users bear sole responsibility for API key security, billing, quota limits, and data-privacy compliance when configuring external LLM endpoints or keys (e.g., BYOK in Thought Translator `Ch5` or Prompt Suggester `Ch11`), as well as copyright, licensing, and usage compliance for any user-imported custom CSS (`custom.css`), fonts, images, videos, or Steam Workshop wallpaper assets.
