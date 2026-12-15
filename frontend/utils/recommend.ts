import type { CategoryId, Group, TrendingTopic } from '~/types'
import { activityScore } from './activity'

export interface RecommendContext {
  interests: CategoryId[]
  joinedGroups: Group[]
  trending: TrendingTopic[]
}

export interface Recommendation {
  group: Group
  score: number
  reasons: string[]
}

/**
 * Simulated recommendation engine.
 * Combines interest match, similarity to joined communities,
 * trending-topic overlap and the group's own activity.
 */
export function recommendGroups(candidates: Group[], ctx: RecommendContext): Recommendation[] {
  const joinedCats = new Set(ctx.joinedGroups.map(g => g.category))
  const joinedTags = new Set(ctx.joinedGroups.flatMap(g => g.tags))
  const trendingTags = new Set(ctx.trending.map(t => t.tag.toLowerCase().replace('#', '')))
  const trendingCats = new Set(ctx.trending.map(t => t.category))

  return candidates
    .map((group) => {
      let score = 0
      const reasons: string[] = []
      if (ctx.interests.includes(group.category)) {
        score += 35
        reasons.push('Matches your interests')
      }
      if (joinedCats.has(group.category)) {
        score += 15
        reasons.push('Similar to groups you joined')
      }
      const tagOverlap = group.tags.filter(t => joinedTags.has(t)).length
      if (tagOverlap) {
        score += tagOverlap * 6
        if (!reasons.length) reasons.push('Based on your activity')
      }
      if (group.tags.some(t => trendingTags.has(t.toLowerCase())) || trendingCats.has(group.category)) {
        score += 12
        reasons.push('Trending topic')
      }
      score += activityScore(group) * 0.3
      if (!reasons.length) reasons.push('Popular on Gappora')
      return { group, score: Math.round(score), reasons }
    })
    .sort((a, b) => b.score - a.score)
}
