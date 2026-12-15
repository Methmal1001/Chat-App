import type { Achievement, Challenge, GroupCompetition, LeaderboardEntry } from '~/types'
import { daysAgo } from '~/utils/time'

/** XP needed to go from level n to n+1 grows gently (no grind walls). */
export const xpForLevel = (level: number) => 200 + level * 50

/** Derive level + progress from total XP */
export function levelFromXp(total: number) {
  let level = 1
  let remaining = total
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level += 1
  }
  const needed = xpForLevel(level)
  return { level, current: remaining, needed, pct: Math.round((remaining / needed) * 100) }
}

export const LEVEL_TITLES = ['Newbie', 'Chatter', 'Buzz Maker', 'Storyteller', 'Trend Spotter', 'Community Voice', 'Gappora Icon']
export const levelTitle = (level: number) => LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, Math.floor(level / 3))]!

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-goppa', name: 'First Goppa', description: 'Start your very first conversation or share', icon: 'MessageSquarePlus', tier: 'bronze', xp: 50, progress: 1, goal: 1, unlockedAt: daysAgo(410) },
  { id: 'social-starter', name: 'Social Starter', description: 'Connect with 5 Gappies', icon: 'UserPlus', tier: 'bronze', xp: 75, progress: 5, goal: 5, unlockedAt: daysAgo(398) },
  { id: 'group-explorer', name: 'Group Explorer', description: 'Join 5 groups from different categories', icon: 'Compass', tier: 'silver', xp: 150, progress: 5, goal: 5, unlockedAt: daysAgo(0.1) },
  { id: 'gappies-collector', name: 'Gappies Collector', description: 'Grow your circle to 25 Gappies', icon: 'Users', tier: 'silver', xp: 200, progress: 14, goal: 25 },
  { id: 'conversation-champion', name: 'Conversation Champion', description: 'Start 10 conversations that get replies from 3+ people', icon: 'MessagesSquare', tier: 'gold', xp: 300, progress: 7, goal: 10 },
  { id: 'community-star', name: 'Community Star', description: 'Receive 100 positive reactions in groups', icon: 'Star', tier: 'gold', xp: 350, progress: 82, goal: 100 },
  { id: 'top-contributor', name: 'Top Contributor', description: 'Finish a month in the top 10 of a group leaderboard', icon: 'Crown', tier: 'platinum', xp: 500, progress: 0, goal: 1 },
  { id: 'kind-words', name: 'Kind Words', description: 'Have 20 of your replies marked helpful', icon: 'Heart', tier: 'silver', xp: 150, progress: 20, goal: 20, unlockedAt: daysAgo(30) },
  { id: 'week-warrior', name: 'Week Warrior', description: 'Keep a 7-day login streak', icon: 'Flame', tier: 'bronze', xp: 100, progress: 7, goal: 7, unlockedAt: daysAgo(12) },
  { id: 'trendsetter', name: 'Trendsetter', description: 'Share a Goppa that becomes a trending topic', icon: 'TrendingUp', tier: 'gold', xp: 300, progress: 0, goal: 1 },
  { id: 'host-with-the-most', name: 'Host With The Most', description: 'Create a group that reaches 50 members', icon: 'Megaphone', tier: 'silver', xp: 200, progress: 50, goal: 50, unlockedAt: daysAgo(200) },
  { id: 'welcome-wagon', name: 'Welcome Wagon', description: 'Welcome 10 new members to your groups', icon: 'Handshake', tier: 'bronze', xp: 75, progress: 6, goal: 10 },
]

export const INITIAL_CHALLENGES: Challenge[] = [
  { id: 'd1', title: 'Say hi to a Gappy', description: 'Send a message to someone you haven\'t chatted with this week', icon: 'Hand', xp: 20, progress: 0, goal: 1, period: 'daily' },
  { id: 'd2', title: 'React with kindness', description: 'React to 3 messages in your groups', icon: 'Heart', xp: 15, progress: 1, goal: 3, period: 'daily' },
  { id: 'd3', title: 'Explore a community', description: 'Preview a group in Discover', icon: 'Compass', xp: 10, progress: 0, goal: 1, period: 'daily' },
  { id: 'w1', title: 'Start 3 Goppas', description: 'Kick off conversations or share updates', icon: 'Sparkles', xp: 120, progress: 1, goal: 3, period: 'weekly' },
  { id: 'w2', title: 'Group helper', description: 'Reply to 5 questions in study or tech groups', icon: 'Lightbulb', xp: 150, progress: 3, goal: 5, period: 'weekly' },
  { id: 'w3', title: 'Grow your circle', description: 'Connect with 2 new Gappies', icon: 'UserPlus', xp: 100, progress: 0, goal: 2, period: 'weekly' },
]

/** Daily login reward calendar – 7-day cycle */
export const LOGIN_REWARDS = [10, 15, 20, 25, 30, 40, 75]

export const LEADERBOARD: LeaderboardEntry[] = [
  { userId: 'u3', xp: 1840, change: 0 },
  { userId: 'u9', xp: 1720, change: 2 },
  { userId: 'u1', xp: 1655, change: -1 },
  { userId: 'u20', xp: 1490, change: 1 },
  { userId: 'me', xp: 1410, change: 3 },
  { userId: 'u5', xp: 1380, change: -2 },
  { userId: 'u10', xp: 1260, change: 0 },
  { userId: 'u2', xp: 1190, change: 1 },
  { userId: 'u14', xp: 1050, change: -1 },
  { userId: 'u7', xp: 980, change: 0 },
]

export const GROUP_COMPETITION: GroupCompetition[] = [
  { groupId: 'g2', score: 9420, helpfulReplies: 412, newMembers: 186 },
  { groupId: 'g17', score: 8810, helpfulReplies: 205, newMembers: 240 },
  { groupId: 'g9', score: 7650, helpfulReplies: 160, newMembers: 38 },
  { groupId: 'g3', score: 7120, helpfulReplies: 98, newMembers: 152 },
  { groupId: 'g14', score: 5480, helpfulReplies: 301, newMembers: 64 },
]

/** Weekly XP history for the demo user (Mon → Sun) */
export const WEEKLY_XP = [120, 180, 95, 210, 260, 140, 190]
