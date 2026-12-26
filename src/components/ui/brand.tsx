'use client'

import Image from 'next/image'
import { useState } from 'react'

export function Brand({
  dark = false,
  compact = false,
}: {
  dark?: boolean
  compact?: boolean
}) {
  const [failed, setFailed] = useState(false)

  return (
    <span
      className={
        compact
          ? 'flex w-11 overflow-hidden'
          : 'block w-full min-w-0 max-w-48'
      }
    >
      {failed ? (
        <span className="block font-bold">
          {compact ? 'GK' : 'GesKitInfo'}
        </span>
      ) : (
        <Image
          src={`/assets/geskit-logo-${dark ? 'dark' : 'light'}-bg.png`}
          alt="GesKitInfo"
          width={1763}
          height={485}
          priority
          onError={() => setFailed(true)}
          className={
            compact ? 'h-11 w-auto max-w-none shrink-0' : 'h-auto w-full'
          }
        />
      )}
    </span>
  )
}
