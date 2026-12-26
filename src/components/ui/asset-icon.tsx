'use client'

import Image from 'next/image'
import { useState } from 'react'
import { Icon } from './icon'

export const ASSET_FILES = {
  hero: '2805515cce5e7a94.png',
  home: 'ba0d28ad5065eaeb.svg',
  orders: '6b7810497d33af44.svg',
  equipment: '4bc03d523283359a.svg',
  places: '57968c1566948f24.svg',
  profile: 'b195c7b45e468a7a.svg',
  bell: 'bb4b50ffa5702abc.svg',
  search: '5c1a76a13d1709b0.svg',
  receive: 'e0fcb25e765b7214.svg',
  devices: 'b93828b759b38bc4.svg',
  pin: 'de9b77eb5b0c4c47.svg',
  pending: 'ad95e8fd62593828.svg',
  returned: '9f6126b19063bdd0.svg',
  transferred: 'cd3eaeaf3954ee9a.svg',
} as const

export type AssetIconName = Exclude<keyof typeof ASSET_FILES, 'hero'>

export function AssetIcon({
  name,
  className = '',
}: {
  name: AssetIconName
  className?: string
}) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span className={className}>
        <Icon name="box" />
      </span>
    )
  }

  return (
    <Image
      src={`/assets/${ASSET_FILES[name]}`}
      alt=""
      width={20}
      height={20}
      onError={() => setFailed(true)}
      className={`shrink-0 ${className}`}
    />
  )
}
