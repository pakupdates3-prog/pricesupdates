'use client'

import * as React from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import LinkExtension from '@tiptap/extension-link'
import ImageExtension from '@tiptap/extension-image'
import TableExtension from '@tiptap/extension-table'
import TableRowExtension from '@tiptap/extension-table-row'
import TableCellExtension from '@tiptap/extension-table-cell'
import TableHeaderExtension from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import UnderlineExtension from '@tiptap/extension-underline'
import TextAlignExtension from '@tiptap/extension-text-align'
import SubscriptExtension from '@tiptap/extension-subscript'
import SuperscriptExtension from '@tiptap/extension-superscript'
import CharacterCountExtension from '@tiptap/extension-character-count'
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Subscript as SubscriptIcon,
  Superscript as SuperscriptIcon,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Pilcrow,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Table as TableIcon,
  Link as LinkIcon,
  Unlink,
  Image as ImageIcon,
  Code,
  DollarSign,
  Undo,
  Redo,
  Eye,
  Code2,
  Maximize2,
  Minimize2,
  Minus,
  Youtube,
  Eraser,
  Info,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Rows,
  Columns,
  Trash2,
  Smartphone,
  Laptop,
  Car,
  Bike,
  Sun,
  Battery,
  Utensils,
  Hotel,
  Droplets,
  HelpCircle,
} from 'lucide-react'
import { EDITOR_TEMPLATES } from './editor-templates'
import { LayoutAttributes, LayoutBlock, LayoutTextBlock, LayoutSpan, LayoutSummary, LayoutInline, StyleBlock, RawHtmlBlock, lostTags } from './layout-extensions'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn, estimateReadingTime } from '@/lib/utils'

/**
 * Articles generated from category templates (and pasted designed pages) contain
 * <style> blocks, <section>/<div class="..."> wrappers and inline styles. The visual
 * (Tiptap) editor cannot represent these and silently deletes them, which destroys the
 * layout on save. Such content is edited in the HTML editor with a safe live preview.
 */
export function hasDesignedLayout(html: string): boolean {
  if (!html) return false
  return /<style[\s>]|<(section|article|aside|figure|iframe|svg|form)[\s>]|<div[^>]*\b(class|style)\s*=/i.test(html)
}

type ViewMode = 'visual' | 'code' | 'preview'

interface TiptapEditorProps {
  value: string
  onChange: (content: string) => void
  placeholder?: string
  className?: string
}

/**
 * Edits an article exactly as it is displayed (the browser keeps every tag, class, style and block).
 * Used for articles whose design the rich-text editor cannot represent, so editing is never blocked.
 */
function DirectEditor({ html, onHtml }: { html: string; onHtml: (h: string) => void }) {
  const ref = React.useRef<HTMLIFrameElement>(null)
  const onHtmlRef = React.useRef(onHtml)
  onHtmlRef.current = onHtml
  const doc = React.useMemo(
    () =>
      `<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>body{margin:0;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;outline:none}</style></head><body>${html}</body></html>`,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [html]
  )

  const onLoad = () => {
    const d = ref.current?.contentDocument
    if (!d || !d.body) return
    d.body.contentEditable = 'true'
    d.body.addEventListener('input', () => onHtmlRef.current(d.body.innerHTML))
    d.addEventListener('click', (e) => {
      if ((e.target as HTMLElement | null)?.closest?.('a')) e.preventDefault()
    })
  }

  const run = (cmd: string, arg?: string) => {
    const d = ref.current?.contentDocument
    if (!d) return
    ref.current?.contentWindow?.focus()
    d.execCommand(cmd, false, arg)
    onHtmlRef.current(d.body.innerHTML)
  }

  const Btn = ({ label, onClick, title }: { label: string; onClick: () => void; title: string }) => (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className="px-2 py-1 rounded text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
    >
      {label}
    </button>
  )

  return (
    <div>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 px-2 py-1">
        <Btn label="B" title="Bold" onClick={() => run('bold')} />
        <Btn label="I" title="Italic" onClick={() => run('italic')} />
        <Btn label="U" title="Underline" onClick={() => run('underline')} />
        <Btn label="H2" title="Heading 2" onClick={() => run('formatBlock', 'h2')} />
        <Btn label="H3" title="Heading 3" onClick={() => run('formatBlock', 'h3')} />
        <Btn label="P" title="Paragraph" onClick={() => run('formatBlock', 'p')} />
        <Btn
          label="Link"
          title="Add link to the selected text"
          onClick={() => {
            const url = window.prompt('Link URL:')
            if (url) run('createLink', url)
          }}
        />
        <Btn label="Unlink" title="Remove link" onClick={() => run('unlink')} />
        <Btn label="Undo" title="Undo" onClick={() => run('undo')} />
        <Btn label="Redo" title="Redo" onClick={() => run('redo')} />
      </div>
      <iframe
        ref={ref}
        title="Article editor"
        sandbox="allow-same-origin"
        srcDoc={doc}
        onLoad={onLoad}
        className="block w-full h-[70vh] min-h-[420px] bg-white border-0"
      />
    </div>
  )
}

export function TiptapEditor({
  value,
  onChange,
  placeholder = 'Write your article, review, or price intelligence guide here…',
  className,
}: TiptapEditorProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>('visual')
  // Set only if the visual editor cannot keep some tags of this article (then it stays protected)
  const [designed, setDesigned] = React.useState(false)
  const [lost, setLost] = React.useState<string[]>([])
  const [codeValue, setCodeValue] = React.useState(value || '')
  // html the direct (on-page) editor was opened with; it must not change while the user types
  const [directHtml, setDirectHtml] = React.useState(value || '')
  const lastEmitted = React.useRef<string | null>(null)
  const emit = (html: string) => {
    lastEmitted.current = html
    setCodeValue(html)
    onChange(html)
  }
  const [isFullscreen, setIsFullscreen] = React.useState(false)

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        horizontalRule: false,
      }),
      LayoutAttributes,
      LayoutBlock,
      LayoutTextBlock,
      LayoutSpan,
      LayoutSummary,
      LayoutInline,
      StyleBlock,
      RawHtmlBlock,
      UnderlineExtension,
      SubscriptExtension,
      SuperscriptExtension,
      CharacterCountExtension,
      TextAlignExtension.configure({
        types: ['heading', 'paragraph'],
      }),
      LinkExtension.configure({
        openOnClick: false,
        // no forced class/target: they would restyle the buttons and menus of designed articles
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: null,
        },
      }),
      ImageExtension.configure({
        allowBase64: true,
        HTMLAttributes: {
          class: 'rounded-xl border border-border my-4 max-h-[550px] w-auto mx-auto object-cover shadow-sm',
        },
      }),
      TableExtension.configure({
        resizable: false, // resize handles inject <colgroup> widths that squash template tables
        HTMLAttributes: {
          class: 'w-full my-4 border-collapse border border-border text-sm rounded-lg overflow-hidden',
        },
      }),
      TableRowExtension,
      TableHeaderExtension.configure({
        HTMLAttributes: {
          class: 'bg-muted p-2.5 border border-border font-bold text-left text-foreground',
        },
      }),
      TableCellExtension.configure({
        HTMLAttributes: {
          class: 'p-2.5 border border-border text-muted-foreground',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'prose dark:prose-invert max-w-none min-h-[420px] p-5 focus:outline-none focus:ring-0 leading-relaxed text-sm',
      },
    },
    onUpdate: ({ editor }) => {
      emit(editor.getHTML())
    },
  })

  // Synchronize when value changes from outside (import, AI generator, loading another article)
  React.useEffect(() => {
    if (!editor) return
    if (value === lastEmitted.current) return // our own change
    lastEmitted.current = value
    editor.commands.setContent(value)
    setCodeValue(value)
    // Tags the rich editor cannot keep are never deleted: that article is edited directly on the page instead
    const missing = lostTags(value, editor.getHTML())
    setLost(missing)
    setDesigned(missing.length > 0)
    setDirectHtml(value)
  }, [value, editor])

  // Handle switching between Visual and Code mode
  const handleToggleMode = (mode: ViewMode) => {
    if (mode === 'preview') {
      setViewMode('preview')
      return
    }
    if (mode === 'visual') {
      if (viewMode === 'code' || viewMode === 'preview') {
        const probe = editor ? editor : null
        if (probe) {
          probe.commands.setContent(codeValue)
          const missing = lostTags(codeValue, probe.getHTML())
          setLost(missing)
          setDesigned(missing.length > 0)
        }
        setDirectHtml(codeValue)
      }
    } else if (mode === 'code' && viewMode === 'visual' && !designed) {
      if (editor) setCodeValue(editor.getHTML())
    }
    setViewMode(mode)
  }

  // Handle manual code editor change
  const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    emit(e.target.value)
  }

  if (!editor) {
    return (
      <div className="min-h-[420px] w-full rounded-md border border-input bg-background p-6 text-sm text-muted-foreground animate-pulse flex items-center justify-center">
        Loading Rich Text &amp; Code Editor…
      </div>
    )
  }

  // Media & Formatting Helpers
  const addImage = () => {
    const url = window.prompt('Enter image URL (HTTPS):')
    if (url) {
      const alt = window.prompt('Enter image alt description (for SEO):', '') || ''
      editor.chain().focus().setImage({ src: url, alt }).run()
    }
  }

  const embedYouTube = () => {
    const url = window.prompt('Enter YouTube Video URL or ID:')
    if (!url) return

    let videoId = ''
    try {
      const parsed = new URL(url)
      if (parsed.hostname.includes('youtu.be')) {
        videoId = parsed.pathname.slice(1).split('?')[0]
      } else if (parsed.pathname.includes('/shorts/')) {
        videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0]
      } else {
        videoId = parsed.searchParams.get('v') || ''
      }
    } catch {
      videoId = url.trim()
    }

    if (videoId) {
      const iframeHtml = `
        <div class="video-container my-6 aspect-video w-full max-w-2xl mx-auto rounded-xl overflow-hidden shadow-md">
          <iframe 
            src="https://www.youtube-nocookie.com/embed/${videoId}" 
            title="YouTube video player" 
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen 
            class="w-full h-full"
          ></iframe>
        </div>
      `
      editor.chain().focus().insertContent(iframeHtml).run()
    }
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('Enter web URL:', previousUrl || 'https://')
    if (url === null) return
    if (url === '' || url === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url, target: url.startsWith('#') ? null : '_blank' }).run()
  }

  // Pre-built Category Templates Insert
  const insertTemplate = (templateId: string) => {
    const t = EDITOR_TEMPLATES.find((tpl) => tpl.id === templateId)
    if (t?.html) {
      editor.chain().focus().insertContent(t.html).run()
    }
  }

  // Callout & Alert Box Inserts
  const insertCallout = (type: 'price' | 'info' | 'warning' | 'success' | 'proscons' | 'specstable') => {
    let html = ''
    if (type === 'price') {
      html = `
        <div class="my-5 p-4 rounded-xl border-l-4 border-amber-500 bg-amber-500/10 text-slate-800 dark:text-slate-200">
          <p class="font-bold text-amber-700 dark:text-amber-400 text-sm mb-1">⚠️ Price Intelligence &amp; Verification Note:</p>
          <p class="text-sm">Retail rates, promotional discounts, and availability vary across local markets. Always verify warranty terms and official packaging prior to purchase.</p>
        </div>
      `
    } else if (type === 'info') {
      html = `
        <div class="my-5 p-4 rounded-xl border-l-4 border-blue-500 bg-blue-500/10 text-slate-800 dark:text-slate-200">
          <p class="font-bold text-blue-700 dark:text-blue-400 text-sm mb-1">💡 Pro Buying Tip:</p>
          <p class="text-sm">Consider purchasing during seasonal sales or bundle promotions to secure the best value for your budget.</p>
        </div>
      `
    } else if (type === 'warning') {
      html = `
        <div class="my-5 p-4 rounded-xl border-l-4 border-rose-500 bg-rose-500/10 text-slate-800 dark:text-slate-200">
          <p class="font-bold text-rose-700 dark:text-rose-400 text-sm mb-1">🛑 Market Warning:</p>
          <p class="text-sm">Beware of counterfeit units or non-PTA/unregistered variants sold without official brand warranty.</p>
        </div>
      `
    } else if (type === 'success') {
      html = `
        <div class="my-5 p-4 rounded-xl border-l-4 border-emerald-500 bg-emerald-500/10 text-slate-800 dark:text-slate-200">
          <p class="font-bold text-emerald-700 dark:text-emerald-400 text-sm mb-1">✅ Recommended Verdict:</p>
          <p class="text-sm">Based on benchmark testing and market consensus, this model offers outstanding performance in its price segment.</p>
        </div>
      `
    } else if (type === 'proscons') {
      html = `
        <div class="my-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
            <h4 class="font-bold text-emerald-600 dark:text-emerald-400 text-sm mb-2">👍 Key Strengths (Pros)</h4>
            <ul class="text-xs space-y-1 text-slate-700 dark:text-slate-300">
              <li>• Excellent build quality and sleek design</li>
              <li>• Impressive battery endurance and fast charging</li>
              <li>• Crisp, bright display suitable for sunlight usage</li>
            </ul>
          </div>
          <div class="p-4 rounded-xl border border-rose-500/30 bg-rose-500/10">
            <h4 class="font-bold text-rose-600 dark:text-rose-400 text-sm mb-2">👎 Considerations (Cons)</h4>
            <ul class="text-xs space-y-1 text-slate-700 dark:text-slate-300">
              <li>• Premium pricing compared to older predecessor</li>
              <li>• Charger or accessories may be sold separately</li>
            </ul>
          </div>
        </div>
      `
    } else if (type === 'specstable') {
      html = `
        <table class="w-full my-5 border-collapse border border-border text-sm rounded-lg overflow-hidden">
          <thead>
            <tr class="bg-muted">
              <th class="p-2.5 border border-border font-bold text-left">Specification Parameter</th>
              <th class="p-2.5 border border-border font-bold text-left">Official Technical Rating</th>
            </tr>
          </thead>
          <tbody>
            <tr><td class="p-2.5 border border-border font-semibold">Processor / Chipset</td><td class="p-2.5 border border-border">Octa-Core High Efficiency</td></tr>
            <tr><td class="p-2.5 border border-border font-semibold">RAM &amp; Storage</td><td class="p-2.5 border border-border">8GB RAM / 256GB Storage</td></tr>
            <tr><td class="p-2.5 border border-border font-semibold">Display &amp; Refresh Rate</td><td class="p-2.5 border border-border">6.7-inch AMOLED, 120Hz</td></tr>
            <tr><td class="p-2.5 border border-border font-semibold">Battery &amp; Charging</td><td class="p-2.5 border border-border">5,000 mAh, 67W Fast Charging</td></tr>
            <tr><td class="p-2.5 border border-border font-semibold">Official Warranty</td><td class="p-2.5 border border-border">1 Year Brand Official Warranty</td></tr>
          </tbody>
        </table>
      `
    }
    editor.chain().focus().insertContent(html).run()
  }

  // Stats calculation
  const textContent = designed
    ? codeValue.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ')
    : editor.getText()
  const wordCount = textContent.trim().split(/\s+/).filter(Boolean).length
  const charCount = textContent.length
  const readingTime = estimateReadingTime(textContent)

  // Current active block label
  const getActiveBlockLabel = () => {
    if (editor.isActive('heading', { level: 1 })) return 'H1'
    if (editor.isActive('heading', { level: 2 })) return 'H2'
    if (editor.isActive('heading', { level: 3 })) return 'H3'
    if (editor.isActive('heading', { level: 4 })) return 'H4'
    return 'Paragraph'
  }

  return (
    <div
      className={cn(
        'rounded-xl border border-input bg-card shadow-sm transition-all',
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none border-none flex flex-col bg-background p-4 md:p-6'
          : 'relative overflow-hidden',
        className
      )}
    >
      {/* Top Header Bar: Visual vs Code Switcher + Fullscreen */}
      <div className="flex items-center justify-between border-b border-border bg-muted/60 px-3 py-2">
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={() => handleToggleMode('visual')}
            className={cn(
              'flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              viewMode === 'visual'
                ? 'bg-background text-primary shadow-sm border border-border/80'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Visual WYSIWYG</span>
          </button>

          {designed && (
            <button
              type="button"
              onClick={() => handleToggleMode('preview')}
              className={cn(
                'flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
                viewMode === 'preview'
                  ? 'bg-background text-primary shadow-sm border border-border/80'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Live Preview</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleToggleMode('code')}
            className={cn(
              'flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all',
              viewMode === 'code'
                ? 'bg-background text-primary shadow-sm border border-border/80'
                : 'text-muted-foreground hover:text-foreground hover:bg-muted'
            )}
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Code / HTML Editor</span>
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <span className="hidden sm:inline text-[11px] text-muted-foreground font-mono">
            {wordCount} words · ~{readingTime} min
          </span>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Main Toolbar (Visible in Visual Mode) */}
      {viewMode === 'visual' && !designed && (
        <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/30 p-2">
          {/* Headings Dropdown: Paragraph, H1, H2, H3, H4 */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="h-8 px-2.5 text-xs font-bold gap-1 border-border bg-background"
                title="Format Block Type"
              >
                <Pilcrow className="h-3.5 w-3.5 text-primary" />
                <span>{getActiveBlockLabel()}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-44">
              <DropdownMenuLabel className="text-xs">Headings &amp; Text</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => editor.chain().focus().setParagraph().run()}
                className={editor.isActive('paragraph') ? 'bg-accent font-bold text-primary' : ''}
              >
                <Pilcrow className="h-4 w-4 mr-2" /> Paragraph (Normal)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={editor.isActive('heading', { level: 1 }) ? 'bg-accent font-bold text-primary' : ''}
              >
                <Heading1 className="h-4 w-4 mr-2" /> Heading 1 (H1)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={editor.isActive('heading', { level: 2 }) ? 'bg-accent font-bold text-primary' : ''}
              >
                <Heading2 className="h-4 w-4 mr-2" /> Heading 2 (H2)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                className={editor.isActive('heading', { level: 3 }) ? 'bg-accent font-bold text-primary' : ''}
              >
                <Heading3 className="h-4 w-4 mr-2" /> Heading 3 (H3)
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
                className={editor.isActive('heading', { level: 4 }) ? 'bg-accent font-bold text-primary' : ''}
              >
                <Heading4 className="h-4 w-4 mr-2" /> Heading 4 (H4)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Quick H1-H4 Buttons */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
            className={cn('h-8 w-8 p-0', editor.isActive('heading', { level: 1 }) && 'bg-primary/20 text-primary font-bold')}
            title="Heading 1"
          >
            <Heading1 className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
            className={cn('h-8 w-8 p-0', editor.isActive('heading', { level: 2 }) && 'bg-primary/20 text-primary font-bold')}
            title="Heading 2"
          >
            <Heading2 className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
            className={cn('h-8 w-8 p-0', editor.isActive('heading', { level: 3 }) && 'bg-primary/20 text-primary font-bold')}
            title="Heading 3"
          >
            <Heading3 className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
            className={cn('h-8 w-8 p-0', editor.isActive('heading', { level: 4 }) && 'bg-primary/20 text-primary font-bold')}
            title="Heading 4"
          >
            <Heading4 className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Text Formatting: Bold, Italic, Underline, Strike, Code, Sub, Sup */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('bold') && 'bg-accent text-accent-foreground font-bold')}
            title="Bold (Ctrl+B)"
          >
            <Bold className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('italic') && 'bg-accent text-accent-foreground font-bold')}
            title="Italic (Ctrl+I)"
          >
            <Italic className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleUnderline().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('underline') && 'bg-accent text-accent-foreground font-bold')}
            title="Underline (Ctrl+U)"
          >
            <UnderlineIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleStrike().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('strike') && 'bg-accent text-accent-foreground font-bold')}
            title="Strikethrough"
          >
            <Strikethrough className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleSubscript().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('subscript') && 'bg-accent text-accent-foreground font-bold')}
            title="Subscript (e.g. H₂O)"
          >
            <SubscriptIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleSuperscript().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('superscript') && 'bg-accent text-accent-foreground font-bold')}
            title="Superscript (e.g. m²)"
          >
            <SuperscriptIcon className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleCode().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('code') && 'bg-accent text-accent-foreground font-bold')}
            title="Inline Code"
          >
            <Code className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
            title="Clear Formatting"
          >
            <Eraser className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Alignment Controls */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().setTextAlign('left').run()}
            className={cn('h-8 w-8 p-0', editor.isActive({ textAlign: 'left' }) && 'bg-accent text-accent-foreground font-bold')}
            title="Align Left"
          >
            <AlignLeft className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().setTextAlign('center').run()}
            className={cn('h-8 w-8 p-0', editor.isActive({ textAlign: 'center' }) && 'bg-accent text-accent-foreground font-bold')}
            title="Align Center"
          >
            <AlignCenter className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().setTextAlign('right').run()}
            className={cn('h-8 w-8 p-0', editor.isActive({ textAlign: 'right' }) && 'bg-accent text-accent-foreground font-bold')}
            title="Align Right"
          >
            <AlignRight className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().setTextAlign('justify').run()}
            className={cn('h-8 w-8 p-0', editor.isActive({ textAlign: 'justify' }) && 'bg-accent text-accent-foreground font-bold')}
            title="Justify"
          >
            <AlignJustify className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Lists & Quotes */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('bulletList') && 'bg-accent text-accent-foreground font-bold')}
            title="Bullet List"
          >
            <List className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('orderedList') && 'bg-accent text-accent-foreground font-bold')}
            title="Numbered List"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
            className={cn('h-8 w-8 p-0', editor.isActive('blockquote') && 'bg-accent text-accent-foreground font-bold')}
            title="Blockquote"
          >
            <Quote className="h-4 w-4" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
            className="h-8 w-8 p-0"
            title="Horizontal Divider"
          >
            <Minus className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Links & Media */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={setLink}
            className={cn('h-8 w-8 p-0', editor.isActive('link') && 'bg-accent text-primary')}
            title="Insert / Edit Link"
          >
            <LinkIcon className="h-4 w-4" />
          </Button>

          {editor.isActive('link') && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => editor.chain().focus().unsetLink().run()}
              className="h-8 w-8 p-0 text-rose-500 hover:text-rose-600"
              title="Remove Link"
            >
              <Unlink className="h-4 w-4" />
            </Button>
          )}

          <Button type="button" variant="ghost" size="xs" onClick={addImage} className="h-8 w-8 p-0" title="Insert Image">
            <ImageIcon className="h-4 w-4" />
          </Button>

          <Button type="button" variant="ghost" size="xs" onClick={embedYouTube} className="h-8 w-8 p-0 text-red-500" title="Embed YouTube Video">
            <Youtube className="h-4 w-4" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Table Management Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                className={cn('h-8 px-2 text-xs gap-1', editor.isActive('table') && 'bg-accent text-primary font-bold')}
                title="Table Operations"
              >
                <TableIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Table</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48 text-xs">
              <DropdownMenuLabel>Table Controls</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
                <TableIcon className="h-3.5 w-3.5 mr-2 text-primary" /> Insert 3×3 Table
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => editor.chain().focus().addRowBefore().run()} disabled={!editor.can().addRowBefore()}>
                <Rows className="h-3.5 w-3.5 mr-2" /> Add Row Above
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().addRowAfter().run()} disabled={!editor.can().addRowAfter()}>
                <Rows className="h-3.5 w-3.5 mr-2" /> Add Row Below
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().deleteRow().run()} disabled={!editor.can().deleteRow()}>
                <Trash2 className="h-3.5 w-3.5 mr-2 text-rose-500" /> Delete Row
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => editor.chain().focus().addColumnBefore().run()} disabled={!editor.can().addColumnBefore()}>
                <Columns className="h-3.5 w-3.5 mr-2" /> Add Column Left
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().addColumnAfter().run()} disabled={!editor.can().addColumnAfter()}>
                <Columns className="h-3.5 w-3.5 mr-2" /> Add Column Right
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => editor.chain().focus().deleteColumn().run()} disabled={!editor.can().deleteColumn()}>
                <Trash2 className="h-3.5 w-3.5 mr-2 text-rose-500" /> Delete Column
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => editor.chain().focus().deleteTable().run()} disabled={!editor.can().deleteTable()}>
                <Trash2 className="h-3.5 w-3.5 mr-2 text-rose-600 font-bold" /> Delete Entire Table
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Rich Category Templates & Callouts Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="xs"
                className="h-8 px-2.5 text-xs gap-1.5 border-primary/40 bg-primary/10 text-primary font-bold ml-auto shadow-sm"
                title="Insert Pre-built Rich Templates & Components"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Rich Templates</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 max-h-[500px] overflow-y-auto text-xs p-1.5 shadow-xl">
              <DropdownMenuLabel className="font-bold text-foreground flex items-center gap-1.5 text-xs py-1">
                <span>📦 Product Specs &amp; Price Templates</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => insertTemplate('mobile-specs')} className="py-2 cursor-pointer">
                <Smartphone className="h-4 w-4 mr-2 text-blue-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Mobile Phone Specs &amp; Prices</span>
                  <span className="text-[10px] text-muted-foreground">Full specs matrix + Pakistan PTA price breakdown</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('laptop-specs')} className="py-2 cursor-pointer">
                <Laptop className="h-4 w-4 mr-2 text-indigo-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Laptop &amp; MacBook Specs</span>
                  <span className="text-[10px] text-muted-foreground">CPU, GPU, DDR5 RAM, SSD, 165Hz Display &amp; Ports</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('car-specs')} className="py-2 cursor-pointer">
                <Car className="h-4 w-4 mr-2 text-emerald-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Cars &amp; Automobiles Price Card</span>
                  <span className="text-[10px] text-muted-foreground">Engine cc, variants, ex-factory &amp; on-road estimates</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('bike-specs')} className="py-2 cursor-pointer">
                <Bike className="h-4 w-4 mr-2 text-amber-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Bikes &amp; Motorcycles Specs</span>
                  <span className="text-[10px] text-muted-foreground">Displacement, fuel economy (km/l), showroom rate</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('solar-specs')} className="py-2 cursor-pointer">
                <Sun className="h-4 w-4 mr-2 text-yellow-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Solar Panels &amp; Inverters Rate Card</span>
                  <span className="text-[10px] text-muted-foreground">Tier-1 N-Type, Bifacial rates/watt, hybrid inverters</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('battery-specs')} className="py-2 cursor-pointer">
                <Battery className="h-4 w-4 mr-2 text-orange-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Batteries (UPS, Tubular &amp; Solar)</span>
                  <span className="text-[10px] text-muted-foreground">Capacity Ah, backup hours, scrap exchange rate</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('water-pumps')} className="py-2 cursor-pointer">
                <Droplets className="h-4 w-4 mr-2 text-teal-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Water Pumps &amp; Motors Specs</span>
                  <span className="text-[10px] text-muted-foreground">HP, copper winding, discharge flow rate (L/min)</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel className="font-bold text-foreground flex items-center gap-1.5 text-xs py-1">
                <span>🍽️ Lifestyle, Dining &amp; Hospitality</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => insertTemplate('restaurant-menu')} className="py-2 cursor-pointer">
                <Utensils className="h-4 w-4 mr-2 text-rose-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Restaurant Menu &amp; Rates Card</span>
                  <span className="text-[10px] text-muted-foreground">Starters, signature karahi, platters &amp; prices</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('hotel-rates')} className="py-2 cursor-pointer">
                <Hotel className="h-4 w-4 mr-2 text-cyan-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Hotel &amp; Hostel Room Rates</span>
                  <span className="text-[10px] text-muted-foreground">Deluxe, Executive suites, shared student beds</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuItem onClick={() => insertTemplate('celebrity-bio')} className="py-2 cursor-pointer">
                <Sparkles className="h-4 w-4 mr-2 text-purple-500 shrink-0" />
                <div>
                  <span className="font-bold block text-foreground">Celebrity Net Worth Profile</span>
                  <span className="text-[10px] text-muted-foreground">Net worth estimate, earnings, career assets</span>
                </div>
              </DropdownMenuItem>

              <DropdownMenuSeparator />
              <DropdownMenuLabel className="font-bold text-foreground flex items-center gap-1.5 text-xs py-1">
                <span>💡 Alerts &amp; Content Callouts</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={() => insertCallout('price')} className="cursor-pointer">
                <DollarSign className="h-4 w-4 mr-2 text-amber-500" /> Price Warning Note Box
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => insertCallout('info')} className="cursor-pointer">
                <Info className="h-4 w-4 mr-2 text-blue-500" /> Pro Buying Advice / Tip Box
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => insertCallout('warning')} className="cursor-pointer">
                <AlertTriangle className="h-4 w-4 mr-2 text-rose-500" /> Market Alert (Non-PTA / Counterfeit)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => insertCallout('success')} className="cursor-pointer">
                <CheckCircle2 className="h-4 w-4 mr-2 text-emerald-500" /> Recommended Verdict Box
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => insertCallout('proscons')} className="cursor-pointer">
                <Sparkles className="h-4 w-4 mr-2 text-purple-500" /> Pros &amp; Cons Comparison Grid
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => insertTemplate('faq-block')} className="cursor-pointer">
                <HelpCircle className="h-4 w-4 mr-2 text-sky-500" /> 5-Question SEO FAQ Accordion
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* Undo / Redo */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()}
            className="h-8 w-8 p-0"
            title="Undo (Ctrl+Z)"
          >
            <Undo className="h-3.5 w-3.5" />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()}
            className="h-8 w-8 p-0"
            title="Redo (Ctrl+Y)"
          >
            <Redo className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}

      {/* Editor Content Area: Either Visual or Raw Code */}
      <div className={cn('relative flex-1', isFullscreen && 'overflow-y-auto')}>
        {designed && viewMode === 'visual' && (
          <div className="border-b border-sky-200 bg-sky-50 px-4 py-2 text-xs text-sky-900">
            <strong>Custom design:</strong> this article is edited directly on the page, so its layout, styles and
            special blocks stay exactly as they are. Click on any text and type. Use the Code / HTML Editor for
            anything else.
            <br />
            <em>
              Is article ka design khaas hai, isliye ise seedha page par edit karein. Kisi bhi text par click karke
              likhein, design bilkul safe rahega.
            </em>
          </div>
        )}
        {viewMode === 'preview' ? (
          <iframe
            title="Article preview"
            sandbox=""
            srcDoc={`<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>body{margin:0;padding:16px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif}</style></head><body>${codeValue}</body></html>`}
            className="block w-full h-[70vh] min-h-[420px] bg-white border-0"
          />
        ) : viewMode === 'visual' && designed ? (
          <DirectEditor html={directHtml} onHtml={emit} />
        ) : viewMode === 'visual' ? (
          <EditorContent editor={editor} className="min-h-[420px]" />
        ) : (
          <div className="relative min-h-[420px] bg-slate-950 p-4 text-slate-100 font-mono text-sm">
            <div className="text-xs text-slate-400 mb-2 pb-2 border-b border-slate-800 flex justify-between items-center">
              <span>Direct HTML Code Mode — Edit raw tags, attributes, or paste external code</span>
              <span className="text-[11px] text-emerald-400">Live Auto-Sync Active</span>
            </div>
            <textarea
              value={codeValue}
              onChange={handleCodeChange}
              placeholder="<p>Paste or write raw HTML code here...</p>"
              className="w-full min-h-[380px] bg-transparent text-emerald-300 font-mono text-xs leading-relaxed focus:outline-none resize-y border-none"
              spellCheck={false}
            />
          </div>
        )}
      </div>

      {/* Stats Bar */}
      <div className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2.5 text-xs text-muted-foreground">
        <div className="flex items-center space-x-4">
          <span className="font-semibold text-foreground">{wordCount} words</span>
          <span>{charCount} characters</span>
          <span>~{readingTime} min read</span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-[11px] text-muted-foreground/80">
            Mode: <strong>{viewMode === 'visual' ? 'Visual WYSIWYG' : viewMode === 'preview' ? 'Live Preview (read only)' : 'Raw HTML Code'}</strong>
          </span>
        </div>
      </div>
    </div>
  )
}
