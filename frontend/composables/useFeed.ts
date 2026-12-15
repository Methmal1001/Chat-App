import type { FeedPost } from '~/types'
import { INITIAL_POSTS, TRENDING_TOPICS } from '~/data/feed'
import { uid } from '~/utils/time'
import { persistedRef } from './persist'

const posts = persistedRef<FeedPost[]>('feed', () => INITIAL_POSTS)

export function useFeed() {
  function toggleLike(id: string) {
    const p = posts.value.find(x => x.id === id)
    if (!p) return
    p.liked = !p.liked
    p.likes += p.liked ? 1 : -1
  }

  function publish(post: Omit<FeedPost, 'id' | 'createdAt' | 'likes' | 'comments' | 'shares' | 'authorId'>) {
    const p: FeedPost = { ...post, id: uid('p'), authorId: 'me', createdAt: new Date().toISOString(), likes: 0, comments: 0, shares: 0 }
    posts.value.unshift(p)
    return p
  }

  return { posts, trending: TRENDING_TOPICS, toggleLike, publish }
}
