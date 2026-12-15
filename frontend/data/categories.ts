import type { Category, CategoryId } from '~/types'

export const CATEGORIES: Category[] = [
  { id: 'entertainment', name: 'Entertainment', emoji: '🎭', color: 'bg-pink-100 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300' },
  { id: 'technology', name: 'Technology', emoji: '💻', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300' },
  { id: 'education', name: 'Education', emoji: '📚', color: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  { id: 'lifestyle', name: 'Lifestyle', emoji: '🌿', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' },
  { id: 'travel', name: 'Travel', emoji: '✈️', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300' },
  { id: 'food', name: 'Food', emoji: '🍜', color: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300' },
  { id: 'sports', name: 'Sports', emoji: '🏏', color: 'bg-lime-100 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300' },
  { id: 'gaming', name: 'Gaming', emoji: '🎮', color: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300' },
  { id: 'movies-tv', name: 'Movies & TV', emoji: '🎬', color: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300' },
  { id: 'music', name: 'Music', emoji: '🎧', color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️', color: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  { id: 'local', name: 'Local Communities', emoji: '🏘️', color: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-300' },
  { id: 'events', name: 'Events', emoji: '🎉', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/15 dark:text-yellow-300' },
  { id: 'gossip', name: 'General Gossip', emoji: '🗣️', color: 'bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300' },
  { id: 'other', name: 'Other', emoji: '✨', color: 'bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200' },
]

export const categoryById = (id: CategoryId): Category =>
  CATEGORIES.find(c => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1]!
