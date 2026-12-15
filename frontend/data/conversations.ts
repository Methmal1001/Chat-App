import type { Conversation, Message, Attachment, Reaction } from '~/types'
import { minutesAgo } from '~/utils/time'

export const INITIAL_CONVERSATIONS: Conversation[] = [
  // ── Direct conversations (10)
  { id: 'c1', type: 'direct', participantId: 'u1', unread: 2, muted: false, archived: false, pinned: true, typing: [] },
  { id: 'c2', type: 'direct', participantId: 'u2', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c3', type: 'direct', participantId: 'u3', unread: 1, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c4', type: 'direct', participantId: 'u5', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c5', type: 'direct', participantId: 'u10', unread: 3, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c6', type: 'direct', participantId: 'u7', unread: 0, muted: true, archived: false, pinned: false, typing: [] },
  { id: 'c7', type: 'direct', participantId: 'u9', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c8', type: 'direct', participantId: 'u12', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c9', type: 'direct', participantId: 'u4', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'c10', type: 'direct', participantId: 'u8', unread: 0, muted: false, archived: true, pinned: false, typing: [] },
  // ── Group conversations (6)
  { id: 'gc2', type: 'group', groupId: 'g2', unread: 12, muted: false, archived: false, pinned: true, typing: [] },
  { id: 'gc3', type: 'group', groupId: 'g3', unread: 5, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'gc4', type: 'group', groupId: 'g4', unread: 0, muted: true, archived: false, pinned: false, typing: [] },
  { id: 'gc9', type: 'group', groupId: 'g9', unread: 4, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'gc14', type: 'group', groupId: 'g14', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
  { id: 'gc1', type: 'group', groupId: 'g1', unread: 0, muted: false, archived: false, pinned: false, typing: [] },
]

let seq = 0
const r = (emoji: string, ...userIds: string[]): Reaction => ({ emoji, userIds })
function m(
  conversationId: string,
  senderId: string,
  text: string,
  mins: number,
  extra: Partial<Message> = {},
): Message {
  seq += 1
  return {
    id: `m${seq}`,
    conversationId,
    senderId,
    text,
    createdAt: minutesAgo(mins),
    status: senderId === 'me' ? (mins > 30 ? 'read' : 'delivered') : 'read',
    reactions: [],
    ...extra,
  }
}
const photo = (seed: string): Attachment => ({ type: 'image', url: `https://picsum.photos/seed/gpm-${seed}/640/480`, name: `${seed}.jpg` })
const doc = (name: string, size: string): Attachment => ({ type: 'document', url: '#', name, size })
const voice = (duration: number): Attachment => ({ type: 'voice', url: '#', duration })

export const INITIAL_MESSAGES: Message[] = [
  // c1 – Nethmi (café + K-drama gossip)
  m('c1', 'u1', 'Okay you will NOT believe who I saw at the new rooftop café 👀', 190),
  m('c1', 'me', 'Don\'t leave me hanging! Who??', 188),
  m('c1', 'u1', 'Our old team lead… on what was very clearly a first date 😂', 186, { reactions: [r('😂', 'me')] }),
  m('c1', 'me', 'Stop. The one who said he "doesn\'t believe in cafés"?', 185),
  m('c1', 'u1', 'THE SAME ONE. Also the place is gorgeous, sending pics', 120, { attachments: [photo('rooftop')] }),
  m('c1', 'me', 'Wow that view though 😍 Adding it to the Saturday crawl list', 118, { reactions: [r('❤️', 'u1')] }),
  m('c1', 'u1', 'Yesss. Also did you finish episode 12?', 9),
  m('c1', 'u1', 'Because we NEED to talk about that ending 😭', 8),

  // c2 – Ravindu (tech)
  m('c2', 'u2', 'Did you try the new Nuxt release yet?', 300),
  m('c2', 'me', 'Migrated the side project last night. Way smoother than I expected', 290),
  m('c2', 'u2', 'Nice! Any breaking changes I should watch out for?', 288),
  m('c2', 'me', 'Mostly the folder structure. Here are my notes', 280, { attachments: [doc('nuxt-migration-notes.pdf', '284 KB')] }),
  m('c2', 'u2', 'Legend 🙌 owe you a coffee', 275, { reactions: [r('☕', 'me')] }),
  m('c2', 'me', 'Collecting at the Tech Talk meetup 😄', 60),

  // c3 – Aisha (travel)
  m('c3', 'u3', 'Back from Ella! The train ride was unreal', 1500, { attachments: [photo('ella-train')] }),
  m('c3', 'me', 'Jealous!! Was the Nine Arch bridge crowded?', 1490),
  m('c3', 'u3', 'Went at 6am so had it almost to myself ✨', 1480),
  m('c3', 'u3', 'Planning Knuckles next month — want in?', 35),

  // c4 – Sachini (events)
  m('c4', 'u5', 'Guest list for Friday is locked 🎉', 2900),
  m('c4', 'me', 'Who made the cut 👀', 2890),
  m('c4', 'u5', 'Let\'s just say a certain someone and their ex are BOTH coming', 2880, { reactions: [r('😱', 'me')] }),
  m('c4', 'me', 'This is going to be the event of the year', 2870),
  m('c4', 'u5', '', 400, { attachments: [voice(24)] }),

  // c5 – Shehan (food)
  m('c5', 'u10', 'New kottu spot in Wellawatte. 9/10 already', 60),
  m('c5', 'u10', 'The cheese kottu is life changing', 58),
  m('c5', 'u10', 'Dinner Thursday? I\'ll bring the rating sheet 📋', 4),

  // c6 – Tharushi (muted)
  m('c6', 'u7', 'Morning! Did you water the monstera I gave you? 🌱', 4320),
  m('c6', 'me', 'Every Sunday like you told me 😇', 4300),
  m('c6', 'u7', 'Proud plant grandma moment', 4290, { reactions: [r('🥰', 'me')] }),

  // c7 – Maya (data)
  m('c7', 'u9', 'Made a chart of our group\'s message activity by hour', 700, { attachments: [photo('chart')] }),
  m('c7', 'me', 'Haha 11pm spike is so real', 690),
  m('c7', 'u9', 'Tea Time is basically a night shift 🌙', 680),

  // c8 – Lahiru (gaming)
  m('c8', 'u12', 'Squad up tonight? Ranked grind', 1440),
  m('c8', 'me', 'Only if you promise not to rage quit 😅', 1430),
  m('c8', 'u12', 'No promises 💀', 1428),

  // c9 – Dinuka (study)
  m('c9', 'me', 'How did the final-year presentation go?', 3000),
  m('c9', 'u4', 'Nailed it! The panel loved the demo 🚀', 2980, { reactions: [r('🎉', 'me')] }),
  m('c9', 'me', 'Knew you would 🙌', 2970),

  // c10 – Kasun (archived)
  m('c10', 'u8', 'Thanks for covering the scorebook last weekend!', 20000),
  m('c10', 'me', 'Anytime 🏏', 19990),

  // gc2 – Tech Talk Lanka
  m('gc2', 'u2', 'Monthly meetup is on the 28th. Topic: shipping side projects with Nuxt & AI', 2000, { announcement: true, pinned: true }),
  m('gc2', 'u14', 'Anyone else seeing the new mobile framework drama on tech Twitter? 🍿', 50),
  m('gc2', 'u9', 'The one where two maintainers fork the repo at the same time? Iconic', 48, { reactions: [r('😂', 'u2', 'u4', 'me'), r('🍿', 'u12')] }),
  m('gc2', 'u4', 'As a student this is my favourite soap opera', 46),
  m('gc2', 'u12', 'Meanwhile I\'m still waiting for my code to compile', 40, { reactions: [r('💀', 'u14', 'u9')] }),
  m('gc2', 'u2', 'Reminder: please share sources when posting news 🙏', 30),
  m('gc2', 'u14', 'Here\'s the post-mortem write-up everyone\'s talking about', 22, { attachments: [{ type: 'link', url: 'https://example.com/postmortem', title: 'Why our deploy took down the whole cluster', domain: 'example.com' }] }),

  // gc3 – K-Drama Spill Room
  m('gc3', 'u1', 'Finale watch party Friday 8pm 🍿 spoilers after 10pm only!', 3000, { announcement: true, pinned: true }),
  m('gc3', 'u16', 'Casting rumour: the lead from last season is joining the sequel??', 25),
  m('gc3', 'u7', 'If this is true I\'m cancelling all weekend plans', 22, { reactions: [r('🙌', 'u1', 'u13')] }),
  m('gc3', 'u13', 'Source or it didn\'t happen 😤', 20),
  m('gc3', 'u16', 'Agency posted a cryptic teaser… make of it what you will', 18, { attachments: [photo('teaser')] }),

  // gc4 – Cricket Corner
  m('gc4', 'u20', 'Fantasy league week 6 is open. Lock your team before toss!', 1200, { announcement: true }),
  m('gc4', 'u8', 'Captaincy pick this week?', 300),
  m('gc4', 'u2', 'Going with the in-form opener. Stats don\'t lie 📈', 290),
  m('gc4', 'u20', 'Stats don\'t lie but pitch reports do 😄', 280, { reactions: [r('😂', 'u8', 'me')] }),

  // gc9 – Office Tea Time
  m('gc9', 'me', 'New rule: no real company names in screenshots. Keep it fun, keep it safe ☕', 5000, { announcement: true, pinned: true }),
  m('gc9', 'u7', 'Story time ☕ Someone replied-all "who invited this guy" to the CEO\'s welcome email', 70, { reactions: [r('😱', 'u5', 'u21'), r('😂', 'u13', 'u1', 'me')] }),
  m('gc9', 'u21', 'NO WAY. What happened next??', 66),
  m('gc9', 'u7', 'The CEO replied "me neither, but here I am" 😂', 64, { reactions: [r('👑', 'me', 'u5')] }),
  m('gc9', 'u5', 'Okay that CEO is a legend', 60),
  m('gc9', 'u13', 'Tea Time never disappoints', 12),

  // gc14 – Code & Coffee
  m('gc14', 'u14', 'Mock interview night every Wednesday 7:30pm. Sign-up thread is pinned 📚', 4000, { announcement: true, pinned: true }),
  m('gc14', 'u4', 'Today I learned: debounce vs throttle finally clicked', 200, { reactions: [r('🔥', 'u14', 'me')] }),
  m('gc14', 'me', 'Small wins count! What helped it click?', 195),
  m('gc14', 'u4', 'Drawing the timelines on paper ✍️', 190),
  m('gc14', 'u9', 'Sharing my DSA cheat sheet for anyone prepping', 150, { attachments: [doc('dsa-cheatsheet.pdf', '1.2 MB')] }),

  // gc1 – Colombo Café Hoppers
  m('gc1', 'u10', 'Saturday crawl ☕ meets at Independence Square 9am', 6000, { announcement: true }),
  m('gc1', 'u19', 'Bringing my new lemon drizzle for the group 🍋', 600, { reactions: [r('😋', 'u1', 'u10')] }),
  m('gc1', 'u1', 'Senuri you are a treasure', 590),
]

// Thread a couple of replies for demo purposes
const byText = (t: string) => INITIAL_MESSAGES.find(x => x.text.startsWith(t))!
byText('Stats don\'t lie but').replyToId = byText('Going with the in-form').id
byText('Source or it didn').replyToId = byText('Casting rumour').id

/** Canned replies used to simulate the other side of the conversation */
export const AUTO_REPLIES = [
  'Haha no way 😂',
  'Wait, tell me more 👀',
  'That\'s honestly the best thing I\'ve heard all week',
  'I KNEW it!',
  'Okay but who told you that? 🤔',
  'Sending this to everyone rn',
  'Lol same energy',
  '100% agree',
  'Let\'s catch up over coffee and discuss properly ☕',
  'Screenshot or it didn\'t happen 😄',
]
