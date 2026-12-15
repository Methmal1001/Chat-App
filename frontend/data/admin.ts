import type { Report } from '~/types'
import { hoursAgo, minutesAgo, daysAgo } from '~/utils/time'

export const ADMIN_KPIS = {
  totalUsers: 248_310,
  dailyActive: 61_420,
  newSignups: 1_284,
  totalGroups: 9_842,
  activeConversations: 38_210,
  messagesToday: 1_920_400,
  adRevenueMonth: 18_450_000, // LKR
  openReports: 37,
}

/** 14-day series used by the admin charts */
export const ADMIN_DAU = [48.2, 49.1, 50.4, 52.8, 51.2, 53.9, 57.4, 55.1, 56.8, 58.3, 57.9, 59.6, 62.1, 61.4] // thousands
export const ADMIN_MESSAGES = [1.42, 1.48, 1.51, 1.63, 1.58, 1.71, 1.92, 1.80, 1.77, 1.85, 1.83, 1.88, 1.97, 1.92] // millions
export const ADMIN_REVENUE = [480, 510, 530, 610, 590, 640, 720, 680, 700, 735, 710, 760, 820, 790] // LKR thousands / day

export const ADMIN_ACTIVITY_SPLIT = { tooping: 1_284, miding: 3_906, looding: 4_652 }

export const REPORTS: Report[] = [
  { id: 'rp1', kind: 'message', targetId: 'gc9', reporterId: 'u13', reason: 'Harassment', excerpt: '"…everyone knows she only got promoted because…"', createdAt: minutesAgo(18), status: 'open', severity: 'high' },
  { id: 'rp2', kind: 'user', targetId: 'u22', reporterId: 'u12', reason: 'Spam / fake account', excerpt: 'Sent 40 identical invite links in 10 minutes', createdAt: minutesAgo(55), status: 'open', severity: 'medium' },
  { id: 'rp3', kind: 'group', targetId: 'g10', reporterId: 'u19', reason: 'Counterfeit goods', excerpt: 'Listing for "original" designer bags at 90% off', createdAt: hoursAgo(3), status: 'reviewing', severity: 'medium' },
  { id: 'rp4', kind: 'ad', targetId: 'ad7', reporterId: 'u11', reason: 'Misleading offer', excerpt: 'Offer not honoured at outlet', createdAt: hoursAgo(6), status: 'open', severity: 'low' },
  { id: 'rp5', kind: 'post', targetId: 'p4', reporterId: 'u7', reason: 'Spoilers without warning', excerpt: 'Posted finale ending in main feed', createdAt: hoursAgo(9), status: 'resolved', severity: 'low' },
  { id: 'rp6', kind: 'message', targetId: 'gc2', reporterId: 'u9', reason: 'Sharing personal information', excerpt: 'Shared a colleague\'s phone number', createdAt: daysAgo(1), status: 'open', severity: 'high' },
  { id: 'rp7', kind: 'user', targetId: 'u16', reporterId: 'u1', reason: 'Impersonation', excerpt: 'Profile claims to be an actor\'s manager', createdAt: daysAgo(2), status: 'dismissed', severity: 'medium' },
]
