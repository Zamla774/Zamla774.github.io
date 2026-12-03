// Fire-and-forget notices rendered by <Toaster />. Custom events keep this
// usable from any component without threading context through the tree.

export type ToastTone = 'success' | 'error'

const EVENT = 'dopamine:toast'

export function toast(message: string, tone: ToastTone = 'success') {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { message, tone } }))
}

export const TOAST_EVENT = EVENT
