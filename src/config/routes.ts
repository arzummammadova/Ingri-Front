export const routes = {
  home: "/dashboard",
  plan: "/plan",
  settings: "/settings",
  onboarding: "/onboarding",
  videos: "/videos",
  movies: "/movies",
  books: "/books",
  podcasts: "/podcasts",
  grammar: "/grammar",
  listening: "/listening",
  speaking: "/speaking",
  words: "/words",
  notes: "/notes",
  flashcards: "/words/flashcards",
  leaderboard: "/leaderboard",
  points: "/points",
  pricing: "/pricing",
  admin: "/admin",
  adminUsers: "/admin/users",
  adminPlans: "/admin/plans",
  adminRoles: "/admin/roles",
  profile: "/profile",
  security: "/profile/security",
  login: "/login",
  register: "/register",
  forgot: "/forgot-password",
  reset: "/reset-password",
  verify: "/verify-email",
} as const;

export const mainNav = [
  { key: "overview", href: routes.home },
  { key: "plan", href: routes.plan },
  { key: "podcasts", href: routes.podcasts },
  { key: "grammar", href: routes.grammar },
  { key: "listening", href: routes.listening },
  { key: "speaking", href: routes.speaking },
  { key: "words", href: routes.words },
  { key: "videos", href: routes.videos },
  { key: "movies", href: routes.movies },
  { key: "books", href: routes.books },
  { key: "notes", href: routes.notes },
  { key: "leaderboard", href: routes.leaderboard },
  { key: "points", href: routes.points },
  { key: "pricing", href: routes.pricing },
  { key: "settings", href: routes.settings },
  { key: "profile", href: routes.profile },
] as const;

export const bottomNav = [
  { key: "overview", href: routes.home },
  { key: "words", href: routes.words },
  { key: "podcasts", href: routes.podcasts },
  { key: "speaking", href: routes.speaking },
] as const;

/** Admin entries are shown only with the matching permission (see useCan). */
export const adminNav = [
  { key: "overview", href: routes.admin, permission: "admin.access" },
  { key: "users", href: routes.adminUsers, permission: "users.read" },
  { key: "plans", href: routes.adminPlans, permission: "plans.manage" },
  { key: "roles", href: routes.adminRoles, permission: "roles.manage" },
] as const;
