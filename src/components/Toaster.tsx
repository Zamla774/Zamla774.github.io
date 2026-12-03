import { useEffect, useRef, useState } from 'react'

import { TOAST_EVENT, type ToastTone } from '../lib/toast'

type Notice = { id: number; message: string; tone: ToastTone }

/** Bottom-centre notices for copy actions, downloads and skin uploads. */
export function Toaster() {
  const [notices, setNotices] = useState<Notice[]>([])
  const nextId = useRef(0)

  useEffect(() => {
    const onToast = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; tone?: ToastTone }>).detail
      if (!detail?.message) return
      const id = ++nextId.current
      setNotices((current) => [...current.slice(-2), { id, message: detail.message, tone: detail.tone ?? 'success' }])
      window.setTimeout(() => {
        setNotices((current) => current.filter((notice) => notice.id !== id))
      }, 3200)
    }
    window.addEventListener(TOAST_EVENT, onToast)
    return () => window.removeEventListener(TOAST_EVENT, onToast)
  }, [])

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-6"
    >
      {notices.map((notice) => (
        <div
          key={notice.id}
          className="animate-page-in flex items-center gap-2.5 rounded-full border border-line-strong bg-[#120e21]/95 px-4 py-2.5 text-[13px] font-medium text-fg shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] backdrop-blur"
        >
          <span
            className={notice.tone === 'error' ? 'size-2 rounded-full bg-rose-400' : 'size-2 rounded-full bg-emerald-400'}
            aria-hidden="true"
          />
          {notice.message}
        </div>
      ))}
    </div>
  )
}
