'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { Icon } from './icon'

export function Dialog({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => {
      dialog?.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      className="fixed inset-0 m-auto max-h-[88dvh] w-[calc(100%-2rem)] max-w-lg overflow-auto rounded-2xl border border-line bg-white p-5 text-ink shadow-2xl backdrop:bg-[#111926]/55 sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="dialog-title" className="font-bold text-xl">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Fechar"
          className="grid size-11 shrink-0 place-items-center rounded-lg hover:bg-canvas"
          onClick={close}
        >
          <Icon name="close" />
        </button>
      </div>
      {children}
    </dialog>
  )
}
