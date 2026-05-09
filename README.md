# MD Reader

一个轻量级、高性能的 Markdown 阅读与编辑器，基于 Tauri 构建，专注于提供流畅的 Markdown 预览体验。

## 功能特性

### 核心功能
- **实时预览** - 所见即所得的 Markdown 渲染，支持标准 Markdown 语法
- **编辑模式** - 支持编辑/预览双模式切换，满足不同使用场景
- **多文档标签** - 顶部 Tab 栏管理多个打开的文件，支持切换和关闭
- **单实例模式** - 双击文件时自动在已有窗口中打开新标签，避免多窗口混乱
- **目录大纲** - 自动提取文档标题生成目录，点击快速跳转
- **最近文件** - 自动记录最近打开的文件，方便快速访问

### Markdown 支持
- 完整的标准 Markdown 语法（标题、列表、表格、代码块、引用等）
- **Mermaid 图表** - 支持流程图、时序图、类图等多种图表类型
- **代码高亮** - 支持 15+ 编程语言的语法高亮（JavaScript、Python、Rust、Go 等）
- **外部链接** - 点击自动在系统浏览器中打开，安全便捷

### 主题系统
内置 5 套精美主题，一键切换：
- GitHub Light（默认）
- GitHub Dark
- One Dark
- Nord
- Solarized Dark

### 系统集成
- **设为默认程序** - 一键将 MD Reader 设为 Markdown 文件的默认打开方式
- **文件监控** - 外部编辑器修改文件后自动刷新预览
- **拖拽打开** - 支持将 Markdown 文件直接拖拽到窗口打开

## 安装

### 方法一：绿色版（推荐）
1. 下载 `MD Reader.exe`
2. 将文件放到任意位置
3. 双击运行即可

### 方法二：安装包
1. 下载 `MD Reader_1.0.0_x64-setup.exe`
2. 运行安装程序
3. 按向导完成安装

## 使用说明

### 打开文件
- **双击文件** - 在文件资源管理器中双击 `.md` 文件直接打开
- **打开按钮** - 点击工具栏「打开」按钮选择文件
- **拖拽打开** - 将 Markdown 文件拖拽到应用窗口
- **最近文件** - 在左侧边栏点击最近打开的文件

### 编辑与预览
- 点击「编辑/预览」按钮或按 `Ctrl+E` 切换模式
- 编辑模式下直接在文本框中修改内容
- 预览模式下实时查看渲染效果

### 多文档管理
- **新建** - `Ctrl+N` 或点击「新建」按钮
- **切换** - 点击顶部 Tab 标签切换文档
- **关闭** - 点击 Tab 上的 `×` 或按 `Ctrl+W`
- **重复打开** - 已打开的文件不会重复打开，而是自动切换到对应标签

### 保存文件
- 按 `Ctrl+S` 保存当前文档
- 未保存的文档关闭时会提示保存

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl + N` | 新建文档 |
| `Ctrl + O` | 打开文件 |
| `Ctrl + S` | 保存文件 |
| `Ctrl + E` | 切换编辑/预览模式 |
| `Ctrl + W` | 关闭当前文档 |

## 技术栈

- **框架** - [Tauri v2](https://tauri.app/)（Rust + WebView）
- **前端** - Vanilla TypeScript + Vite
- **Markdown 渲染** - [marked.js](https://marked.js.org/)
- **图表渲染** - [Mermaid](https://mermaid.js.org/)
- **代码高亮** - [PrismJS](https://prismjs.com/)
- **HTML 过滤** - [DOMPurify](https://github.com/cure53/DOMPurify)

## 开发

### 环境要求
- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) 1.70+
- [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/)（Windows）

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run tauri dev
```

### 构建发布版
```bash
npm run tauri build
```

构建完成后，可执行文件位于 `src-tauri/target/release/MD Reader.exe`

## 项目结构

```
mdreader/
├── src/                    # 前端源代码
│   ├── main.ts            # 主逻辑
│   ├── styles.css         # 样式与主题
│   └── assets/            # 静态资源
├── src-tauri/             # Tauri/Rust 后端
│   ├── src/
│   │   ├── lib.rs         # 主库
│   │   └── main.rs        # 入口（含单实例逻辑）
│   ├── capabilities/      # 权限配置
│   └── Cargo.toml         # Rust 依赖
├── index.html             # 主页面
├── package.json           # Node 依赖
└── vite.config.ts         # Vite 配置
```

## 许可证

MIT License

## 致谢

感谢以下开源项目：
- [Tauri](https://tauri.app/) - 跨平台桌面应用框架
- [marked](https://marked.js.org/) - Markdown 解析器
- [Mermaid](https://mermaid.js.org/) - 图表绘制工具
- [PrismJS](https://prismjs.com/) - 语法高亮库
