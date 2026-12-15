# dsh-zero-g-xmas-ui

Antigravity（反重力）圣诞主题风格的 **DeepSeek Harness (DSH)** 界面主题插件，同时适配 **DSH Desktop** 与 **DSH Web**。

## 效果预览

![Zero-G Xmas — Typing Frost & Snow Cap](./assets/preview-frost.png)

![Zero-G Xmas — Control Popover](./assets/preview-panel.png)

## 设计解析（灵感来自 Antigravity 圣诞主题 UI）

基于参考截图的像素级色彩与结构解析，本主题提炼出「克制、雕塑感、失重冬夜」的核心美学：

- **深空曜石暗色基底（Zero-G Midnight）**
  - 画布底色 `#070709`，侧边栏与外框 `#0b0b0f` / `#0d0d11`，输入框卡片 `#131317`
  - 冰霜微光描边 `rgba(209, 222, 237, 0.14)` 与高对比雪白文字 `#eef2f8`
  - 标志性电光钴蓝发送按钮 `#2f71e3`（支持切换圣诞冬青红、冰川青、北欧松绿）
- **输入框顶缘雕塑积雪（Composer Snow Cap）**
  - 直接锚定 DSH 官方输入框卡片 `[data-composer-card]`（兼容旧版 `InputBar` class），采用纯 CSS 伪元素 + 矢量 SVG 渐变实现（`#f2f7ff → #d2dfee → #b4c4d8 → #697485`），零 DOM 侵入，不干扰 Lexical 编辑器输入与光标
  - 提供 **极简薄雪（Minimal，1:1 还原反重力效果）**、**厚雪垂檐（Cozy Drift）**、**关闭** 三档，并支持 **积雪厚度无级调节（50%–220%）**
- **输入结冰闪烁（Typing Frost Shimmer）**
  - 在输入框打字时触发双重冰霜反馈：输入框描边扫过一道晶莹的冰霜流光 + 顶部积雪微脉冲高亮，同时在光标位置与积雪顶缘绽放微小的四芒冰晶星光（兼容 DSH 原生 Lexical `contenteditable` 与 `<textarea>`）
- **失重微雪粒子（Zero-G Snowfall）**
  - 轻量化 `<canvas>` 粒子层，包含远景柔光雪点与近景六瓣冰晶慢速悬浮旋转；页面隐藏或系统开启「减弱动态效果」时自动暂停
- **多套冬日配色预设**
  - **暗夜（Midnight）**：1:1 还原反重力圣诞暗黑 UI
  - **极光（Aurora）**：北欧极夜深蓝底色 + 顶部极光天幕微晕
  - **初雪（Frost）**：极昼浅色冬日主题
  - **跟随（Auto）**：自动跟随 DSH 原生明暗切换（浅色→初雪，暗色→暗夜）

## 安装方法

### 1. DSH Web 安装

```bash
# 从 GitHub 安装
dsh plugin --profile web add github:work8mi/dsh-zero-g-xmas-ui

# 或从本地目录安装（开发调试）
dsh plugin --profile web add link:/path/to/dsh-zero-g-xmas-ui
```

安装完成后重启 `dsh web` 即可生效。

### 2. DSH Desktop 安装

DSH Desktop 使用 `desktop` profile（与 `dsh web` 共用 `~/.dsh` 数据目录）：

```bash
# 从 GitHub 安装到桌面端
dsh plugin --profile desktop add github:work8mi/dsh-zero-g-xmas-ui

# 或本地链接
dsh plugin --profile desktop add link:/path/to/dsh-zero-g-xmas-ui
```

或者在 **DSH Desktop → 插件管理（Plugins）→ 添加插件** 中输入 `github:work8mi/dsh-zero-g-xmas-ui` 后重启客户端。

## 使用与自定义

安装并加载后，界面右下角会出现一枚半透明的 **雪花悬浮按钮**（已配置 `-webkit-app-region: no-drag`，兼容 DSH Desktop 窗口拖拽）：

- **总开关**：一键启停主题，关闭时完整还原 DSH 原生样式
- **配色方案**：暗夜 / 极光 / 初雪 / 跟随明暗
- **输入框积雪与厚度**：极简薄雪 / 厚雪垂檐 / 关闭，配合 **50%–220%** 积雪厚度滑块实时调节
- **失重飘雪**：关闭 / 微雪 / 飘雪 / 大雪
- **发送键强调色**：反重力蓝 / 冬青红 / 冰川青 / 松林绿
- **氛围与交互特效**：输入结冰闪烁、极光天幕微晕、输入框霜光描边开关

也可在浏览器控制台通过 `window.__dshZeroGXmas` 编程式控制：

```js
window.__dshZeroGXmas.update({
  preset: 'aurora',
  snowCap: 'cozy',
  snowDepth: 1.5,
  snowfall: 2,
  accent: 'crimson',
  typingFrost: true,
});
window.__dshZeroGXmas.reset();
```

## 插件架构与开发验证

本插件严格遵循 DeepSeek Harness 官方客户端插件规范：

- [`package.json`](./package.json)：声明 `dsh.bundle.patch` 与 `dsh.client`（仅注入 `@deepseek-ai/dsh-client-ui-theme`，无 React 版本强耦合，兼容 DSH 0.1.x / 0.2.x / 0.3.x）
- [`cordis.patch.yml`](./cordis.patch.yml)：将插件挂载至 profile 插件树
- [`lib/index.js`](./lib/index.js)：Host 侧轻量入口
- [`lib/client.js`](./lib/client.js)：通过 `window.__ModuleLoader__.load` 注册，使用官方 `ctx.theme.overrideTokens` 注入完整 `{ light, dark }` 令牌对并通过 `ctx.effect` 管理完整生命周期清理
- [`preview/index.html`](./preview/index.html)：高保真 DSH Desktop/Web 模拟器，直接加载真实 `lib/client.js` 进行实时交互预览

运行自动化校验：

```bash
npm run verify
```

## License

MIT
