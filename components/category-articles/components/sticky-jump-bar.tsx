'use client'

import React from 'react'

export interface JumpLink {
  id: string
  label: string
}

interface StickyJumpBarProps {
  links: JumpLink[]
}

export function StickyJumpBar({ links }: StickyJumpBarProps) {
  if (!links || links.length === 0) return null

  return (
    <nav className="jump-bar" aria-label="On this page navigation">
      <div className="jump-bar-inner">
        {links.map((l) => (
          <a key={l.id} href={`#${l.id}`} className="jump-link">
            {l.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
