'use client'

import { AssetIcon } from './asset-icon'

export function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <label className="flex min-h-11 w-full max-w-sm items-center gap-2.5 rounded-[10px] border border-slate-300 bg-white px-3 focus-within:ring-2 focus-within:ring-amber-500">
      <AssetIcon name="search" />
      <input
        type="search"
        className="min-w-0 flex-1 py-2 outline-none focus-visible:outline-none placeholder:text-muted"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  )
}
