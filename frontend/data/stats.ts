/**
 * Weekly activity stats used for the ranking badges (dummy data).
 * The signed-in user's numbers are tracked live in useBadges().
 */
export interface UserStats {
  chatsStarted: number
  messagesSent: number
  reactionsReceived: number
  groupsCreated: number
  goppas: number
  streak: number
}

export const WEEKLY_STATS: Record<string, UserStats> = {
  u1: { chatsStarted: 9, messagesSent: 262, reactionsReceived: 141, groupsCreated: 2, goppas: 6, streak: 21 },
  u2: { chatsStarted: 7, messagesSent: 188, reactionsReceived: 64, groupsCreated: 2, goppas: 3, streak: 12 },
  u3: { chatsStarted: 5, messagesSent: 120, reactionsReceived: 158, groupsCreated: 2, goppas: 9, streak: 30 },
  u4: { chatsStarted: 4, messagesSent: 97, reactionsReceived: 30, groupsCreated: 1, goppas: 1, streak: 5 },
  u5: { chatsStarted: 10, messagesSent: 241, reactionsReceived: 96, groupsCreated: 1, goppas: 5, streak: 15 },
  u6: { chatsStarted: 2, messagesSent: 44, reactionsReceived: 18, groupsCreated: 1, goppas: 2, streak: 3 },
  u7: { chatsStarted: 8, messagesSent: 203, reactionsReceived: 122, groupsCreated: 3, goppas: 4, streak: 26 },
  u8: { chatsStarted: 3, messagesSent: 61, reactionsReceived: 22, groupsCreated: 0, goppas: 1, streak: 2 },
  u9: { chatsStarted: 10, messagesSent: 150, reactionsReceived: 77, groupsCreated: 0, goppas: 4, streak: 9 },
  u10: { chatsStarted: 6, messagesSent: 177, reactionsReceived: 103, groupsCreated: 1, goppas: 7, streak: 18 },
  u11: { chatsStarted: 1, messagesSent: 38, reactionsReceived: 12, groupsCreated: 0, goppas: 0, streak: 1 },
  u12: { chatsStarted: 4, messagesSent: 132, reactionsReceived: 41, groupsCreated: 1, goppas: 2, streak: 7 },
  u13: { chatsStarted: 5, messagesSent: 141, reactionsReceived: 88, groupsCreated: 1, goppas: 6, streak: 11 },
  u14: { chatsStarted: 6, messagesSent: 118, reactionsReceived: 52, groupsCreated: 1, goppas: 2, streak: 14 },
  u15: { chatsStarted: 3, messagesSent: 72, reactionsReceived: 34, groupsCreated: 0, goppas: 3, streak: 4 },
  u16: { chatsStarted: 4, messagesSent: 109, reactionsReceived: 60, groupsCreated: 1, goppas: 8, streak: 6 },
  u17: { chatsStarted: 2, messagesSent: 66, reactionsReceived: 25, groupsCreated: 0, goppas: 1, streak: 8 },
  u18: { chatsStarted: 3, messagesSent: 40, reactionsReceived: 15, groupsCreated: 1, goppas: 1, streak: 2 },
  u19: { chatsStarted: 4, messagesSent: 93, reactionsReceived: 70, groupsCreated: 0, goppas: 3, streak: 10 },
  u20: { chatsStarted: 14, messagesSent: 230, reactionsReceived: 117, groupsCreated: 1, goppas: 5, streak: 24 },
  u21: { chatsStarted: 7, messagesSent: 158, reactionsReceived: 49, groupsCreated: 0, goppas: 2, streak: 6 },
  u22: { chatsStarted: 1, messagesSent: 25, reactionsReceived: 6, groupsCreated: 0, goppas: 0, streak: 1 },
  u23: { chatsStarted: 2, messagesSent: 58, reactionsReceived: 21, groupsCreated: 0, goppas: 1, streak: 3 },
  u24: { chatsStarted: 2, messagesSent: 35, reactionsReceived: 19, groupsCreated: 0, goppas: 2, streak: 2 },
}

/** Starting numbers for the signed-in demo user (they grow as you use the app) */
export const MY_BASE_STATS = { chatsStarted: 11, messagesSent: 214, reactionsReceived: 82, groupsCreated: 1, goppas: 7 }
