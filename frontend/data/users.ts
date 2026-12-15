import type { User } from '~/types'
import { daysAgo, hoursAgo, minutesAgo } from '~/utils/time'

const avatar = (n: number) => `https://i.pravatar.cc/160?img=${n}`

/** The signed-in demo user. Mock login overrides name/username. */
export const CURRENT_USER: User = {
  id: 'me',
  name: 'Ishara Fernando',
  username: 'ishara',
  avatar: avatar(47),
  cover: 'https://picsum.photos/seed/gappora-cover/1200/400',
  bio: 'Product designer by day, gossip curator by night ☕ Always hunting for the best kottu in Colombo.',
  location: 'Colombo, Sri Lanka',
  status: 'online',
  lastSeen: minutesAgo(0),
  joinedAt: daysAgo(412),
  interests: ['technology', 'food', 'movies-tv', 'travel', 'music', 'gossip'],
  level: 12,
  xp: 5620,
  gappiesCount: 14,
  groupsCount: 6,
  verified: true,
}

export const USERS: User[] = [
  { id: 'u1', name: 'Nethmi Jayasinghe', username: 'nethmi.j', avatar: avatar(5), bio: 'UX writer · K-drama addict · will review your café', location: 'Colombo', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(380), interests: ['movies-tv', 'food', 'lifestyle'], level: 14, xp: 5920, gappiesCount: 212, groupsCount: 9, mutualGappies: 18, verified: true },
  { id: 'u2', name: 'Ravindu Silva', username: 'ravindu', avatar: avatar(12), bio: 'Backend dev. Cricket stats nerd. Coffee > sleep.', location: 'Kandy', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(300), interests: ['technology', 'sports', 'gaming'], level: 11, xp: 4310, gappiesCount: 156, groupsCount: 7, mutualGappies: 11 },
  { id: 'u3', name: 'Aisha Rahman', username: 'aisha.r', avatar: avatar(9), bio: 'Travel photographer 📸 34 countries and counting', location: 'Galle', status: 'away', lastSeen: minutesAgo(14), joinedAt: daysAgo(510), interests: ['travel', 'lifestyle', 'food'], level: 16, xp: 7240, gappiesCount: 488, groupsCount: 12, mutualGappies: 7, verified: true },
  { id: 'u4', name: 'Dinuka Wickramasinghe', username: 'dinuka.w', avatar: avatar(13), bio: 'Final-year CS student. Building things that sometimes work.', location: 'Moratuwa', status: 'offline', lastSeen: hoursAgo(2), joinedAt: daysAgo(190), interests: ['education', 'technology', 'gaming'], level: 8, xp: 2890, gappiesCount: 98, groupsCount: 5, mutualGappies: 9 },
  { id: 'u5', name: 'Sachini Perera', username: 'sachini', avatar: avatar(16), bio: 'Event planner. If there is a party, I probably organised it 🎉', location: 'Colombo', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(275), interests: ['events', 'music', 'lifestyle'], level: 13, xp: 5410, gappiesCount: 340, groupsCount: 8, mutualGappies: 22 },
  { id: 'u6', name: 'Arjun Mehta', username: 'arjun.m', avatar: avatar(14), bio: 'Indie musician · guitar, synths and too many pedals', location: 'Negombo', status: 'offline', lastSeen: hoursAgo(5), joinedAt: daysAgo(150), interests: ['music', 'entertainment'], level: 7, xp: 2210, gappiesCount: 77, groupsCount: 4, mutualGappies: 3 },
  { id: 'u7', name: 'Tharushi Gunawardena', username: 'tharushi.g', avatar: avatar(20), bio: 'Plant mom 🌱 Yoga at 6am. Gossip at 6pm.', location: 'Kandy', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(220), interests: ['lifestyle', 'gossip'], level: 10, xp: 3950, gappiesCount: 189, groupsCount: 6, mutualGappies: 14 },
  { id: 'u8', name: 'Kasun Bandara', username: 'kasunb', avatar: avatar(15), bio: 'Weekend cricketer, weekday accountant.', location: 'Kurunegala', status: 'offline', lastSeen: daysAgo(1), joinedAt: daysAgo(400), interests: ['sports', 'local'], level: 9, xp: 3320, gappiesCount: 120, groupsCount: 5, mutualGappies: 6 },
  { id: 'u9', name: 'Maya Chen', username: 'mayachen', avatar: avatar(23), bio: 'Data scientist. I make charts that tell secrets 📊', location: 'Singapore', status: 'away', lastSeen: minutesAgo(32), joinedAt: daysAgo(330), interests: ['technology', 'education', 'travel'], level: 15, xp: 6480, gappiesCount: 264, groupsCount: 10, mutualGappies: 5, verified: true },
  { id: 'u10', name: 'Shehan Fonseka', username: 'shehan.f', avatar: avatar(33), bio: 'Street food hunter. Rating every kottu on the island.', location: 'Colombo', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(260), interests: ['food', 'travel', 'local'], level: 12, xp: 4720, gappiesCount: 301, groupsCount: 9, mutualGappies: 16 },
  { id: 'u11', name: 'Ishani de Silva', username: 'ishani.ds', avatar: avatar(25), bio: 'Bookworm, tea snob, part-time poet.', location: 'Matara', status: 'offline', lastSeen: hoursAgo(9), joinedAt: daysAgo(140), interests: ['education', 'lifestyle'], level: 6, xp: 1840, gappiesCount: 64, groupsCount: 3, mutualGappies: 4 },
  { id: 'u12', name: 'Lahiru Herath', username: 'lahiru.h', avatar: avatar(52), bio: 'FPS gamer. Streamer on weekends 🎮', location: 'Gampaha', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(98), interests: ['gaming', 'technology', 'entertainment'], level: 9, xp: 3080, gappiesCount: 143, groupsCount: 6, mutualGappies: 8 },
  { id: 'u13', name: 'Zara Khan', username: 'zarak', avatar: avatar(44), bio: 'Fashion & thrift finds. Sustainable style only ♻️', location: 'Colombo', status: 'offline', lastSeen: hoursAgo(1), joinedAt: daysAgo(210), interests: ['shopping', 'lifestyle'], level: 10, xp: 3720, gappiesCount: 276, groupsCount: 7, mutualGappies: 12 },
  { id: 'u14', name: 'Chamod Dissanayake', username: 'chamod.d', avatar: avatar(59), bio: 'Mobile dev · Flutter & Vue. Ask me about side projects.', location: 'Kandy', status: 'away', lastSeen: minutesAgo(48), joinedAt: daysAgo(170), interests: ['technology', 'education'], level: 11, xp: 4180, gappiesCount: 132, groupsCount: 6, mutualGappies: 10 },
  { id: 'u15', name: 'Olivia Bennett', username: 'olivia.b', avatar: avatar(32), bio: 'Expat in Sri Lanka 🌴 Surf, sunsets and slow travel.', location: 'Weligama', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(80), interests: ['travel', 'lifestyle', 'food'], level: 8, xp: 2640, gappiesCount: 92, groupsCount: 4, mutualGappies: 5 },
  { id: 'u16', name: 'Pasindu Weerasinghe', username: 'pasindu', avatar: avatar(57), bio: 'Film student. Reviewing every movie I watch, no spoilers.', location: 'Colombo', status: 'offline', lastSeen: hoursAgo(3), joinedAt: daysAgo(60), interests: ['movies-tv', 'entertainment'], level: 5, xp: 1420, gappiesCount: 58, groupsCount: 4, mutualGappies: 7 },
  { id: 'u17', name: 'Hiruni Senanayake', username: 'hiruni.s', avatar: avatar(29), bio: 'Med student 🩺 surviving on iced coffee.', location: 'Peradeniya', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(115), interests: ['education', 'music'], level: 7, xp: 2380, gappiesCount: 110, groupsCount: 5, mutualGappies: 9 },
  { id: 'u18', name: 'Daniel Ortiz', username: 'dan.ortiz', avatar: avatar(60), bio: 'Startup founder. Ex-backpacker. Always building.', location: 'Colombo', status: 'offline', lastSeen: daysAgo(2), joinedAt: daysAgo(45), interests: ['technology', 'travel'], level: 6, xp: 1990, gappiesCount: 205, groupsCount: 5, mutualGappies: 3 },
  { id: 'u19', name: 'Senuri Abeysekara', username: 'senuri', avatar: avatar(31), bio: 'Baker 🧁 Custom cakes & bad puns.', location: 'Negombo', status: 'away', lastSeen: minutesAgo(20), joinedAt: daysAgo(130), interests: ['food', 'events', 'shopping'], level: 9, xp: 3150, gappiesCount: 167, groupsCount: 6, mutualGappies: 13 },
  { id: 'u20', name: 'Yohan Mendis', username: 'yohan.m', avatar: avatar(68), bio: 'Sports journalist. Fact-checking your cricket takes.', location: 'Colombo', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(350), interests: ['sports', 'entertainment', 'local'], level: 13, xp: 5280, gappiesCount: 420, groupsCount: 8, mutualGappies: 15, verified: true },
  { id: 'u21', name: 'Nadeesha Rathnayake', username: 'nadeesha', avatar: avatar(26), bio: 'HR by profession, matchmaker by passion 💌', location: 'Colombo', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(70), interests: ['gossip', 'lifestyle', 'events'], level: 7, xp: 2280, gappiesCount: 188, groupsCount: 6, mutualGappies: 8 },
  { id: 'u22', name: 'Ethan Brooks', username: 'ethanb', avatar: avatar(51), bio: 'Game dev. Pixel art enthusiast.', location: 'Melbourne', status: 'offline', lastSeen: hoursAgo(11), joinedAt: daysAgo(40), interests: ['gaming', 'technology'], level: 5, xp: 1300, gappiesCount: 76, groupsCount: 3, mutualGappies: 2 },
  { id: 'u23', name: 'Kavya Iyer', username: 'kavya.i', avatar: avatar(45), bio: 'Classical dancer & music teacher 🎶', location: 'Chennai', status: 'online', lastSeen: minutesAgo(0), joinedAt: daysAgo(55), interests: ['music', 'education', 'events'], level: 6, xp: 1760, gappiesCount: 94, groupsCount: 4, mutualGappies: 4 },
  { id: 'u24', name: 'Ruwan Karunaratne', username: 'ruwan.k', avatar: avatar(53), bio: 'Wildlife guide in Yala 🐆 Leopard spotting is my cardio.', location: 'Tissamaharama', status: 'offline', lastSeen: daysAgo(3), joinedAt: daysAgo(240), interests: ['travel', 'local'], level: 10, xp: 3560, gappiesCount: 230, groupsCount: 5, mutualGappies: 6 },
]

/** Initial social graph for the demo user */
export const INITIAL_GAPPIES = ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9', 'u10', 'u11', 'u12', 'u13', 'u14']
export const INITIAL_INCOMING = [
  { id: 'r1', userId: 'u21', createdAt: minutesAgo(25), message: 'Hey! Saw you in Office Tea Time — your takes are 🔥' },
  { id: 'r2', userId: 'u23', createdAt: hoursAgo(6), message: 'Would love to connect over music!' },
  { id: 'r3', userId: 'u15', createdAt: daysAgo(1) },
]
export const INITIAL_SENT = [
  { id: 's1', userId: 'u18', createdAt: hoursAgo(20) },
  { id: 's2', userId: 'u24', createdAt: daysAgo(2) },
]
export const INITIAL_BLOCKED: string[] = []
