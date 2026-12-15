# Gappora — Phase 1 (Frontend)

> **Share the buzz. Find your people.**

Gappora is a social gossip and community chat platform. This repository holds **Phase 1**:
a complete, interactive frontend built with Nuxt, using dummy data, mock authentication and
simulated real-time chat. There is no backend or database yet.

## Run it

Requires **Node.js 22.17.0** or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build  → node .output/server/index.mjs
npm run typecheck  # vue-tsc type check
```

**Demo login:** any e-mail address plus any password of 6 or more characters (pre-filled).
To restore the original sample data, use **Settings → Account → Reset demo data**.

## Tech stack

| Concern | Choice |
|---|---|
| Framework | Nuxt 4.4 (the newest line that supports Node 22.17), Vue 3.5, TypeScript (strict) |
| Styling | Tailwind CSS 3 via `@nuxtjs/tailwindcss`, custom design tokens, class-based dark mode |
| Icons | `lucide-vue-next` |
| Charts | Hand-built SVG/HTML components (no chart library) |
| State | Composables backed by module-level reactive stores, saved to `localStorage` |
| Rendering | SPA (`ssr: false`), because all Phase 1 state lives in the browser |

## Project structure

```
assets/css/main.css      Design system: surfaces, buttons, inputs, chips, transitions
components/
  ads/                   SponsoredCard (feed, sidebar, discover, banner, announcement), AdMenu
  auth/                  AuthShell (split-screen login/register)
  badges/                UserBadges (ranking badge chips shown next to names)
  brand/                 GapporaMark (SVG symbol), GapporaLogo (symbol + wordmark), SplashScreen
  charts/                AreaChart, BarChart, Sparkline, ActivityDonut
  chat/                  ConversationItem, MessageBubble, MessageComposer, ChatInfoPanel,
                         ForwardModal, NewChatModal, MessageActionSheet
  feed/                  PostCard
  gamification/          BadgeIcon, AchievementPopup (promotion + achievement + level-up)
  gappies/               GappyCard
  groups/                GroupCard, GroupPreviewModal, JoinButton
  layout/                AppSidebar, AppTopbar, GlobalSearch, MobileBottomNav, DiscoveryPanel
  notifications/         NotificationItem
  ui/                    Avatar, Modal, Menu, Tabs, Toggle, Progress, Skeleton, Empty,
                         Toast host, Confirm dialog, StatCard, ActivityBadge, CategoryChip
composables/             useAuth, useChat, useBadges, useGroups, useGappies, useGamification,
                         useAds, useNotifications, useFeed, useSettings, useTheme, useToast,
                         useConfirm, persist (localStorage-backed refs)
data/                    users, groups, conversations, ads, notifications, gamification, stats,
                         feed, categories, admin   ← all dummy data, centralised
layouts/                 default (app shell), blank (auth), admin
middleware/              auth.global.ts (route guard; signed-out users go to /login)
pages/                   see "Pages" below
plugins/                 live-simulation (incoming messages), appearance (text size, reduce motion)
public/                  favicon.svg, brand/ (icon + light and dark logo SVGs)
types/                   Domain types shared across data, stores and UI
utils/                   activity classification, recommendation engine, time formatting, nav,
                         chat (status words, sender colours)
```

## Pages

| Route | Purpose |
|---|---|
| `/` | Opens **Chats** (or the login page when signed out). A splash screen plays once per session |
| `/login`, `/register` | Mock auth; registration includes interest picking |
| `/chats`, `/chats/:id` | **The home screen.** Chat list and conversation (with the info panel) |
| `/goppa` | "Start a Goppa": a 4-step share wizard (the **New** button) |
| `/discover` | Two tabs. **Groups:** search, filters and recommendations. **Updates:** the Buzz feed |
| `/groups`, `/groups/create`, `/groups/:id` | My groups, group creation, group page |
| `/gappies` | Friends: mine, online, recent, suggested, requests, sent, blocked |
| `/rewards` | **Badges & rankings:** weekly leaderboards, your standing, how to earn badges, plus level, daily gift and achievements |
| `/notifications` | Notification centre and preferences |
| `/profile`, `/profile/:id` | Own profile (editable) and other users' profiles |
| `/settings` | Account, privacy, notifications, chat, appearance, blocked users, ads, security |
| `/admin/*` | Admin preview: overview, users, moderation, advertising |
| `/home` | Old dashboard URL; it now redirects to `/chats` |

## Key design decisions

- **Activity classification** (`utils/activity.ts`): each group gets a 0–100 score from message velocity (50%), the share of members who are active (35%) and weekly growth (15%). A score of 60 or more is **Tooping**, 30 or more is **Miding**, and anything lower is **Looding**. Each class has its own colour, icon and badge.
- **Recommendations** (`utils/recommend.ts`): candidate groups are scored on interest match, similarity to the groups you joined, overlap with trending topics, and activity.
- **Ranking badges (promotions)** (`composables/useBadges.ts`): each week people are ranked in seven lists:

  | Badge | What counts |
  |---|---|
  | 🚀 Top Chat Starter | Chats started |
  | 💬 Top Messenger | Messages sent |
  | ❤️ Most Loved | Reactions received |
  | 🤝 Top Connector | Gappies |
  | 🏠 Group Builder | Groups created |
  | 📣 Top Goppa | Goppas shared |
  | 🔥 Streak Star | Daily streak |

  - The top 3 in each list get a Gold, Silver or Bronze badge. It appears next to the person's name in the chat list, chat header, group messages, chat details, Gappy cards, feed posts, search, the top bar and (most prominently) their profile.
  - Moving into the top 3 shows a "You were promoted!" popup and sends a notification.
  - Only the first 60 messages a day count, so spamming can't win a badge.
- **Made for every age:**
  - Every navigation icon has a written label.
  - Message status is written in words ("Sent", "Delivered", "Seen").
  - Tapping a message opens one menu with big, labelled actions.
  - One-tap quick replies sit above the composer, next to a clearly labelled **Send** button.
  - A whole-app text size setting (Normal, Large, Extra large) is in Settings → Appearance.
- **Healthy gamification:** XP from messages is capped at 20 per day. Group competitions score helpful replies and welcoming new members, not message volume.
- **Advertising rules:** ads never appear inside chat threads, the composer or the message list, and are never full-screen. Each ad slot holds one ad, and a screen has at most two ad slots in its main column. Every ad is labelled "Sponsored" and can be hidden or reported. Hiding an ad collapses its slot (with Undo) instead of swapping in another ad. Ad topics can be managed in Settings.

## Phase 1 limitations

- No backend, database or real authentication. All data is dummy data saved in `localStorage`.
- "Real-time" behaviour is simulated: typing indicators, auto-replies, message status changes, accepted requests, approved join requests, and occasional incoming messages (this can be turned off in Settings → Chat).
- Uploaded images use temporary `blob:` URLs, so they don't survive a page reload.
- Voice notes, calls, comments, external links, downloads, social login and password reset are UI-only.
- Sample avatars and covers come from pravatar.cc and picsum.photos. Without internet access the app shows initials and gradients instead.
- Admin actions only change local state, and there is no audit log.
- SSR is turned off. Phase 2 can turn it back on for public pages (SEO).
