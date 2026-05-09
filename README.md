<div align="center">

# MD Reader

**轻量级 Markdown 阅读与编辑器 | Lightweight Markdown Reader & Editor**

基于 Tauri 构建，专注于提供流畅的 Markdown 预览体验

*Built with Tauri, focused on delivering a smooth Markdown preview experience*

[![Tauri](https://img.shields.io/badge/Tauri-v2-24C8DB?logo=tauri)](https://tauri.app)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[English](#english) | [中文](#中文)

</div>

---

<a name="中文"></a>
# 中文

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

---

<a name="english"></a>
# English

## Features

### Core Features
- **Real-time Preview** - WYSIWYG Markdown rendering with full standard Markdown syntax support
- **Edit Mode** - Toggle between edit and preview modes for different use cases
- **Multi-document Tabs** - Top tab bar for managing multiple open files with switch and close support
- **Single Instance Mode** - Double-clicking a file opens it in a new tab of the existing window, avoiding window clutter
- **Table of Contents** - Automatically extracts document headings for quick navigation
- **Recent Files** - Automatically tracks recently opened files for quick access

### Markdown Support
- Full standard Markdown syntax (headings, lists, tables, code blocks, quotes, etc.)
- **Mermaid Diagrams** - Support for flowcharts, sequence diagrams, class diagrams, and more
- **Code Highlighting** - Syntax highlighting for 15+ programming languages (JavaScript, Python, Rust, Go, etc.)
- **External Links** - Click to open in system browser, safe and convenient

### Theme System
5 built-in beautiful themes, switch with one click:
- GitHub Light (default)
- GitHub Dark
- One Dark
- Nord
- Solarized Dark

### System Integration
- **Set as Default** - One-click to set MD Reader as the default Markdown file opener
- **File Monitoring** - Auto-refreshes preview when files are modified by external editors
- **Drag & Drop** - Support opening Markdown files by dragging them into the window

## Installation

### Method 1: Portable (Recommended)
1. Download `MD Reader.exe`
2. Place the file anywhere you want
3. Double-click to run

### Method 2: Installer
1. Download `MD Reader_1.0.0_x64-setup.exe`
2. Run the installer
3. Follow the wizard to complete installation

## Usage

### Opening Files
- **Double-click** - Double-click `.md` files in File Explorer to open directly
- **Open Button** - Click the "Open" button in the toolbar to select a file
- **Drag & Drop** - Drag Markdown files into the application window
- **Recent Files** - Click recently opened files in the left sidebar

### Editing & Preview
- Click the "Edit/Preview" button or press `Ctrl+E` to switch modes
- Edit content directly in the text box in edit mode
- View real-time rendering effects in preview mode

### Multi-document Management
- **New** - `Ctrl+N` or click the "New" button
- **Switch** - Click top Tab labels to switch documents
- **Close** - Click `×` on the Tab or press `Ctrl+W`
- **Duplicate Prevention** - Already opened files won't open again, automatically switch to the corresponding tab

### Saving Files
- Press `Ctrl+S` to save the current document
- Unsaved documents will prompt to save when closing

## Keyboard Shortcuts

| Shortcut | Function |
|----------|----------|
| `Ctrl + N` | New Document |
| `Ctrl + O` | Open File |
| `Ctrl + S` | Save File |
| `Ctrl + E` | Toggle Edit/Preview Mode |
| `Ctrl + W` | Close Current Document |

---

## Tech Stack / 技术栈

- **Framework** - [Tauri v2](https://tauri.app/) (Rust + WebView)
- **Frontend** - Vanilla TypeScript + Vite
- **Markdown Parser** - [marked.js](https://marked.js.org/)
- **Diagram Rendering** - [Mermaid](https://mermaid.js.org/)
- **Code Highlighting** - [PrismJS](https://prismjs.com/)
- **HTML Sanitization** - [DOMPurify](https://github.com/cure53/DOMPurify)

## Development / 开发

### Requirements / 环境要求
- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) 1.70+
- [Visual Studio Build Tools](https://visualstudio.microsoft.com/downloads/) (Windows)

### Install Dependencies / 安装依赖
```bash
npm install
```

### Development Mode / 开发模式
```bash
npm run tauri dev
```

### Build Release / 构建发布版
```bash
npm run tauri build
```

After building, the executable is located at:
- Portable: `src-tauri/target/release/MD Reader.exe`
- Installer: `src-tauri/target/release/bundle/nsis/MD Reader_1.0.0_x64-setup.exe`

构建完成后，可执行文件位于：
- 绿色版：`src-tauri/target/release/MD Reader.exe`
- 安装包：`src-tauri/target/release/bundle/nsis/MD Reader_1.0.0_x64-setup.exe`

## Project Structure / 项目结构

```
mdreader/
├── src/                    # Frontend source code / 前端源代码
│   ├── main.ts            # Main logic / 主逻辑
│   ├── styles.css         # Styles & themes / 样式与主题
│   └── assets/            # Static assets / 静态资源
├── src-tauri/             # Tauri/Rust backend / Tauri/Rust 后端
│   ├── src/
│   │   ├── lib.rs         # Main library / 主库
│   │   └── main.rs        # Entry point with single-instance logic / 入口（含单实例逻辑）
│   ├── capabilities/      # Permission config / 权限配置
│   └── Cargo.toml         # Rust dependencies / Rust 依赖
├── index.html             # Main page / 主页面
├── package.json           # Node dependencies / Node 依赖
└── vite.config.ts         # Vite config / Vite 配置
```

## License / 许可证

MIT License

## Acknowledgments / 致谢

- [Tauri](https://tauri.app/) - Cross-platform desktop application framework
- [marked](https://marked.js.org/) - Markdown parser
- [Mermaid](https://mermaid.js.org/) - Diagram drawing tool
- [PrismJS](https://prismjs.com/) - Syntax highlighting library
