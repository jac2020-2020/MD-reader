import { invoke } from '@tauri-apps/api/core';
import { open, save } from '@tauri-apps/plugin-dialog';
import { listen } from '@tauri-apps/api/event';
import { marked } from 'marked';
import mermaid from 'mermaid';
import DOMPurify from 'dompurify';
import Prism from 'prismjs';

import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-rust';
import 'prismjs/components/prism-go';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-c';
import 'prismjs/components/prism-cpp';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-markdown';
import 'prismjs/components/prism-regex';

// ===== 类型定义 =====
interface Document {
  path: string | null;
  content: string;
  name: string;
  isDirty: boolean;
  isEditMode: boolean;
}

// ===== 状态 =====
let documents: Document[] = [];
let activeIndex = -1;
let currentTheme = 'github-light';
let recentFiles: string[] = [];

// ===== DOM 元素 =====
const editor = document.getElementById('editor') as HTMLTextAreaElement;
const preview = document.getElementById('preview') as HTMLDivElement;
const emptyState = document.getElementById('empty-state') as HTMLDivElement;
const tabBar = document.getElementById('tab-bar') as HTMLDivElement;
const tocEl = document.getElementById('toc') as HTMLDivElement;
const recentListEl = document.getElementById('recent-list') as HTMLDivElement;
const statusFile = document.getElementById('status-file') as HTMLSpanElement;
const statusCount = document.getElementById('status-count') as HTMLSpanElement;
const statusMode = document.getElementById('status-mode') as HTMLSpanElement;
const modeText = document.getElementById('mode-text') as HTMLSpanElement;
const themeText = document.getElementById('theme-text') as HTMLSpanElement;
const themeMenu = document.getElementById('theme-menu') as HTMLDivElement;
const sidebar = document.getElementById('sidebar') as HTMLDivElement;
const defaultText = document.getElementById('default-text') as HTMLSpanElement;

// ===== 初始化 =====
async function init() {
  // 初始化 Mermaid
  mermaid.initialize({
    startOnLoad: false,
    theme: 'default',
    securityLevel: 'strict',
  });

  // 配置 marked
  const renderer = new marked.Renderer();
  
  renderer.code = (code: any, language?: string) => {
    const lang = language || 'text';
    const validLang = Prism.languages[lang] ? lang : 'text';
    const highlighted = Prism.highlight(code, Prism.languages[validLang] || Prism.languages.text, validLang);
    return `<pre class="language-${validLang}"><code class="language-${validLang}">${highlighted}</code></pre>`;
  };

  renderer.heading = (text: string, level: number, raw: string) => {
    const id = raw.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-');
    return `<h${level} id="heading-${id}">${text}</h${level}>`;
  };

  marked.setOptions({
    renderer,
    gfm: true,
    breaks: true,
  });

  // 加载配置
  await loadConfig();
  
  // 检查是否为默认程序
  await checkDefaultStatus();

  // 监听文件变化
  await listen('file-changed', (event: any) => {
    const changedPath = event.payload;
    const docIndex = documents.findIndex(d => d.path === changedPath);
    if (docIndex >= 0 && !documents[docIndex].isEditMode) {
      reloadFile(docIndex);
    }
  });

  // 监听打开文件事件（从命令行参数）
  await listen('open-file', (event: any) => {
    const path = event.payload;
    if (path && (path.endsWith('.md') || path.endsWith('.markdown'))) {
      openDocument(path);
    }
  });

  // 绑定事件
  bindEvents();

  // 检查命令行参数
  checkCliArgs();
}

// ===== 文档管理 =====
function getActiveDoc(): Document | null {
  if (activeIndex >= 0 && activeIndex < documents.length) {
    return documents[activeIndex];
  }
  return null;
}

function createNewDocument(): number {
  const newDoc: Document = {
    path: null,
    content: '',
    name: '未命名',
    isDirty: false,
    isEditMode: false,
  };
  documents.push(newDoc);
  return documents.length - 1;
}

function switchToDocument(index: number) {
  if (index < 0 || index >= documents.length) return;
  
  // 保存当前文档的内容到状态
  if (activeIndex >= 0 && activeIndex < documents.length) {
    documents[activeIndex].content = editor.value;
  }
  
  activeIndex = index;
  const doc = documents[index];
  
  // 更新编辑器内容
  editor.value = doc.content;
  
  // 更新 UI
  updateModeDisplay();
  if (!doc.isEditMode) {
    renderPreview();
    generateTOC();
  }
  
  updateTabs();
  updateUI();
  updateStatus();
  
  // 如果文档没有路径，显示空状态
  if (!doc.path) {
    emptyState.style.display = 'flex';
    editor.classList.remove('active');
    preview.classList.remove('active');
  } else {
    emptyState.style.display = 'none';
  }
}

function closeDocument(index: number) {
  const doc = documents[index];
  
  // 如果有未保存的更改，提示保存
  if (doc.isDirty) {
    const shouldSave = confirm(`"${doc.name}" 有未保存的更改，是否保存？`);
    if (shouldSave) {
      activeIndex = index;
      saveFile();
    }
  }
  
  documents.splice(index, 1);
  
  if (documents.length === 0) {
    activeIndex = -1;
    editor.value = '';
    emptyState.style.display = 'flex';
    editor.classList.remove('active');
    preview.classList.remove('active');
  } else if (activeIndex === index) {
    // 关闭的是当前文档，切换到前一个或后一个
    activeIndex = Math.min(index, documents.length - 1);
    switchToDocument(activeIndex);
  } else if (activeIndex > index) {
    activeIndex--;
  }
  
  updateTabs();
  updateUI();
  updateStatus();
}

async function openDocument(path: string) {
  // 检查是否已经打开
  const existingIndex = documents.findIndex(d => d.path === path);
  if (existingIndex >= 0) {
    switchToDocument(existingIndex);
    return;
  }
  
  try {
    const fileInfo: any = await invoke('read_file', { path });
    
    const newDoc: Document = {
      path: fileInfo.path,
      content: fileInfo.content,
      name: fileInfo.name,
      isDirty: false,
      isEditMode: false,
    };
    
    documents.push(newDoc);
    const newIndex = documents.length - 1;
    
    switchToDocument(newIndex);
    addToRecent(path);
    
    // 开始监控文件
    await invoke('watch_file', { path });
    
  } catch (err) {
    console.error('Failed to load file:', err);
    alert('无法打开文件: ' + err);
  }
}

async function reloadFile(index: number) {
  const doc = documents[index];
  if (!doc.path) return;
  
  try {
    const fileInfo: any = await invoke('read_file', { path: doc.path });
    documents[index].content = fileInfo.content;
    
    if (index === activeIndex) {
      editor.value = fileInfo.content;
      if (!doc.isEditMode) {
        renderPreview();
        generateTOC();
      }
      updateStatus();
    }
  } catch (err) {
    console.error('Failed to reload file:', err);
  }
}

// ===== 文件操作 =====
async function openFileDialog() {
  try {
    const selected = await open({
      multiple: false,
      filters: [
        { name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });

    if (selected && typeof selected === 'string') {
      await openDocument(selected);
    }
  } catch (err) {
    console.error('Failed to open dialog:', err);
    alert('打开文件对话框失败: ' + err);
  }
}

async function saveFile() {
  const doc = getActiveDoc();
  if (!doc) return;
  
  let path = doc.path;
  
  if (!path) {
    const newPath = await save({
      filters: [
        { name: 'Markdown', extensions: ['md'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (!newPath) return;
    path = newPath;
    doc.path = path;
    doc.name = path.split(/[\\/]/).pop() || path;
  }

  try {
    await invoke('write_file', {
      path,
      content: doc.content,
    });
    doc.isDirty = false;
    updateTabs();
    updateStatus();
    
    // 如果在预览模式，重新渲染
    if (!doc.isEditMode) {
      await renderPreview();
      generateTOC();
    }
  } catch (err) {
    console.error('Failed to save file:', err);
    alert('保存失败: ' + err);
  }
}

async function newDocument() {
  const index = createNewDocument();
  switchToDocument(index);
}

// ===== Tab UI =====
function updateTabs() {
  if (documents.length === 0) {
    tabBar.innerHTML = '';
    return;
  }
  
  let html = '';
  documents.forEach((doc, index) => {
    const isActive = index === activeIndex;
    const dirtyMarker = doc.isDirty ? '<span class="tab-dirty">●</span>' : '';
    html += `
      <div class="tab ${isActive ? 'active' : ''}" data-index="${index}">
        <span class="tab-name">${dirtyMarker}${doc.name}</span>
        <span class="tab-close" data-index="${index}">×</span>
      </div>
    `;
  });
  
  tabBar.innerHTML = html;
  
  // 绑定 tab 点击事件
  tabBar.querySelectorAll('.tab').forEach((tab) => {
    tab.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('tab-close')) {
        e.stopPropagation();
        const index = parseInt(target.getAttribute('data-index') || '0');
        closeDocument(index);
      } else {
        const index = parseInt(tab.getAttribute('data-index') || '0');
        switchToDocument(index);
      }
    });
  });
}

// ===== 渲染 =====
async function renderPreview() {
  const doc = getActiveDoc();
  if (!doc || !doc.content.trim()) {
    preview.innerHTML = '<div class="empty-state" style="position:static;transform:none;"><p>无内容</p></div>';
    return;
  }

  const rawHtml = await marked.parse(doc.content);
  const cleanHtml = DOMPurify.sanitize(rawHtml, {
    ADD_TAGS: ['iframe'],
    ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling'],
  });
  
  preview.innerHTML = `<div class="markdown-body">${cleanHtml}</div>`;

  // 渲染 Mermaid 图表
  const mermaidEls = preview.querySelectorAll('.language-mermaid');
  for (const el of mermaidEls) {
    const code = el.textContent || '';
    try {
      const { svg } = await mermaid.render(`mermaid-${Date.now()}-${Math.random()}`, code);
      const div = document.createElement('div');
      div.className = 'mermaid';
      div.innerHTML = svg;
      el.parentElement?.replaceWith(div);
    } catch (err) {
      console.error('Mermaid render error:', err);
    }
  }
}

// ===== 目录大纲 =====
function generateTOC() {
  const headings = preview.querySelectorAll('.markdown-body h1, .markdown-body h2, .markdown-body h3, .markdown-body h4, .markdown-body h5, .markdown-body h6');
  
  if (headings.length === 0) {
    tocEl.innerHTML = '<div class="toc-item">无标题</div>';
    return;
  }

  let html = '';
  headings.forEach((heading) => {
    const level = parseInt(heading.tagName[1]);
    const text = heading.textContent || '';
    const id = heading.id;
    html += `<div class="toc-item level-${level}" data-target="${id}">${text}</div>`;
  });
  
  tocEl.innerHTML = html;

  // 绑定点击事件
  tocEl.querySelectorAll('.toc-item').forEach((item) => {
    item.addEventListener('click', () => {
      const targetId = item.getAttribute('data-target');
      const target = preview.querySelector(`#${targetId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        tocEl.querySelectorAll('.toc-item').forEach((i) => i.classList.remove('active'));
        item.classList.add('active');
      }
    });
  });
}

// ===== 主题 =====
function setTheme(theme: string) {
  currentTheme = theme;
  document.body.setAttribute('data-theme', theme);
  
  const themeNames: Record<string, string> = {
    'github-light': 'GitHub Light',
    'github-dark': 'GitHub Dark',
    'one-dark': 'One Dark',
    'nord': 'Nord',
    'solarized-dark': 'Solarized Dark',
  };
  
  themeText.textContent = themeNames[theme] || theme;
  themeMenu.querySelectorAll('.theme-item').forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-theme') === theme);
  });

  // 更新 Mermaid 主题
  const isDark = ['github-dark', 'one-dark', 'nord', 'solarized-dark'].includes(theme);
  mermaid.initialize({
    startOnLoad: false,
    theme: isDark ? 'dark' : 'default',
  });

  // 如果在预览模式，重新渲染
  const doc = getActiveDoc();
  if (doc && !doc.isEditMode) {
    renderPreview();
  }

  saveConfig();
}

// ===== 模式切换 =====
function updateModeDisplay() {
  const doc = getActiveDoc();
  if (!doc) return;
  
  if (doc.isEditMode) {
    editor.classList.add('active');
    preview.classList.remove('active');
    modeText.textContent = '编辑';
    statusMode.textContent = '编辑模式';
  } else {
    editor.classList.remove('active');
    preview.classList.add('active');
    modeText.textContent = '预览';
    statusMode.textContent = '预览模式';
  }
}

function toggleMode() {
  const doc = getActiveDoc();
  if (!doc) return;
  
  doc.isEditMode = !doc.isEditMode;
  updateModeDisplay();
  
  if (!doc.isEditMode) {
    renderPreview();
    generateTOC();
  }
  
  updateStatus();
}

// ===== 最近文件 =====
function addToRecent(path: string) {
  recentFiles = recentFiles.filter((p) => p !== path);
  recentFiles.unshift(path);
  if (recentFiles.length > 10) recentFiles = recentFiles.slice(0, 10);
  renderRecentFiles();
  saveConfig();
}

function renderRecentFiles() {
  if (recentFiles.length === 0) {
    recentListEl.innerHTML = '<div class="recent-item">无最近文件</div>';
    return;
  }

  recentListEl.innerHTML = recentFiles
    .map((path) => {
      const name = path.split(/[\\/]/).pop() || path;
      return `<div class="recent-item" data-path="${path}" title="${path}">${name}</div>`;
    })
    .join('');

  recentListEl.querySelectorAll('.recent-item').forEach((item) => {
    item.addEventListener('click', () => {
      const path = item.getAttribute('data-path');
      if (path) openDocument(path);
    });
  });
}

// ===== 配置 =====
async function loadConfig() {
  try {
    const config: any = await invoke('load_config');
    if (config.theme) {
      setTheme(config.theme);
    }
    if (config.recent_files) {
      recentFiles = config.recent_files;
      renderRecentFiles();
    }
  } catch (err) {
    console.error('Failed to load config:', err);
  }
}

async function saveConfig() {
  try {
    await invoke('save_config', {
      config: {
        theme: currentTheme,
        recent_files: recentFiles,
      },
    });
  } catch (err) {
    console.error('Failed to save config:', err);
  }
}

// ===== 设为默认程序 =====
async function setAsDefault() {
  try {
    await invoke('set_as_default_app');
    defaultText.textContent = '已是默认';
    alert('已成功设为 Markdown 文件的默认打开方式');
  } catch (err) {
    console.error('Failed to set default:', err);
    alert('设置失败，可能需要管理员权限');
  }
}

async function checkDefaultStatus() {
  try {
    const isDefault: boolean = await invoke('is_default_app');
    defaultText.textContent = isDefault ? '已是默认' : '设为默认';
  } catch (err) {
    console.error('Failed to check default status:', err);
  }
}

// ===== UI 更新 =====
function updateUI() {
  const doc = getActiveDoc();
  if (doc) {
    const name = doc.name;
    document.title = `${doc.isDirty ? '* ' : ''}${name} - MD Reader`;
  } else {
    document.title = 'MD Reader';
  }
}

function updateStatus() {
  const doc = getActiveDoc();
  if (doc) {
    statusFile.textContent = `${doc.isDirty ? '* ' : ''}${doc.name}`;
    statusCount.textContent = `${doc.content.length} 字符`;
    statusMode.textContent = doc.isEditMode ? '编辑模式' : '预览模式';
  } else {
    statusFile.textContent = '未打开文件';
    statusCount.textContent = '0 字符';
    statusMode.textContent = '预览模式';
  }
}

// ===== 命令行参数 =====
async function checkCliArgs() {
  try {
    const args: string[] = await invoke('get_cli_args');
    if (args.length > 1) {
      const path = args[1];
      if (path.endsWith('.md') || path.endsWith('.markdown')) {
        openDocument(path);
      }
    }
  } catch (err) {
    console.error('Failed to get CLI args:', err);
  }
}

// ===== 事件绑定 =====
function bindEvents() {
  // 按钮事件
  document.getElementById('btn-new')?.addEventListener('click', newDocument);
  document.getElementById('btn-open')?.addEventListener('click', openFileDialog);
  document.getElementById('btn-save')?.addEventListener('click', saveFile);
  document.getElementById('btn-mode')?.addEventListener('click', toggleMode);
  document.getElementById('btn-default')?.addEventListener('click', setAsDefault);

  // 主题下拉
  document.getElementById('btn-theme')?.addEventListener('click', (e) => {
    e.stopPropagation();
    themeMenu.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    themeMenu.classList.remove('show');
  });

  themeMenu.querySelectorAll('.theme-item').forEach((item) => {
    item.addEventListener('click', () => {
      const theme = item.getAttribute('data-theme');
      if (theme) setTheme(theme);
    });
  });

  // 侧边栏折叠
  document.getElementById('btn-collapse')?.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // 编辑器输入
  editor.addEventListener('input', () => {
    const doc = getActiveDoc();
    if (doc) {
      doc.content = editor.value;
      doc.isDirty = true;
      updateTabs();
      updateUI();
      updateStatus();
    }
  });

  // 快捷键
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          newDocument();
          break;
        case 'o':
          e.preventDefault();
          openFileDialog();
          break;
        case 's':
          e.preventDefault();
          saveFile();
          break;
        case 'e':
          e.preventDefault();
          toggleMode();
          break;
        case 'w':
          e.preventDefault();
          if (activeIndex >= 0) {
            closeDocument(activeIndex);
          }
          break;
      }
    }
  });

  // 拖拽
  document.addEventListener('dragover', (e) => {
    e.preventDefault();
    document.body.classList.add('drag-over');
  });

  document.addEventListener('dragleave', (e) => {
    e.preventDefault();
    if (e.relatedTarget === null) {
      document.body.classList.remove('drag-over');
    }
  });

  document.addEventListener('drop', (e) => {
    e.preventDefault();
    document.body.classList.remove('drag-over');
    
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.md') || file.name.endsWith('.markdown')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            const content = event.target.result as string;
            const newDoc: Document = {
              path: null,
              content: content,
              name: file.name,
              isDirty: true,
              isEditMode: false,
            };
            documents.push(newDoc);
            switchToDocument(documents.length - 1);
          }
        };
        reader.readAsText(file);
      }
    }
  });

  // 外部链接拦截
  preview.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const link = target.closest('a');
    if (link && link.href && !link.href.startsWith('javascript:')) {
      e.preventDefault();
      import('@tauri-apps/plugin-opener').then(({ openPath }) => {
        openPath(link.href);
      }).catch(() => {
        window.open(link.href, '_blank');
      });
    }
  });

  // 窗口关闭前提示保存
  window.addEventListener('beforeunload', (e) => {
    const hasDirty = documents.some(d => d.isDirty);
    if (hasDirty) {
      e.preventDefault();
      e.returnValue = '';
    }
  });
}

// 启动
init();
