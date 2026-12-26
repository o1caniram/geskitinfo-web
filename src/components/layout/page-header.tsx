import type { ReactNode } from 'react'

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string
  title: string
  description: string
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 flex items-center gap-2 font-semibold text-[#755511]">
            <span className="size-2 rounded-full bg-gold" /> {eyebrow}
          </p>
        )}
        <h1 className="font-bold text-[30px] leading-tight tracking-[-0.85px] sm:text-[34px]">
          {title}
        </h1>
        <p className="mt-1.5 text-muted">{description}</p>
      </div>
      {actions}
    </div>
  )
}
