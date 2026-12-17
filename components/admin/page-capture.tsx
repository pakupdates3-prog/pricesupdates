'use client'

import * as React from 'react'
import { Button } from '@/components/ui/button'

// Runs in YOUR browser on a page you opened yourself: copies that page (without scripts/styles) plus its link to the clipboard.
const CODE = `javascript:(function(){try{var c=document.documentElement.cloneNode(true);c.querySelectorAll('script,style,noscript,iframe,svg,link,img,video,source').forEach(function(e){e.remove()});var h='<!--SRC:'+location.href+'-->\\n<html>'+c.innerHTML+'</html>';var done=function(){alert('Page copied ('+Math.round(h.length/1024)+' KB). Now paste it in the box on Multi-Source.')};var fb=function(){var t=document.createElement('textarea');t.value=h;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){alert('Could not copy this page.')}t.remove()};if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(h).then(done,fb)}else{fb()}}catch(e){alert('Could not copy: '+e.message)}})();`

/** For sites that refuse servers (UrduPoint, Hamariweb): you open the page, one click copies it, you paste it. No bypass, no automation. */
export function PageCapture({ sources, onDone }: { sources: string[]; onDone?: () => void }) {
  const ref = React.useRef<HTMLAnchorElement>(null)
  const [shown, setShown] = React.useState(false)
  const [name, setName] = React.useState('')
  const [url, setUrl] = React.useState('')
  const [html, setHtml] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [msg, setMsg] = React.useState<{ ok: boolean; text: string } | null>(null)
  React.useEffect(() => { ref.current?.setAttribute('href', CODE) }, [])

  const add = async () => {
    setBusy(true); setMsg(null)
    try {
      const res = await fetch('/api/admin/multisource', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'quickadd', name, url, html, sources }) })
      const d = await res.json().catch(() => ({}))
      if (!res.ok || d.ok === false) setMsg({ ok: false, text: d.error || 'Failed' })
      else {
        setMsg({ ok: true, text: `Done: ${d.fields} specs read from ${d.label} for "${d.name}"${d.matched ? ' (joined the same phone from the other sites)' : ' (this phone is not in the other sites lists, it is saved on its own)'}. Find it in "Saved phones" below to Preview / Import as Draft.` })
        setHtml(''); setUrl(''); setName(''); onDone?.()
      }
    } catch (e: any) { setMsg({ ok: false, text: e?.message || 'Network error' }) }
    setBusy(false)
  }

  return (
    <div className="space-y-3 rounded-md border border-emerald-300/60 bg-emerald-50/40 p-3 text-xs dark:bg-emerald-950/10">
      <div className="text-sm font-semibold">Add a phone from UrduPoint / Hamariweb (they block our server, so you copy the page yourself)</div>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Open the phone's page in a new tab: <a className="text-blue-600 underline" href="https://www.urdupoint.com/mobile/brands.html" target="_blank" rel="noreferrer noopener">UrduPoint</a> or <a className="text-blue-600 underline" href="https://hamariweb.com/mobiles/mobilephones/" target="_blank" rel="noreferrer noopener">Hamariweb</a>, choose the phone, wait until its specs are visible.</li>
        <li>Click on the page, press <b>Ctrl+A</b> and then <b>Ctrl+C</b>.</li>
        <li>Come back here: write the phone name, paste (Ctrl+V) in the big box, press <b>Add page</b>. That is all.</li>
      </ol>
      <div className="grid gap-2 md:grid-cols-2">
        <input className="h-8 rounded-md border bg-background px-2" placeholder="Phone name, e.g. Vivo V80 Lite" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="h-8 rounded-md border bg-background px-2" placeholder="Page link (optional)" value={url} onChange={(e) => setUrl(e.target.value)} />
      </div>
      <textarea className="h-28 w-full rounded-md border bg-background p-2 font-mono" placeholder="Paste the copied page here (Ctrl+V)" value={html} onChange={(e) => setHtml(e.target.value)} />
      <div className="flex items-center gap-3">
        <Button size="sm" disabled={busy || html.trim().length < 40 || name.trim().length < 3} onClick={add}>{busy ? 'Reading…' : 'Add page'}</Button>
        {html.trim().length >= 40 && <span className="text-muted-foreground">{Math.round(html.length / 1024)} KB pasted</span>}
      </div>
      {msg && <div className={`rounded border p-2 ${msg.ok ? 'border-emerald-400 bg-emerald-50 text-emerald-900' : 'border-red-300 bg-red-50 text-red-800'}`}>{msg.text}</div>}
      <details>
        <summary className="cursor-pointer text-muted-foreground">One-click bookmark instead (optional)</summary>
        <div className="mt-2 space-y-1">
          <div>Drag to your bookmarks bar: <a ref={ref} onClick={(e) => e.preventDefault()} className="inline-block cursor-grab rounded bg-emerald-600 px-2 py-1 font-semibold text-white no-underline" draggable>Copy page for Prices</a>
            <button className="ml-2 underline" onClick={() => setShown((v) => !v)}>{shown ? 'hide code' : 'cannot drag? show code'}</button></div>
          <div>Click it on the phone's page, then paste here as above (the link is filled in automatically).</div>
          {shown && (<><textarea readOnly className="h-20 w-full rounded border bg-background p-2 font-mono" value={CODE} /><Button size="sm" variant="outline" onClick={() => navigator.clipboard?.writeText(CODE)}>Copy code</Button></>)}
        </div>
      </details>
      <div className="text-muted-foreground">Nothing is sent to those sites from our server. You only paste what you copied in your own browser.</div>
    </div>
  )
}
