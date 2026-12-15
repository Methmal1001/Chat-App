import type { FeedPost, TrendingTopic } from '~/types'
import { hoursAgo, minutesAgo } from '~/utils/time'

export const TRENDING_TOPICS: TrendingTopic[] = [
  { id: 't1', tag: '#FinaleWeek', posts: 12_400, change: 186, category: 'movies-tv' },
  { id: 't2', tag: '#KottuRankings', posts: 8_210, change: 64, category: 'food' },
  { id: 't3', tag: '#ReplyAllFail', posts: 6_930, change: 240, category: 'gossip' },
  { id: 't4', tag: '#FantasyWeek6', posts: 5_880, change: 32, category: 'sports' },
  { id: 't5', tag: '#LightsFest', posts: 4_100, change: 120, category: 'events' },
  { id: 't6', tag: '#FrameworkDrama', posts: 3_760, change: 75, category: 'technology' },
  { id: 't7', tag: '#MonsoonMood', posts: 2_240, change: -8, category: 'lifestyle' },
  { id: 't8', tag: '#EllaTrain', posts: 1_980, change: 15, category: 'travel' },
]

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'p1', authorId: 'u7', groupId: 'g9', topic: '#ReplyAllFail',
    text: 'Tea Time story of the week ☕ Someone replied-all "who invited this guy" to the CEO\'s welcome email. The CEO\'s reply? "Me neither, but here I am." Absolute legend.',
    createdAt: minutesAgo(64), likes: 482, comments: 96, shares: 41, audience: 'group',
  },
  {
    id: 'p2', authorId: 'u3', topic: '#EllaTrain',
    text: '6am at Nine Arch Bridge. No crowds, just mist and the morning train. Worth every lost hour of sleep.',
    image: 'https://picsum.photos/seed/gpf-ella/900/560',
    createdAt: hoursAgo(3), likes: 1_204, comments: 88, shares: 132, audience: 'public',
  },
  {
    id: 'p3', authorId: 'u10', groupId: 'g17', topic: '#KottuRankings',
    text: 'Official ranking update 📋 The new Wellawatte spot just took #2. Cheese kottu 9.4/10. Full sheet in the group!',
    createdAt: hoursAgo(5), likes: 655, comments: 140, shares: 58, audience: 'public',
  },
  {
    id: 'p4', authorId: 'u16', groupId: 'g3', topic: '#FinaleWeek',
    text: 'Casting rumour alert 🚨 The agency just posted a teaser with a very familiar silhouette. Theories in the Spill Room!',
    createdAt: hoursAgo(7), likes: 2_031, comments: 412, shares: 260, audience: 'public',
  },
  {
    id: 'p5', authorId: 'u14', groupId: 'g2', topic: '#FrameworkDrama',
    text: 'Great write-up on what happens when a deploy takes down an entire cluster. Required reading before Friday deploys 😅',
    link: { url: 'https://example.com/postmortem', title: 'Why our deploy took down the whole cluster', domain: 'example.com', image: 'https://picsum.photos/seed/gpf-server/600/320' },
    createdAt: hoursAgo(10), likes: 318, comments: 47, shares: 90, audience: 'public',
  },
  {
    id: 'p6', authorId: 'u5', groupId: 'g13', topic: '#LightsFest',
    text: 'This weekend: night market at the waterfront, indie gig in Kollupitiya and a pottery pop-up. Who\'s coming? 🎉',
    image: 'https://picsum.photos/seed/gpf-market/900/560',
    createdAt: hoursAgo(14), likes: 540, comments: 73, shares: 49, audience: 'public',
  },
]
