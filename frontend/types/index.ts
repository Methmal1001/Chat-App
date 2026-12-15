// ─────────────────────────────────────────────────────────────
// Gappora domain types (shared by dummy data, composables & UI)
// ─────────────────────────────────────────────────────────────

export type ID = string

export type ActivityLevel = 'tooping' | 'miding' | 'looding'

export type PresenceStatus = 'online' | 'away' | 'offline'

export type GroupPrivacy = 'public' | 'private' | 'invite-only'

export type GroupRole = 'owner' | 'admin' | 'moderator' | 'member'

export type CategoryId =
  | 'entertainment'
  | 'technology'
  | 'education'
  | 'lifestyle'
  | 'travel'
  | 'food'
  | 'sports'
  | 'gaming'
  | 'movies-tv'
  | 'music'
  | 'shopping'
  | 'local'
  | 'events'
  | 'gossip'
  | 'other'

export interface Category {
  id: CategoryId
  name: string
  emoji: string
  /** Tailwind colour classes for the chip */
  color: string
}

export interface User {
  id: ID
  name: string
  username: string
  avatar: string
  cover?: string
  bio: string
  location: string
  status: PresenceStatus
  /** ISO date of last activity (used for "last seen") */
  lastSeen: string
  joinedAt: string
  interests: CategoryId[]
  level: number
  xp: number
  gappiesCount: number
  groupsCount: number
  mutualGappies?: number
  verified?: boolean
}

export interface Group {
  id: ID
  name: string
  slug: string
  image: string
  cover: string
  description: string
  category: CategoryId
  tags: string[]
  privacy: GroupPrivacy
  memberCount: number
  activeMembers: number
  /** Messages posted in the last 24 hours */
  messagesToday: number
  /** Week-over-week engagement growth in % */
  growth: number
  createdAt: string
  ownerId: ID
  admins: ID[]
  moderators: ID[]
  /** Sample member ids (a subset for display) */
  members: ID[]
  announcement?: string
  rules?: string[]
  /** Activity trend for the last 7 days (messages / day) */
  trend: number[]
  sponsored?: boolean
}

export type MessageStatus = 'sending' | 'sent' | 'delivered' | 'read'

export interface Attachment {
  type: 'image' | 'document' | 'voice' | 'link'
  url: string
  name?: string
  size?: string
  /** Voice message duration in seconds */
  duration?: number
  title?: string
  domain?: string
}

export interface Reaction {
  emoji: string
  userIds: ID[]
}

export interface Message {
  id: ID
  conversationId: ID
  senderId: ID
  text: string
  createdAt: string
  status: MessageStatus
  reactions: Reaction[]
  replyToId?: ID
  forwarded?: boolean
  edited?: boolean
  deleted?: boolean
  pinned?: boolean
  attachments?: Attachment[]
  /** System messages, e.g. "Nimal joined the group" */
  system?: boolean
  announcement?: boolean
}

export type ConversationType = 'direct' | 'group'

export interface Conversation {
  id: ID
  type: ConversationType
  /** direct: the other participant / group: the group id */
  participantId?: ID
  groupId?: ID
  unread: number
  muted: boolean
  archived: boolean
  pinned: boolean
  blocked?: boolean
  draft?: string
  /** User ids currently "typing" (simulated) */
  typing: ID[]
}

export interface FeedPost {
  id: ID
  authorId: ID
  groupId?: ID
  text: string
  image?: string
  link?: { url: string; title: string; domain: string; image?: string }
  topic?: string
  createdAt: string
  likes: number
  comments: number
  shares: number
  liked?: boolean
  audience: Audience
}

export type Audience = 'public' | 'gappies' | 'close' | 'group'

export interface TrendingTopic {
  id: ID
  tag: string
  posts: number
  change: number
  category: CategoryId
}

export type AdPlacement =
  | 'feed'
  | 'discover-card'
  | 'sidebar'
  | 'banner'
  | 'group-recommendation'
  | 'community-announcement'

export interface Advertisement {
  id: ID
  advertiser: string
  logo: string
  title: string
  body: string
  image: string
  cta: string
  url: string
  category: 'technology' | 'shopping' | 'events' | 'restaurants' | 'entertainment' | 'education'
  placements: AdPlacement[]
  status: 'active' | 'paused' | 'review' | 'ended'
  impressions: number
  clicks: number
  budget: number
  spent: number
  startDate: string
  endDate: string
}

export type NotificationType =
  | 'message'
  | 'request'
  | 'invite'
  | 'group'
  | 'reaction'
  | 'reply'
  | 'achievement'
  | 'trending'
  | 'sponsored'

export interface AppNotification {
  id: ID
  type: NotificationType
  title: string
  body: string
  createdAt: string
  read: boolean
  actorId?: ID
  groupId?: ID
  link?: string
}

export type AchievementTier = 'bronze' | 'silver' | 'gold' | 'platinum'

export interface Achievement {
  id: ID
  name: string
  description: string
  icon: string
  tier: AchievementTier
  xp: number
  progress: number
  goal: number
  unlockedAt?: string
}

export interface Challenge {
  id: ID
  title: string
  description: string
  icon: string
  xp: number
  progress: number
  goal: number
  period: 'daily' | 'weekly'
  claimed?: boolean
}

export interface LeaderboardEntry {
  userId: ID
  xp: number
  change: number
}

export interface GroupCompetition {
  groupId: ID
  score: number
  helpfulReplies: number
  newMembers: number
}

export interface ConnectionRequest {
  id: ID
  userId: ID
  createdAt: string
  message?: string
}

export interface Report {
  id: ID
  kind: 'message' | 'user' | 'group' | 'ad' | 'post'
  targetId: ID
  reporterId: ID
  reason: string
  excerpt: string
  createdAt: string
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed'
  severity: 'low' | 'medium' | 'high'
}
