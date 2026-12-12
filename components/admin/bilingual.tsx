'use client'

import * as React from 'react'
import { ADMIN_DICT } from '@/lib/admin-i18n-dict'

/**
 * Shows every known admin text in English followed by Roman Urdu ("Save / Save karein"),
 * so the panel can be handed to anyone. Fixed UI texts are looked up in ADMIN_DICT
 * (exact match); data such as post titles is never touched. To translate a new text,
 * add it to lib/admin-i18n-dict.ts.
 */

const SKIP = 'script,style,textarea,input,select,code,pre,[contenteditable="true"],.ProseMirror,[data-no-bi]'
const ATTRS = ['placeholder', 'title', 'aria-label']

const norm = (s: string) => s.replace(/\s+/g, ' ').trim()
const SEP = ' / '

export function Bilingual() {
  React.useEffect(() => {
    const dict = new Map<string, string>()
    for (const [en, ur] of Object.entries(ADMIN_DICT)) dict.set(norm(en), ur)

    const written = new WeakMap<Text, string>()
    const pending = new Set<Node>()
    let timer: number | undefined

    const translateText = (node: Text) => {
      const value = node.nodeValue || ''
      if (written.get(node) === value) return
      const key = norm(value)
      if (key.length < 2) return
      const ur = dict.get(key)
      if (!ur) return
      const parent = node.parentElement
      if (!parent || parent.closest(SKIP)) return
      const lead = value.match(/^\s*/)?.[0] ?? ''
      const trail = value.match(/\s*$/)?.[0] ?? ''
      const next = lead + key + SEP + ur + trail
      written.set(node, next)
      node.nodeValue = next
    }

    const translateAttrs = (el: Element) => {
      if (el.closest(SKIP) && !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return
      for (const a of ATTRS) {
        const v = el.getAttribute(a)
        if (!v || v.includes(SEP)) continue
        const ur = dict.get(norm(v))
        if (ur) el.setAttribute(a, norm(v) + SEP + ur)
      }
    }

    const scan = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) return translateText(root as Text)
      if (root.nodeType !== Node.ELEMENT_NODE) return
      const el = root as Element
      translateAttrs(el)
      el.querySelectorAll('[placeholder],[title],[aria-label]').forEach(translateAttrs)
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      let n: Node | null
      while ((n = walker.nextNode())) translateText(n as Text)
    }

    const flush = () => {
      timer = undefined
      const batch = Array.from(pending)
      pending.clear()
      batch.forEach((n) => {
        if (n.isConnected) scan(n)
      })
    }

    const queue = (n: Node) => {
      pending.add(n)
      if (timer === undefined) timer = window.setTimeout(flush, 120)
    }

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'childList') m.addedNodes.forEach(queue)
        else if (m.type === 'characterData') queue(m.target)
        else if (m.type === 'attributes') queue(m.target)
      }
    })

    // wait until React has finished hydrating, then translate and keep watching
    const start = window.setTimeout(() => {
      scan(document.body)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      })
    }, 400)

    return () => {
      window.clearTimeout(start)
      if (timer !== undefined) window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  return null
}
