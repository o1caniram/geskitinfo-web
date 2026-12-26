import type { ReactNode } from 'react'

export function SectionTitle({
  title,
  caption,
  action,
}: {
  title: string
  caption?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <div>
        <h2 className="font-bold text-lg tracking-[-0.2px]">{title}</h2>
        {caption && <p className="mt-0.5 text-muted">{caption}</p>}
      </div>
      {action}
    </div>
  )
}
