import { Node, Mark, Extension, mergeAttributes } from '@tiptap/core'

/**
 * Extensions that let the visual editor keep designed layouts (cards, sections,
 * classes, inline styles and <style> blocks) instead of silently deleting them.
 */

const BLOCK_TAGS = ['div', 'section', 'article', 'aside', 'header', 'footer', 'main', 'nav', 'figure', 'details']

function readAttrs(el: HTMLElement) {
  return {
    tag: el.tagName.toLowerCase(),
    class: el.getAttribute('class') || null,
    style: el.getAttribute('style') || null,
    id: el.getAttribute('id') || null,
    open: el.hasAttribute('open') ? 'true' : null,
  }
}

function cleanAttrs(attrs: Record<string, unknown>) {
  const out: Record<string, string> = {}
  for (const k of ['class', 'style', 'id']) {
    if (attrs[k]) out[k] = String(attrs[k])
  }
  return out
}

/** class / style / id on the common nodes (headings, paragraphs, tables, lists, ...) */
export const LayoutAttributes = Extension.create({
  name: 'layoutAttributes',
  addGlobalAttributes() {
    return [
      {
        types: [
          'paragraph', 'heading', 'blockquote', 'bulletList', 'orderedList', 'listItem',
          'table', 'tableRow', 'tableCell', 'tableHeader', 'image', 'codeBlock', 'link',
        ],
        attributes: {
          id: {
            default: null,
            parseHTML: (el) => el.getAttribute('id'),
            renderHTML: (a) => (a.id ? { id: a.id } : {}),
          },
          style: {
            default: null,
            parseHTML: (el) => el.getAttribute('style'),
            renderHTML: (a) => (a.style ? { style: a.style } : {}),
          },
        },
      },
    ]
  },
})

const BLOCK_CHILD = new Set(['P','DIV','SECTION','ARTICLE','ASIDE','HEADER','FOOTER','MAIN','NAV','FIGURE','UL','OL','LI','TABLE','H1','H2','H3','H4','H5','H6','BLOCKQUOTE','PRE','DETAILS','STYLE','HR','FORM'])
/** true when the element holds block-level children (so it must be a block container) */
function hasBlockChild(el: HTMLElement) {
  return Array.from(el.children).some((c) => BLOCK_CHILD.has(c.tagName))
}

/** Wrapper holding only inline content (links, spans, text): keeps flex/gap layouts such as menus intact */
export const LayoutTextBlock = Node.create({
  name: 'layoutTextBlock',
  group: 'block',
  content: 'inline*',
  defining: true,
  addAttributes() {
    return { tag: { default: 'div' }, class: { default: null }, style: { default: null }, id: { default: null } }
  },
  parseHTML() {
    return BLOCK_TAGS.filter((t) => t !== 'details').map((tag) => ({
      tag,
      getAttrs: (el: HTMLElement | string) => (typeof el === 'string' || hasBlockChild(el) ? false : readAttrs(el)),
      priority: 70,
    }))
  },
  renderHTML({ node }) {
    const tag = BLOCK_TAGS.includes(node.attrs.tag) ? node.attrs.tag : 'div'
    return [tag, mergeAttributes(cleanAttrs(node.attrs)), 0]
  },
})

/** Generic wrapper: div / section / article / ... with class, style, id */
export const LayoutBlock = Node.create({
  name: 'layoutBlock',
  group: 'block',
  content: 'block+',
  defining: true,
  addAttributes() {
    return {
      tag: { default: 'div' },
      class: { default: null },
      style: { default: null },
      id: { default: null },
      open: { default: null },
    }
  },
  parseHTML() {
    return BLOCK_TAGS.map((tag) => ({
      tag,
      getAttrs: (el: HTMLElement | string) => (typeof el === 'string' ? false : readAttrs(el)),
      priority: 60,
    }))
  },
  renderHTML({ node }) {
    const tag = BLOCK_TAGS.includes(node.attrs.tag) ? node.attrs.tag : 'div'
    const attrs: Record<string, string> = cleanAttrs(node.attrs)
    if (tag === 'details' && node.attrs.open) attrs.open = ''
    return [tag, mergeAttributes(attrs), 0]
  },
})

/** <summary> inside <details> */
export const LayoutSummary = Node.create({
  name: 'layoutSummary',
  group: 'block',
  content: 'inline*',
  defining: true,
  addAttributes() {
    return { class: { default: null }, style: { default: null } }
  },
  parseHTML() {
    return [{ tag: 'summary', getAttrs: (el: HTMLElement | string) => (typeof el === 'string' ? false : { class: el.getAttribute('class'), style: el.getAttribute('style') }), priority: 60 }]
  },
  renderHTML({ node }) {
    return ['summary', mergeAttributes(cleanAttrs(node.attrs)), 0]
  },
})

/** small / button / mark / kbd / abbr kept as inline wrappers */
export const LayoutInline = Mark.create({
  name: 'layoutInline',
  excludes: '',
  addAttributes() {
    return { tag: { default: 'small' }, class: { default: null }, style: { default: null } }
  },
  parseHTML() {
    return ['small', 'button', 'mark', 'kbd', 'abbr'].map((tag) => ({
      tag,
      getAttrs: (el: HTMLElement | string) => (typeof el === 'string' ? false : readAttrs(el)),
      priority: 60,
    }))
  },
  renderHTML({ mark }) {
    const tag = ['small', 'button', 'mark', 'kbd', 'abbr'].includes(mark.attrs.tag) ? mark.attrs.tag : 'small'
    const attrs: Record<string, string> = cleanAttrs(mark.attrs)
    if (tag === 'button') attrs.type = 'button'
    return [tag, mergeAttributes(attrs), 0]
  },
})

/** <span class="..." style="..."> */
export const LayoutSpan = Mark.create({
  name: 'layoutSpan',
  excludes: '',
  addAttributes() {
    return { class: { default: null }, style: { default: null } }
  },
  parseHTML() {
    return [
      {
        tag: 'span',
        getAttrs: (el: HTMLElement | string) => {
          if (typeof el === 'string') return false
          const a = readAttrs(el)
          return a.class || a.style ? { class: a.class, style: a.style } : false
        },
      },
    ]
  },
  renderHTML({ mark }) {
    return ['span', mergeAttributes(cleanAttrs(mark.attrs)), 0]
  },
})

/** <style> blocks kept as an atom; shown scoped to the editor so the design is visible */
export const StyleBlock = Node.create({
  name: 'styleBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  addAttributes() {
    return { css: { default: '' } }
  },
  parseHTML() {
    return [
      {
        tag: 'style',
        getAttrs: (el: HTMLElement | string) => (typeof el === 'string' ? false : { css: el.textContent || '' }),
        priority: 60,
      },
    ]
  },
  renderHTML({ node }) {
    return ['style', {}, node.attrs.css]
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('div')
      dom.setAttribute('contenteditable', 'false')
      dom.style.cssText =
        'margin:6px 0;padding:4px 10px;border:1px dashed #94a3b8;border-radius:8px;font:11px/1.4 system-ui,sans-serif;color:#64748b;background:#f8fafc'
      const scoped = document.createElement('style')
      scoped.textContent = `.ProseMirror{${String(node.attrs.css).replace(/:root|html|body/g, '&')}}`
      const label = document.createElement('div')
      label.textContent = '🎨 Page styling (CSS) is active for this article. Edit it from the Code / HTML Editor tab.'
      dom.append(scoped, label)
      return { dom }
    }
  },
})

/**
 * Interactive / embedded elements the visual editor cannot edit (popups, forms, scripts, embeds...).
 * They are kept byte-for-byte as a protected block, so the article stays fully editable around them.
 */
export const RAW_TAGS = [
  'dialog', 'textarea', 'script', 'form', 'iframe', 'noscript', 'template', 'svg', 'canvas', 'video', 'audio',
  'object', 'embed', 'select', 'input', 'fieldset', 'progress', 'meter', 'map', 'picture',
]

export const RawHtmlBlock = Node.create({
  name: 'rawHtmlBlock',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: false,
  addAttributes() {
    return { html: { default: '' }, tag: { default: 'div' } }
  },
  parseHTML() {
    return RAW_TAGS.map((tag) => ({
      tag,
      getAttrs: (el: HTMLElement | string) => (typeof el === 'string' ? false : { html: el.outerHTML, tag }),
      priority: 70,
    }))
  },
  renderHTML({ node }) {
    // write the original element back exactly as it was
    const holder = document.createElement('div')
    holder.innerHTML = String(node.attrs.html)
    const el = holder.firstElementChild
    return (el ? el : document.createElement('div')) as unknown as any
  },
  addNodeView() {
    return ({ node }) => {
      const dom = document.createElement('div')
      dom.setAttribute('contenteditable', 'false')
      dom.style.cssText =
        'margin:6px 0;padding:6px 10px;border:1px dashed #94a3b8;border-radius:8px;font:11px/1.4 system-ui,sans-serif;color:#64748b;background:#f8fafc'
      dom.textContent = '🔒 Protected block <' + node.attrs.tag + '> is kept exactly as it is. Edit it from the Code / HTML Editor tab.'
      return { dom }
    }
  },
})

const IGNORED = new Set(['span', 'meta', 'title', 'link', 'br', 'thead', 'tbody', 'tfoot', 'colgroup', 'col', 'html', 'head', 'body', 'style'])
const ALIAS: Record<string, string> = { b: 'strong', i: 'em', strike: 's', del: 's' }

function countTags(html: string) {
  const counts: Record<string, number> = {}
  const clean = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<style[\s\S]*?<\/style>/gi, '')
  for (const m of clean.matchAll(/<([a-z][a-z0-9]*)\b/gi)) {
    let n = m[1].toLowerCase()
    n = ALIAS[n] || n
    if (IGNORED.has(n)) continue
    counts[n] = (counts[n] || 0) + 1
  }
  return counts
}

/** Tag names present in `original` that the visual editor dropped in `output`. */
export function lostTags(original: string, output: string): string[] {
  const a = countTags(original)
  const b = countTags(output)
  return Object.keys(a).filter((t) => (b[t] || 0) < a[t])
}
