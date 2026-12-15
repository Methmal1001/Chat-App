import { reactive } from 'vue'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmText?: string
  cancelText?: string
  danger?: boolean
  /** Optional list of reasons (renders radio options, e.g. for reporting) */
  reasons?: string[]
}

const state = reactive({
  open: false,
  options: { title: '' } as ConfirmOptions,
  reason: '' as string,
})
let resolver: ((v: string | false) => void) | null = null

/**
 * Promise-based confirmation dialog.
 * Resolves to `false` when cancelled, or the selected reason / 'ok'.
 */
function ask(options: ConfirmOptions): Promise<string | false> {
  state.options = options
  state.reason = options.reasons?.[0] ?? ''
  state.open = true
  return new Promise((resolve) => { resolver = resolve })
}

function settle(ok: boolean) {
  state.open = false
  resolver?.(ok ? (state.reason || 'ok') : false)
  resolver = null
}

export function useConfirm() {
  return { state, ask, settle }
}

export const REPORT_REASONS = [
  'Spam or scam',
  'Harassment or bullying',
  'Hate speech',
  'Sharing private information',
  'Inappropriate content',
  'Something else',
]
