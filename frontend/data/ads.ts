import type { Advertisement } from '~/types'
import { daysAgo } from '~/utils/time'

const img = (seed: string, w = 800, h = 450) => `https://picsum.photos/seed/ad-${seed}/${w}/${h}`
const daysAhead = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString()

/** All advertisers are fictional brands created for this prototype. */
export const ADS: Advertisement[] = [
  {
    id: 'ad1', advertiser: 'NovaTech', logo: '💻', title: 'NovaBook Air X — 18-hour battery',
    body: 'Thin, silent and seriously fast. Student pricing from LKR 289,000 this month only.',
    image: img('laptop'), cta: 'Shop now', url: '#', category: 'technology',
    placements: ['feed', 'sidebar'], status: 'active', impressions: 184_200, clicks: 4_120, budget: 450_000, spent: 312_400,
    startDate: daysAgo(12), endDate: daysAhead(18),
  },
  {
    id: 'ad2', advertiser: 'Pulse Audio', logo: '🎧', title: 'Pulse Buds Pro with adaptive ANC',
    body: 'Block out the noise, keep the gossip. Free carry case for Gappora members.',
    image: img('earbuds'), cta: 'Learn more', url: '#', category: 'technology',
    placements: ['discover-card'], status: 'active', impressions: 96_800, clicks: 2_310, budget: 250_000, spent: 141_900,
    startDate: daysAgo(8), endDate: daysAhead(22),
  },
  {
    id: 'ad3', advertiser: 'CartNest', logo: '🛒', title: 'Year-End Mega Sale — up to 60% off',
    body: 'Electronics, fashion and home essentials. Free island-wide delivery over LKR 5,000.',
    image: img('sale'), cta: 'Browse deals', url: '#', category: 'shopping',
    placements: ['banner', 'feed'], status: 'active', impressions: 322_500, clicks: 9_880, budget: 900_000, spent: 655_000,
    startDate: daysAgo(5), endDate: daysAhead(10),
  },
  {
    id: 'ad4', advertiser: 'Stylo Lane', logo: '👗', title: 'The Resort Edit is here',
    body: 'Linen, prints and beach-ready looks designed in Colombo.',
    image: img('fashion'), cta: 'Explore', url: '#', category: 'shopping',
    placements: ['sidebar'], status: 'active', impressions: 71_400, clicks: 1_540, budget: 180_000, spent: 92_300,
    startDate: daysAgo(15), endDate: daysAhead(15),
  },
  {
    id: 'ad5', advertiser: 'Colombo Lights Fest', logo: '🎆', title: 'Colombo Lights Fest 2027 — early bird tickets',
    body: 'Three nights of music, food stalls and light art on the waterfront. 25% off until Friday.',
    image: img('festival'), cta: 'Get tickets', url: '#', category: 'events',
    placements: ['community-announcement', 'feed'], status: 'active', impressions: 142_000, clicks: 6_020, budget: 400_000, spent: 233_100,
    startDate: daysAgo(3), endDate: daysAhead(25),
  },
  {
    id: 'ad6', advertiser: 'Spice Route Kitchen', logo: '🍛', title: 'Sunday Rice & Curry Feast',
    body: '12 curries, one table. Book a group table for 6+ and dessert is on us.',
    image: img('curry'), cta: 'Reserve', url: '#', category: 'restaurants',
    placements: ['discover-card', 'sidebar'], status: 'active', impressions: 58_900, clicks: 2_870, budget: 120_000, spent: 64_200,
    startDate: daysAgo(10), endDate: daysAhead(20),
  },
  {
    id: 'ad7', advertiser: 'Burger Republic', logo: '🍔', title: 'Two smash burgers for the price of one',
    body: 'Every Tuesday at all outlets. Show this ad at the counter.',
    image: img('burger'), cta: 'Find outlet', url: '#', category: 'restaurants',
    placements: ['feed'], status: 'paused', impressions: 44_100, clicks: 1_900, budget: 100_000, spent: 51_000,
    startDate: daysAgo(20), endDate: daysAhead(4),
  },
  {
    id: 'ad8', advertiser: 'StreamVerse', logo: '🎬', title: 'Binge the whole season tonight',
    body: 'The drama everyone is gossiping about — now streaming. First month free.',
    image: img('stream'), cta: 'Start free trial', url: '#', category: 'entertainment',
    placements: ['banner'], status: 'active', impressions: 210_700, clicks: 7_420, budget: 600_000, spent: 402_800,
    startDate: daysAgo(14), endDate: daysAhead(16),
  },
  {
    id: 'ad9', advertiser: 'SkillForge Academy', logo: '🎓', title: 'Become a full-stack developer in 16 weeks',
    body: 'Live mentor sessions, real projects and career support. Scholarships available.',
    image: img('course'), cta: 'Apply now', url: '#', category: 'education',
    placements: ['group-recommendation', 'feed'], status: 'active', impressions: 88_300, clicks: 3_050, budget: 300_000, spent: 120_700,
    startDate: daysAgo(6), endDate: daysAhead(40),
  },
  {
    id: 'ad10', advertiser: 'LinguaLeap', logo: '🗣️', title: 'Speak Korean in 10 minutes a day',
    body: 'Perfect for K-drama fans. Bite-sized lessons with native speakers.',
    image: img('language'), cta: 'Try free', url: '#', category: 'education',
    placements: ['sidebar', 'discover-card'], status: 'review', impressions: 0, clicks: 0, budget: 150_000, spent: 0,
    startDate: daysAhead(2), endDate: daysAhead(32),
  },
]
