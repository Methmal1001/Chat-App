import type { Message } from '~/types'

/** Message status in plain words instead of tick icons */
export const STATUS_WORDS: Record<Message['status'], string> = {
  sending: 'Sending…',
  sent: 'Sent',
  delivered: 'Delivered',
  read: 'Seen',
}

/**
 * Each person in a group chat gets their own colour (name + strip on their bubble),
 * so it's easy to follow who said what.
 */
const SENDER_COLORS = [
  { text: 'text-[#6C4DFF] dark:text-[#A99BFF]', strip: 'bg-[#6C4DFF]' },
  { text: 'text-[#D9366B] dark:text-[#FF8FB0]', strip: 'bg-[#FF4D79]' },
  { text: 'text-[#0F7FD9] dark:text-[#7CC0FF]', strip: 'bg-[#3B9EFF]' },
  { text: 'text-[#0E8A63] dark:text-[#5FD6A8]', strip: 'bg-[#14B37D]' },
  { text: 'text-[#B36200] dark:text-[#FFC266]', strip: 'bg-[#F59E0B]' },
  { text: 'text-[#A3329E] dark:text-[#F09BEB]', strip: 'bg-[#C043BB]' },
]
export function senderColor(userId: string) {
  const n = [...userId].reduce((s, c) => s + c.charCodeAt(0), 0)
  return SENDER_COLORS[n % SENDER_COLORS.length]!
}
