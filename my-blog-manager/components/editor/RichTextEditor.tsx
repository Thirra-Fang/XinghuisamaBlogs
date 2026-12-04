"use client";

import React, { useState, useImperativeHandle, forwardRef, useEffect, useRef } from 'react';
import { useEditor, EditorContent, Extension } from '@tiptap/react';
import { DOMParser as PMDOMParser } from '@tiptap/pm/model';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TextAlign from '@tiptap/extension-text-align';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';

// 🌟 引入 Markdown 插件
import { Markdown } from 'tiptap-markdown';
import markdownItCjkFriendly from 'markdown-it-cjk-friendly';

// 🌟 引入 Tiptap 表格扩展（配合 tiptap-markdown 解析粘贴的 GFM |表格|）
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';

// 🌟 引入满血版 C++ 语法高亮
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { createLowlight, all } from 'lowlight';

import {
  Undo2, Redo2, Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  AlignLeft, AlignCenter, AlignRight, List, ListOrdered, ListTodo,
  Highlighter, Code2, Heading1, Heading2, Heading3,
  Type, ImageIcon, Quote, RemoveFormatting, ChevronDown,
  Pipette, Hash, Check, Link2, Superscript as SupIcon, Subscript as SubIcon, Palette, Lock,
  FileText, Eye, Columns2, Table as TableIcon, Trash2
} from 'lucide-react';

const lowlight = createLowlight(all);

const CustomImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: '100%',
        renderHTML: attributes => ({
          style: `width: ${attributes.width}; height: auto; display: block; margin: 2rem auto; border-radius: 2rem; box-shadow: 0 20px 50px rgba(0,0,0,0.15);`
        })
      }
    };
  },
});

const FontSize = Extension.create({
  name: 'fontSize',
  addOptions() { return { types: ['textStyle'] }; },
  addGlobalAttributes() { return [{ types: this.options.types, attributes: { fontSize: { default: null, parseHTML: element => element.style.fontSize?.replace(/['"]+/g, ''), renderHTML: attributes => attributes.fontSize ? { style: `font-size: ${attributes.fontSize}` } : {} } } }]; },
  addCommands() { return { setFontSize: (fontSize: string) => ({ chain }) => chain().setMark('textStyle', { fontSize }).run() }; },
});

// 🌟 启用 markdown-it 的 GFM 表格规则与 CJK 标点友好强调规则：
//    1) tiptap-markdown 构造 markdown-it 时默认未启用 table 规则，补上 enable('table') 以解析 |表格|；
//    2) 注册 markdown-it-cjk-friendly，修复 **“需求”**有**“欲望”** 等中文标点紧邻加粗/斜体时的解析异常。
const MarkdownTableRule = Extension.create({
  name: 'markdownTableRule',
  addStorage() {
    return {
      markdown: {
        parse: {
          setup(md: any) {
            md.enable('table');
            md.use(markdownItCjkFriendly);
          },
        },
      },
    };
  },
});

// 🌟 终极修复：彻底废弃 absolute 下拉框，升级为 Fixed 居中模态框 (Modal)！
// 这样就能 100% 逃脱父级容器的 overflow 限制，绝对不可能再被遮挡！
const CustomColorPicker = ({ activeColor, onSelect, onConfirm, recentColors, onClose }: any) => {
  const presets = ['#000000', '#6366F1', '#EC4899', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];
  const [hex, setHex] = useState(activeColor);
  return (
    <>
      {/* 带有毛玻璃模糊效果的全屏遮罩 */}
      <div className="fixed inset-0 z-[9990] bg-slate-900/20 dark:bg-black/40 backdrop-blur-sm transition-all" onClick={onClose} />

      {/* 永远居中显示的调色板面板 */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[32px] p-6 shadow-2xl border border-white/40 dark:border-white/10 z-[9999] animate-in fade-in zoom-in-95 duration-200">
        <div className="flex flex-col gap-5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Color Palette</span>
            <button onClick={() => onConfirm(hex)} className="w-8 h-8 flex items-center justify-center bg-indigo-500 text-white rounded-full hover:scale-110 transition-transform">
              <Check size={16}/>
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2.5">
            {presets.map(c => (
              <button
                key={c}
                onClick={() => { setHex(c); onSelect(c); }}
                className="w-full aspect-square rounded-xl border border-white/20 hover:scale-110 hover:shadow-md transition-all"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 bg-black/5 dark:bg-white/5 p-3 rounded-2xl border border-white/10 shadow-inner">
            <Hash size={14} className="text-slate-400" />
            <input
              type="text"
              value={(hex || '').replace('#','')}
              onChange={(e) => { const val = '#' + e.target.value; setHex(val); if(val.length === 7) onSelect(val); }}
              className="bg-transparent w-full text-sm font-black outline-none uppercase text-slate-800 dark:text-slate-200"
            />
          </div>
          {recentColors && recentColors.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/50 dark:border-white/10">
              {recentColors.map((c: string) => (
                <button
                  key={c}
                  onClick={() => { setHex(c); onSelect(c); }}
                  className="w-6 h-6 rounded-full border border-white/40 shadow-sm hover:scale-125 transition-transform"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export interface RichTextEditorHandle {
  insertImage: (url: string) => void;
  getContent: () => string;
  getContentFormat: () => 'html' | 'markdown';
}

interface EditorProps {
  title: string;
  setTitle: (val: string) => void;
  initialContent?: string;
  initialRawMarkdown?: string;
  initialContentFormat?: 'html' | 'markdown';
  onOpenImageTool: () => void;
  isTitleLocked?: boolean;
  onChange?: () => void;
}

type EditorViewMode = 'rich' | 'markdown' | 'preview';

const GFM_TABLE_TEMPLATE = `\n| 列 1 | 列 2 | 列 3 |\n| :--- | :---: | ---: |\n| 内容 1 | 内容 2 | 内容 3 |\n| 内容 4 | 内容 5 | 内容 6 |\n`;

const RichTextEditor = forwardRef<RichTextEditorHandle, EditorProps>(({
  title,
  setTitle,
  initialContent,
  initialRawMarkdown,
  initialContentFormat,
  onOpenImageTool,
  isTitleLocked,
  onChange,
}, ref) => {
  const [textColors, setTextColors] = useState<string[]>(['#6366F1', '#000000']);
  const [highlightColors, setHighlightColors] = useState<string[]>(['#FEF08A', '#BBF7D0']);
  const [showTextPicker, setShowTextPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);

  const [viewMode, setViewMode] = useState<EditorViewMode>('rich');
  const [splitPreview, setSplitPreview] = useState(false);
  const [markdownText, setMarkdownText] = useState('');
  const [previewHtml, setPreviewHtml] = useState('');
  const [isConverting, setIsConverting] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  const loadedContentRef = useRef<string | null>(null);
  const loadedRawMdRef = useRef<string | undefined>(undefined);
  const richDirtyRef = useRef(false);
  const mdDirtyRef = useRef(false);
  const hasRawMdRef = useRef(false);
  const mdTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [, setRenderTrigger] = useState(0);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        codeBlock: false,
      }),
      // 🌟 挂载 Markdown 扩展：transformPastedText 让粘贴进来的 markdown 文本（**bold**、|表格|、```代码```、列表等）被解析成真实富文本节点
      Markdown.configure({
        html: true,                  // 后端 /get 送来的是 HTML（python-markdown + nl2br），setContent 必须能吃 HTML
        breaks: false,               // 单换行不转 <br>，匹配标准 markdown 语义与现有往返（后端读用 nl2br、写用 <br>->\n\n）
        linkify: false,              // 不自动把裸 URL 转链接，避免范围外行为变更
        transformPastedText: true,   // ★ 关键：粘贴的 markdown 文本被解析为真实节点
        transformCopiedText: false,  // 复制行为不变
        tightLists: true,
      }),
      MarkdownTableRule,             // 启用 markdown-it 表格规则，配合下面的表格节点解析 |表格|
      Table.configure({ resizable: false }),
      TableRow,
      TableCell,
      TableHeader,
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: 'cpp',
        HTMLAttributes: {
          class: 'bg-[#282c34] text-[#abb2bf] p-6 rounded-[1.5rem] font-mono my-6 overflow-x-auto shadow-inner'
        },
      }),
      Underline, Subscript, Superscript, TextStyle, Color, FontSize, CustomImage,
      Link.configure({ openOnClick: false, HTMLAttributes: { class: 'text-indigo-500 underline cursor-pointer font-bold' } }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: true }),
      TaskList.configure({ HTMLAttributes: { class: 'not-prose space-y-3' } }),
      TaskItem.configure({ nested: true }),
    ],
    content: initialContent || '',
    immediatelyRender: false,
    onUpdate: () => {
      richDirtyRef.current = true;
      if (onChange) onChange();
    },
    onTransaction: () => {
      setRenderTrigger(v => v + 1);
    },
    editorProps: {
      attributes: { class: 'prose prose-slate dark:prose-invert prose-lg max-w-none w-full focus:outline-none min-h-full pb-60 font-serif leading-relaxed px-4 editor-content-area' }
    },
  });

  const getSerializedRichHtml = () => {
    if (!editor) return '';
    let html = editor.getHTML();
    html = html.replace(/<p><\/p>/gi, '<br>&zwj;');
    html = html.replace(/<p><br><\/p>/gi, '<br>&zwj;');
    return html;
  };

  const applyHtmlToEditor = (htmlStr: string) => {
    if (!editor) return;
    const trimmed = htmlStr.trim();
    if (!trimmed) {
      editor.commands.setContent('', { emitUpdate: false });
      return;
    }
    if (trimmed.startsWith('<')) {
      const parser = PMDOMParser.fromSchema(editor.schema);
      const wrapper = document.createElement('div');
      wrapper.innerHTML = htmlStr;
      const doc = parser.parse(wrapper);
      editor.commands.setContent(doc.toJSON() as any, { emitUpdate: false });
    } else {
      editor.commands.setContent(htmlStr, { emitUpdate: false });
    }
  };

  const callConvertApi = async (direction: 'html_to_md' | 'md_to_html', text: string): Promise<string | null> => {
    try {
      const configRes = await fetch(`/backend_config.json?t=${Date.now()}`);
      const config = await configRes.json();
      const res = await fetch(`http://127.0.0.1:${config.api_port}/api/drafts/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ direction, content: text }),
      });
      const data = await res.json();
      if (data.success && typeof data.result === 'string') return data.result;
    } catch (e) {
      console.error('Markdown 转换接口异常:', e);
    }
    return null;
  };

  const insertAtMarkdownCursor = (snippet: string) => {
    const el = mdTextareaRef.current;
    if (el) {
      const start = el.selectionStart ?? markdownText.length;
      const end = el.selectionEnd ?? markdownText.length;
      const next = markdownText.slice(0, start) + snippet + markdownText.slice(end);
      setMarkdownText(next);
      mdDirtyRef.current = true;
      hasRawMdRef.current = true;
      if (onChange) onChange();
      requestAnimationFrame(() => {
        el.focus();
        const pos = start + snippet.length;
        el.setSelectionRange(pos, pos);
      });
    } else {
      setMarkdownText(prev => prev + snippet);
      mdDirtyRef.current = true;
      hasRawMdRef.current = true;
      if (onChange) onChange();
    }
  };

  const handleViewModeChange = async (target: EditorViewMode) => {
    if (target === viewMode || isConverting) return;

    if (viewMode === 'rich' && (target === 'markdown' || target === 'preview')) {
      if (richDirtyRef.current || !hasRawMdRef.current) {
        const html = getSerializedRichHtml();
        const stripped = html.replace(/<br\s*\/?>|&zwj;|\s+/gi, '');
        if (!stripped) {
          setMarkdownText('');
          hasRawMdRef.current = true;
          richDirtyRef.current = false;
          mdDirtyRef.current = false;
        } else {
          setIsConverting(true);
          const converted = await callConvertApi('html_to_md', html);
          setIsConverting(false);
          if (converted !== null) {
            setMarkdownText(converted);
            hasRawMdRef.current = true;
            richDirtyRef.current = false;
            mdDirtyRef.current = false;
          }
        }
      }
      setViewMode(target);
      return;
    }

    if ((viewMode === 'markdown' || viewMode === 'preview') && target === 'rich') {
      if (mdDirtyRef.current) {
        setIsConverting(true);
        const converted = await callConvertApi('md_to_html', markdownText);
        setIsConverting(false);
        if (converted !== null) {
          applyHtmlToEditor(converted);
          mdDirtyRef.current = false;
          richDirtyRef.current = false;
        }
      }
      setViewMode('rich');
      return;
    }

    setViewMode(target);
  };

  useImperativeHandle(ref, () => ({
    insertImage: (url: string) => {
      if (viewMode === 'markdown') {
        insertAtMarkdownCursor(`\n![image](${url})\n`);
        return;
      }
      if (editor) {
        editor.chain().focus().setImage({ src: url }).run();
        richDirtyRef.current = true;
        if (onChange) onChange();
      }
    },
    getContentFormat: () => {
      if (viewMode === 'markdown' || viewMode === 'preview' || mdDirtyRef.current) {
        return 'markdown';
      }
      return 'html';
    },
    getContent: () => {
      if (viewMode === 'markdown' || viewMode === 'preview' || mdDirtyRef.current) {
        return markdownText;
      }
      return getSerializedRichHtml();
    }
  }), [editor, onChange, viewMode, markdownText]);

  useEffect(() => {
    if (!editor || !initialContent) return;
    if (loadedContentRef.current !== initialContent) {
      // 🌟 检测输入是不是 HTML（后端 /get 用 python-markdown 转出来的是 HTML）。
      //    HTML 输入走 ProseMirror DOMParser 直接解析成 JSON，避免 markdown-it 吞代码块。
      applyHtmlToEditor(initialContent);
      loadedContentRef.current = initialContent;
      richDirtyRef.current = false;
    }
  }, [editor, initialContent]);

  useEffect(() => {
    if (initialRawMarkdown === undefined) return;
    if (loadedRawMdRef.current !== initialRawMarkdown) {
      loadedRawMdRef.current = initialRawMarkdown;
      setMarkdownText(initialRawMarkdown);
      hasRawMdRef.current = true;
      richDirtyRef.current = false;
      mdDirtyRef.current = false;
      if (initialContentFormat === 'markdown') {
        setViewMode('markdown');
      }
    }
  }, [initialRawMarkdown, initialContentFormat]);

  useEffect(() => {
    const needPreview = viewMode === 'preview' || (viewMode === 'markdown' && splitPreview);
    if (!needPreview) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsPreviewLoading(true);
      try {
        const res = await fetch('/api/render-markdown', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ markdown: markdownText }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (data.success && typeof data.html === 'string') {
          setPreviewHtml(data.html);
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          console.error('预览渲染失败:', err);
        }
      } finally {
        if (!controller.signal.aborted) setIsPreviewLoading(false);
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [viewMode, splitPreview, markdownText]);

  if (!editor) return null;

  const currentFontSize = editor.getAttributes('textStyle').fontSize || "default";

  const toggleLink = () => {
    if (editor.isActive('link')) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const previousUrl = editor.getAttributes('link').href || '';
    const url = window.prompt('请输入跳转链接 (URL):', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    const safeUrl = /^https?:\/\//.test(url) ? url : `https://${url}`;
    editor.chain().focus().extendMarkRange('link').setLink({ href: safeUrl }).run();
  };

  const Btn = ({ onClick, active, children, title }: any) => (
    <button
      onClick={onClick}
      title={title}
      className={`p-2.5 rounded-xl transition-all duration-300 ease-out flex items-center justify-center 
        ${active ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/40 scale-110' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'}`}
    >
      {children}
    </button>
  );

  return (
    <div className="flex flex-col h-full w-full min-h-0 bg-transparent relative">
      <style dangerouslySetInnerHTML={{ __html: `
        .editor-content-area h1 { font-size: 3rem !important; font-weight: 950 !important; margin-bottom: 2rem !important; margin-top: 3rem !important; line-height: 1.1; color: inherit; } 
        .editor-content-area h2 { font-size: 2.2rem !important; font-weight: 800 !important; margin-bottom: 1.5rem !important; margin-top: 2rem !important; } 
        .editor-content-area h3 { font-size: 1.5rem !important; font-weight: 700 !important; margin-bottom: 1rem !important; } 
        .editor-content-area p { font-size: 1.15rem !important; line-height: 1.85 !important; } 
        .editor-content-area ul { list-style-type: disc !important; padding-left: 1.5rem !important; }
        .editor-content-area ol { list-style-type: decimal !important; padding-left: 1.5rem !important; }

        /* 🌟 表格基础样式：让粘贴/解析进来的 GFM 表格在编辑器里可见可编辑 */
        .editor-content-area table, .md-preview-area table { border-collapse: collapse; width: 100%; margin: 1.5rem 0; }
        .editor-content-area th, .editor-content-area td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; text-align: left; }
        .md-preview-area th, .md-preview-area td { border: 1px solid #cbd5e1; padding: 0.5rem 0.75rem; }
        .editor-content-area th, .md-preview-area th { background: rgba(99,102,241,0.08); font-weight: 700; }
        .dark .editor-content-area th, .dark .editor-content-area td, .dark .md-preview-area th, .dark .md-preview-area td { border-color: #475569; }
        .md-preview-area pre { background: #282c34; color: #abb2bf; padding: 1.25rem; border-radius: 1.25rem; overflow-x: auto; }
        .md-preview-area pre code { background: transparent !important; color: inherit !important; padding: 0 !important; }

        .editor-content-area s, .editor-content-area del { text-decoration-line: line-through !important; opacity: 0.6; }

        .editor-content-area blockquote {
          border-left: 4px solid #6366f1 !important;
          background-color: rgba(99, 102, 241, 0.05) !important;
          padding: 1rem 1.5rem !important;
          margin: 1.5rem 0 !important;
          border-radius: 0 1.25rem 1.25rem 0 !important;
          font-style: italic !important;
          color: #64748b !important;
        }
        .editor-content-area blockquote p {
          margin: 0 !important; 
          color: inherit !important;
        }
        .dark .editor-content-area blockquote {
          border-left-color: #818cf8 !important;
          background-color: rgba(129, 140, 248, 0.1) !important;
          color: #94a3b8 !important;
        }

        .editor-content-area pre code, .editor-content-area p code {
          font-family: ui-rounded, 'Quicksand', 'Nunito', 'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Source Code Pro', Menlo, Monaco, Consolas, monospace !important;
          font-variant-ligatures: contextual !important;
          font-weight: 500 !important;
          letter-spacing: 0.02em !important;
        }
        
        .editor-content-area p code {
           background-color: rgba(99, 102, 241, 0.1) !important; color: #6366f1 !important; padding: 0.2rem 0.4rem !important; border-radius: 0.5rem !important; font-size: 0.85em !important;
        }

        .editor-content-area pre code .hljs-comment, .editor-content-area pre code .hljs-quote { color: #5c6370; font-style: italic; }
        .editor-content-area pre code .hljs-doctag, .editor-content-area pre code .hljs-keyword, .editor-content-area pre code .hljs-formula { color: #c678dd; }
        .editor-content-area pre code .hljs-keyword.type_, .editor-content-area pre code .hljs-type { color: #c678dd; } 
        .editor-content-area pre code .hljs-section, .editor-content-area pre code .hljs-name, .editor-content-area pre code .hljs-selector-tag, .editor-content-area pre code .hljs-deletion, .editor-content-area pre code .hljs-subst { color: #e06c75; }
        .editor-content-area pre code .hljs-literal { color: #56b6c2; }
        .editor-content-area pre code .hljs-string, .editor-content-area pre code .hljs-regexp, .editor-content-area pre code .hljs-addition, .editor-content-area pre code .hljs-attribute, .editor-content-area pre code .hljs-meta-string { color: #98c379; }
        .editor-content-area pre code .hljs-built_in, .editor-content-area pre code .hljs-class .hljs-title, .editor-content-area pre code .hljs-title.class_ { color: #e6c07b; } 
        .editor-content-area pre code .hljs-attr, .editor-content-area pre code .hljs-variable, .editor-content-area pre code .hljs-template-variable, .editor-content-area pre code .hljs-selector-class, .editor-content-area pre code .hljs-selector-attr, .editor-content-area pre code .hljs-selector-pseudo, .editor-content-area pre code .hljs-number { color: #d19a66; }
        .editor-content-area pre code .hljs-symbol, .editor-content-area pre code .hljs-bullet, .editor-content-area pre code .hljs-link, .editor-content-area pre code .hljs-meta, .editor-content-area pre code .hljs-selector-id, .editor-content-area pre code .hljs-title, .editor-content-area pre code .hljs-title.function_ { color: #61aeee; } 
      `}} />

      <div className="shrink-0 px-12 pt-14 pb-4 flex items-center gap-4">
        <input
          type="text"
          value={title}
          onChange={(e) => !isTitleLocked && setTitle(e.target.value)}
          readOnly={isTitleLocked}
          placeholder="文章大标题..."
          className={`flex-1 text-5xl font-black bg-transparent border-none outline-none transition-all tracking-tighter 
            ${isTitleLocked ? 'text-slate-400 dark:text-slate-600 cursor-default select-none' : 'text-slate-900 dark:text-white placeholder:text-slate-200 dark:placeholder:text-slate-800'}
          `}
        />
        {isTitleLocked && (
          <div className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center gap-2 text-slate-400 border border-slate-200 dark:border-slate-700 animate-in fade-in slide-in-from-right duration-500">
            <Lock size={16} />
            <span className="text-[10px] font-black uppercase tracking-widest">System Locked</span>
          </div>
        )}

        {/* 🌟 富文本 / MD 源码 / 效果预览 视图切换 */}
        <div className="shrink-0 flex items-center gap-1 p-1 rounded-2xl bg-slate-200/60 dark:bg-slate-900/60 border border-white/40 dark:border-white/10 backdrop-blur-md">
          <button
            type="button"
            disabled={isConverting}
            onClick={() => handleViewModeChange('rich')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              viewMode === 'rich'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <FileText size={14} /> 富文本
          </button>
          <button
            type="button"
            disabled={isConverting}
            onClick={() => handleViewModeChange('markdown')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              viewMode === 'markdown'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <Code2 size={14} /> MD 源码
          </button>
          <button
            type="button"
            disabled={isConverting}
            onClick={() => handleViewModeChange('preview')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all ${
              viewMode === 'preview'
                ? 'bg-indigo-500 text-white shadow-md shadow-indigo-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-800/60'
            }`}
          >
            <Eye size={14} /> 效果预览
          </button>
        </div>
      </div>

      {viewMode === 'rich' && (
      <div className="shrink-0 px-8 py-2.5 border-y border-white/20 dark:border-white/10 flex flex-wrap items-center gap-1.5 bg-white/10 dark:bg-black/20 backdrop-blur-md z-50">
        <div className="flex items-center gap-1"><Btn onClick={() => editor.chain().focus().undo().run()}><Undo2 size={16}/></Btn><Btn onClick={() => editor.chain().focus().redo().run()}><Redo2 size={16}/></Btn><Btn onClick={() => editor.chain().focus().unsetAllMarks().run()}><RemoveFormatting size={16}/></Btn></div>
        <div className="w-px h-6 bg-slate-400/20 mx-1" />

        <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-xl px-2">
          <ChevronDown size={12} className="text-slate-400" />
          <select
            value={currentFontSize}
            onChange={(e) => {
              editor.chain().focus().setFontSize(e.target.value).run();
            }}
            className="bg-transparent text-[10px] font-black p-2 outline-none text-slate-700 dark:text-slate-300"
          >
            <option value="default" disabled>字号</option>
            {['14px', '16px', '18px', '20px', '24px', '32px', '48px'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <Btn onClick={() => editor.chain().focus().setParagraph().run()} active={editor.isActive('paragraph') && !editor.isActive('heading')} title="正文"><Type size={18}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="一级标题 (#)">
            <div className="flex items-center gap-1 font-black"><Heading1 size={16}/><span className="text-[10px] opacity-60">#</span></div>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="二级标题 (##)">
            <div className="flex items-center gap-1 font-black"><Heading2 size={16}/><span className="text-[10px] opacity-60">##</span></div>
          </Btn>
          <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="三级标题 (###)">
            <div className="flex items-center gap-1 font-black"><Heading3 size={16}/><span className="text-[10px] opacity-60">###</span></div>
          </Btn>
        </div>

        <div className="w-px h-6 bg-slate-400/20 mx-1" />
        <div className="flex items-center gap-1">
          <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')}><Bold size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')}><Italic size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')}><UnderlineIcon size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')}><Strikethrough size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')}><Code2 size={16}/></Btn>
        </div>
        <div className="w-px h-6 bg-slate-400/20 mx-1" />
        <div className="flex items-center gap-1"><Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })}><AlignLeft size={16}/></Btn><Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })}><AlignCenter size={16}/></Btn><Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })}><AlignRight size={16}/></Btn></div>
        <div className="w-px h-6 bg-slate-400/20 mx-1" />
        <div className="flex items-center gap-1"><Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')}><List size={16}/></Btn><Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')}><ListOrdered size={16}/></Btn><Btn onClick={() => editor.chain().focus().toggleTaskList().run()} active={editor.isActive('taskList')}><ListTodo size={16}/></Btn><Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')}><Quote size={16}/></Btn></div>
        <div className="w-px h-6 bg-slate-400/20 mx-1" />

        <div className="flex items-center gap-1">
          <Btn onClick={() => editor.chain().focus().toggleSuperscript().run()} active={editor.isActive('superscript')}><SupIcon size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().toggleSubscript().run()} active={editor.isActive('subscript')}><SubIcon size={16}/></Btn>
          <Btn onClick={toggleLink} active={editor.isActive('link')}><Link2 size={16}/></Btn>
          <Btn onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} active={editor.isActive('table')} title="插入 3×3 表格"><TableIcon size={16}/></Btn>
          <Btn onClick={onOpenImageTool} title="插入图片"><ImageIcon size={16} className="text-indigo-500"/></Btn>
        </div>

        {editor.isActive('table') && (
          <div className="flex flex-wrap items-center gap-1 ml-2 bg-indigo-500/10 p-1 px-2.5 rounded-2xl border border-indigo-500/25 border-dashed">
            <button type="button" onClick={() => editor.chain().focus().addRowBefore().run()} className="px-2 py-1 text-[10px] font-bold hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">+上行</button>
            <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} className="px-2 py-1 text-[10px] font-bold hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">+下行</button>
            <button type="button" onClick={() => editor.chain().focus().deleteRow().run()} className="px-2 py-1 text-[10px] font-bold text-rose-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">删行</button>
            <span className="w-px h-3.5 bg-indigo-500/25 mx-0.5" />
            <button type="button" onClick={() => editor.chain().focus().addColumnBefore().run()} className="px-2 py-1 text-[10px] font-bold hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">+左列</button>
            <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} className="px-2 py-1 text-[10px] font-bold hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">+右列</button>
            <button type="button" onClick={() => editor.chain().focus().deleteColumn().run()} className="px-2 py-1 text-[10px] font-bold text-rose-500 hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">删列</button>
            <span className="w-px h-3.5 bg-indigo-500/25 mx-0.5" />
            <button type="button" onClick={() => editor.chain().focus().toggleHeaderRow().run()} className="px-2 py-1 text-[10px] font-bold hover:bg-white dark:hover:bg-slate-800 rounded-lg transition-all">表头</button>
            <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="px-2 py-1 text-[10px] font-bold text-rose-600 hover:bg-rose-500 hover:text-white rounded-lg transition-all flex items-center gap-0.5"><Trash2 size={11}/>删表</button>
          </div>
        )}

        {editor.isActive('image') && <div className="flex items-center gap-1 ml-4 bg-indigo-500/10 p-1 px-3 rounded-2xl border border-indigo-500/20 border-dashed animate-in slide-in-from-left">{['25%', '50%', '75%', '100%'].map(s => <button key={s} onClick={() => editor.chain().focus().updateAttributes('image', { width: s }).run()} className="px-2 py-1 text-[9px] font-bold hover:bg-white rounded-lg transition-all">{s}</button>)}</div>}
        <div className="flex-1" />
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1.5 px-3 rounded-2xl border border-white/10 shadow-inner">
              <Palette size={14} className="text-slate-400 mr-2" />
              <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                {textColors.map(c => <button key={c} onClick={() => editor.chain().focus().setColor(c).run()} onContextMenu={(e) => { e.preventDefault(); setTextColors(prev => prev.filter(col => col !== c)); }} className="w-4 h-4 rounded-full border border-white/40 hover:scale-125 transition-all shadow-sm" style={{ backgroundColor: c }} />)}
              </div>
              <button onClick={() => { setShowTextPicker(true); setShowHighlightPicker(false); }} className="w-8 h-8 rounded-xl bg-white dark:bg-slate-800 shadow-xl flex items-center justify-center border border-indigo-500/30 ml-1">
                <Pipette size={14} className="text-indigo-500" />
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 p-1.5 px-3 rounded-2xl border border-white/10 shadow-inner">
              <Highlighter size={14} className="text-slate-400 mr-2" />
              <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                {highlightColors.map(c => <button key={c} onClick={() => editor.chain().focus().setHighlight({ color: c }).run()} onContextMenu={(e) => { e.preventDefault(); setHighlightColors(prev => prev.filter(col => col !== c)); }} className="w-4 h-4 rounded-md border border-white/40 hover:scale-125 transition-all shadow-sm" style={{ backgroundColor: c }} />)}
              </div>
              <button onClick={() => { setShowHighlightPicker(true); setShowTextPicker(false); }} className="w-8 h-8 rounded-xl bg-yellow-400 shadow-xl flex items-center justify-center border border-white/20 ml-1">
                <Highlighter size={14} className="text-white" />
              </button>
            </div>
          </div>
        </div>
      </div>
      )}

      {viewMode === 'markdown' && (
        <div className="shrink-0 px-8 py-2.5 border-y border-white/20 dark:border-white/10 flex flex-wrap items-center gap-2 bg-white/10 dark:bg-black/20 backdrop-blur-md z-50">
          <button
            type="button"
            onClick={() => insertAtMarkdownCursor(GFM_TABLE_TEMPLATE)}
            className="px-3 py-1.5 rounded-xl bg-white/60 dark:bg-slate-800/70 hover:bg-indigo-500 hover:text-white text-slate-700 dark:text-slate-200 text-xs font-black flex items-center gap-1.5 transition-all border border-white/40 dark:border-white/10"
          >
            <TableIcon size={14} /> 插入 GFM 表格
          </button>
          <button
            type="button"
            onClick={onOpenImageTool}
            className="px-3 py-1.5 rounded-xl bg-white/60 dark:bg-slate-800/70 hover:bg-indigo-500 hover:text-white text-slate-700 dark:text-slate-200 text-xs font-black flex items-center gap-1.5 transition-all border border-white/40 dark:border-white/10"
          >
            <ImageIcon size={14} className="text-indigo-500" /> 插入图片
          </button>
          <button
            type="button"
            onClick={() => setSplitPreview(v => !v)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border ${
              splitPreview
                ? 'bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-500/30'
                : 'bg-white/60 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-white/40 dark:border-white/10 hover:bg-white'
            }`}
          >
            <Columns2 size={14} /> {splitPreview ? '关闭分栏预览' : '开启分栏预览'}
          </button>
          <div className="flex-1" />
          <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
            MD 源码直出模式 · 保存与发布保留表格对齐与原格式
          </span>
        </div>
      )}

      {viewMode === 'preview' && (
        <div className="shrink-0 px-8 py-2.5 border-y border-white/20 dark:border-white/10 flex items-center justify-between bg-white/10 dark:bg-black/20 backdrop-blur-md z-50">
          <span className="text-xs font-black text-slate-600 dark:text-slate-300">
            实时网页渲染预览（与展示站共用 renderMarkdown 引擎：GFM 表格 / KaTeX / 代码高亮 / 中文标点加粗）
          </span>
          {isPreviewLoading && <span className="text-[11px] font-bold text-indigo-500">渲染中…</span>}
        </div>
      )}

      {/* 将弹窗从 Toolbar 结构中抽离出来，独立于 Flex 布局之外！ */}
      {showTextPicker && <CustomColorPicker activeColor="#6366F1" recentColors={textColors} onClose={() => setShowTextPicker(false)} onSelect={(c: string) => editor.chain().focus().setColor(c).run()} onConfirm={(c: string) => { if(!textColors.includes(c)) setTextColors(p => [c, ...p].slice(0, 6)); setShowTextPicker(false); }} />}
      {showHighlightPicker && <CustomColorPicker activeColor="#FEF08A" recentColors={highlightColors} onClose={() => setShowHighlightPicker(false)} onSelect={(c: string) => editor.chain().focus().setHighlight({ color: c }).run()} onConfirm={(c: string) => { if(!highlightColors.includes(c)) setHighlightColors(p => [c, ...p].slice(0, 6)); setShowHighlightPicker(false); }} />}

      {viewMode === 'rich' && (
        <div className="flex-1 overflow-y-auto px-12 py-12 custom-scrollbar"><EditorContent editor={editor} /></div>
      )}

      {viewMode === 'markdown' && (
        <div className={`flex-1 min-h-0 flex ${splitPreview ? 'flex-row divide-x divide-slate-200/60 dark:divide-white/10' : 'flex-col'}`}>
          <div className={`${splitPreview ? 'w-1/2' : 'w-full'} h-full flex flex-col min-h-0`}>
            <textarea
              ref={mdTextareaRef}
              value={markdownText}
              onChange={(e) => {
                setMarkdownText(e.target.value);
                mdDirtyRef.current = true;
                hasRawMdRef.current = true;
                if (onChange) onChange();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Tab') {
                  e.preventDefault();
                  insertAtMarkdownCursor('  ');
                }
              }}
              spellCheck={false}
              placeholder="在此直接编写或调整 Markdown 原文（支持 GFM 表格 | :--- | :---: | ---: |、$公式$、代码块）..."
              className="flex-1 w-full h-full resize-none bg-transparent px-10 py-8 font-mono text-sm leading-7 text-slate-800 dark:text-slate-100 outline-none custom-scrollbar"
            />
          </div>
          {splitPreview && (
            <div className="w-1/2 h-full overflow-y-auto px-10 py-8 custom-scrollbar">
              <div
                className="md-preview-area prose prose-slate dark:prose-invert prose-lg max-w-none font-serif leading-relaxed"
                dangerouslySetInnerHTML={{ __html: previewHtml || '<p class="text-slate-400">暂无内容</p>' }}
              />
            </div>
          )}
        </div>
      )}

      {viewMode === 'preview' && (
        <div className="flex-1 overflow-y-auto px-12 py-12 custom-scrollbar">
          <div
            className="md-preview-area prose prose-slate dark:prose-invert prose-lg max-w-none font-serif leading-relaxed"
            dangerouslySetInnerHTML={{ __html: previewHtml || '<p class="text-slate-400">暂无内容</p>' }}
          />
        </div>
      )}
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';
export default RichTextEditor;