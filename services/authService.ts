
import { UserProfile, AuthProvider, Challenge } from '../types';

const STORAGE_KEY = 'biblioquest_users';
const CURRENT_USER_KEY = 'biblioquest_current_session';

// Default initial state for a new user
const INITIAL_USER_STATE: Partial<UserProfile> = {
  level: 1,
  xp: 0,
  booksRead: [],
  wishlist: [],
  currentTitle: '',
  visitedLocations: [],
  achievements: [
    {
      id: 'quest-1',
      title: 'Genre Explorer',
      description: 'Read 5 books from different genres to unlock.',
      dateEarned: '',
      progress: 0,
      maxProgress: 5,
      imageUrl: 'https://api.dicebear.com/9.x/icons/svg?seed=GenreExplorer&backgroundColor=transparent'
    }
  ],
  quizHistory: [],
  streak: {
    currentCount: 0,
    lastLoginDate: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    maxStreak: 0
  },
  activeChallenges: [
    {
        id: 'ch-1',
        title: 'Sci-Fi September',
        description: 'Read 3 Science Fiction books',
        type: 'genre',
        target: 3,
        current: 1,
        rewardXp: 500,
        icon: 'Rocket'
    },
    {
        id: 'ch-2',
        title: 'Weekend Warrior',
        description: 'Complete 2 quizzes this weekend',
        type: 'quiz_count',
        target: 2,
        current: 0,
        rewardXp: 150,
        icon: 'Swords'
    },
    {
        id: 'ch-3',
        title: 'Consistency King',
        description: 'Maintain a 7-day streak',
        type: 'streak',
        target: 7,
        current: 3,
        rewardXp: 1000,
        icon: 'Flame'
    }
  ],
  shelves: [
      { id: 'default', name: 'My Library', books: [] }
  ]
};

export const authService = {
  // Simulate login with a provider
  login: async (provider: AuthProvider): Promise<UserProfile> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Generate a mock user based on provider
        let mockUser: UserProfile = {
          ...INITIAL_USER_STATE,
          id: `user_${provider}_${Date.now()}`,
          provider,
          name: 'Guest Reader',
          email: '',
          avatar: `https://api.dicebear.com/9.x/avataaars/svg?seed=${Date.now()}`,
          lastSynced: new Date().toISOString()
        } as UserProfile;

        if (provider === 'google') {
          mockUser.name = 'Alex Reader';
          mockUser.email = 'alex.reader@gmail.com';
          mockUser.avatar = 'https://api.dicebear.com/9.x/avataaars/svg?seed=Alex';
          mockUser.xp = 1250;
          mockUser.level = 5;
        } else if (provider === 'apple') {
          mockUser.name = 'Jordan S.';
          mockUser.email = 'jordan.s@icloud.com';
          mockUser.avatar = 'https://api.dicebear.com/9.x/avataaars/svg?seed=Jordan';
        } else if (provider === 'twitter') {
          mockUser.name = '@bookworm_x';
          mockUser.email = 'bookworm@x.com';
          mockUser.avatar = 'https://api.dicebear.com/9.x/avataaars/svg?seed=Bookworm';
        }

        // Check if we have a saved user for this "mock" email/id to simulate persistence
        const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        const existingId = Object.keys(savedUsers).find(id => savedUsers[id].provider === provider);
        
        if (existingId) {
            mockUser = savedUsers[existingId];
        }

        // --- STREAK CALCULATION ---
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        
        let lastLoginTime = 0;
        if (mockUser.streak?.lastLoginDate) {
            const last = new Date(mockUser.streak.lastLoginDate);
            lastLoginTime = new Date(last.getFullYear(), last.getMonth(), last.getDate()).getTime();
        }

        const oneDay = 24 * 60 * 60 * 1000;
        
        // Init streak if missing
        if (!mockUser.streak) {
            mockUser.streak = { currentCount: 1, maxStreak: 1, lastLoginDate: now.toISOString() };
        } else {
            if (today === lastLoginTime) {
                // Already logged in today, do nothing to count
            } else if (today - lastLoginTime <= oneDay + 1000) { // Allow slight buffer
                // Consecutive day
                mockUser.streak.currentCount += 1;
                mockUser.streak.maxStreak = Math.max(mockUser.streak.currentCount, mockUser.streak.maxStreak);
            } else {
                // Streak broken
                mockUser.streak.currentCount = 1;
            }
            mockUser.streak.lastLoginDate = now.toISOString();
        }

        // Run repair on login to ensure all fields exist
        mockUser = authService.repairUserData(mockUser);

        mockUser.lastSynced = now.toISOString();

        // Save session
        localStorage.setItem(CURRENT_USER_KEY, mockUser.id);
        authService.saveUserData(mockUser);
        
        resolve(mockUser);
      }, 1500); // Fake network delay
    });
  },

  logout: async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        localStorage.removeItem(CURRENT_USER_KEY);
        resolve();
      }, 500);
    });
  },

  // Check if a user is currently logged in AND valid
  validateAndRepairState: (): UserProfile | null => {
      try {
        const currentUserId = localStorage.getItem(CURRENT_USER_KEY);
        if (!currentUserId) return null;

        const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        let user = savedUsers[currentUserId];

        if (!user) return null;

        // Perform repair if needed
        user = authService.repairUserData(user);
        
        // Re-save if repaired
        authService.saveUserData(user);
        
        return user;
      } catch (e) {
          console.error("Error validating user state", e);
          return null;
      }
  },

  getCurrentUser: (): UserProfile | null => {
    const currentUserId = localStorage.getItem(CURRENT_USER_KEY);
    if (!currentUserId) return null;

    const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    return savedUsers[currentUserId] || null;
  },

  // Internal helper to fix missing fields on older user objects
  repairUserData: (user: UserProfile): UserProfile => {
      const repaired = { ...user };
      let modified = false;

      // Ensure arrays exist and filter out nulls/undefined which might cause crashes
      if (!repaired.booksRead) { repaired.booksRead = []; modified = true; }
      else if (repaired.booksRead.some(b => !b)) { repaired.booksRead = repaired.booksRead.filter(Boolean); modified = true; }

      if (!repaired.wishlist) { repaired.wishlist = []; modified = true; }
      else if (repaired.wishlist.some(w => !w)) { repaired.wishlist = repaired.wishlist.filter(Boolean); modified = true; }

      if (!repaired.visitedLocations) { repaired.visitedLocations = []; modified = true; }
      else if (repaired.visitedLocations.some(l => !l)) { repaired.visitedLocations = repaired.visitedLocations.filter(Boolean); modified = true; }

      if (!repaired.achievements) { repaired.achievements = []; modified = true; }
      else if (repaired.achievements.some(a => !a)) { repaired.achievements = repaired.achievements.filter(Boolean); modified = true; }

      if (!repaired.quizHistory) { repaired.quizHistory = []; modified = true; }
      else if (repaired.quizHistory.some(q => !q)) { repaired.quizHistory = repaired.quizHistory.filter(Boolean); modified = true; }

      if (!repaired.shelves) { repaired.shelves = INITIAL_USER_STATE.shelves!; modified = true; }
      else if (repaired.shelves.some(s => !s)) { repaired.shelves = repaired.shelves.filter(Boolean); modified = true; }
      
      // Deep repair for shelves books
      if (repaired.shelves) {
          repaired.shelves = repaired.shelves.map(shelf => {
              if (!shelf.books) return { ...shelf, books: [] };
              if (shelf.books.some(b => !b)) return { ...shelf, books: shelf.books.filter(Boolean) };
              return shelf;
          });
      }

      if (!repaired.activeChallenges) {
          repaired.activeChallenges = INITIAL_USER_STATE.activeChallenges!;
          modified = true;
      } else if (repaired.activeChallenges.some(c => !c)) {
          repaired.activeChallenges = repaired.activeChallenges.filter(Boolean);
          modified = true;
      }

      if (modified) {
          console.log("System: Self-repaired user profile data.");
      }

      return repaired;
  },

  // Save user data to "Cloud" (LocalStorage)
  saveUserData: (user: UserProfile) => {
    const savedUsers = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    savedUsers[user.id] = {
        ...user,
        lastSynced: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedUsers));
  }
};
