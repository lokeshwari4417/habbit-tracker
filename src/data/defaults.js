export const STORAGE_KEY = 'my2027_growth_tracker_v1';

export const DAILY_QUOTES = [
  { text: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma' },
  { text: 'Consistency is what transforms average into excellence.', author: 'Unknown' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'Success is the sum of small efforts, repeated day in and day out.', author: 'Robert Collier' },
  { text: 'Your future is created by what you do today, not tomorrow.', author: 'Robert Kiyosaki' },
  { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'It does not matter how slowly you go as long as you do not stop.', author: 'Confucius' },
  { text: 'Dream big, start small, act now.', author: 'Robin Sharma' },
  { text: 'Great things are done by a series of small things brought together.', author: 'Vincent Van Gogh' },
  { text: 'Well begun is half done.', author: 'Aristotle' },
  { text: 'You don’t have to be extreme, just consistent.', author: 'Unknown' },
  { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { text: 'Every expert was once a beginner who refused to quit.', author: 'Unknown' },
];

export const DEFAULT_TIMETABLE = [
  { id: 'tt-1', startTime: '08:30', endTime: '09:00', displayTime: '08:30–09:00 AM', title: 'Wake up, freshen up and tea', category: 'Routine' },
  { id: 'tt-2', startTime: '09:00', endTime: '09:30', displayTime: '09:00–09:30 AM', title: 'Yoga and meditation', category: 'Yoga' },
  { id: 'tt-3', startTime: '09:30', endTime: '10:00', displayTime: '09:30–10:00 AM', title: 'Breakfast', category: 'Routine' },
  { id: 'tt-4', startTime: '10:00', endTime: '12:00', displayTime: '10:00 AM–12:00 PM', title: 'LeetCode – DSA concepts and problems', category: 'DSA' },
  { id: 'tt-5', startTime: '12:00', endTime: '12:15', displayTime: '12:00–12:15 PM', title: 'Break', category: 'Break' },
  { id: 'tt-6', startTime: '12:15', endTime: '13:15', displayTime: '12:15–01:15 PM', title: 'LeetCode – Problem solving', category: 'DSA' },
  { id: 'tt-7', startTime: '13:15', endTime: '14:15', displayTime: '01:15–02:15 PM', title: 'Lunch and rest', category: 'Routine' },
  { id: 'tt-8', startTime: '14:15', endTime: '15:15', displayTime: '02:15–03:15 PM', title: 'Aptitude – Quantitative', category: 'Aptitude' },
  { id: 'tt-9', startTime: '15:15', endTime: '15:30', displayTime: '03:15–03:30 PM', title: 'Break', category: 'Break' },
  { id: 'tt-10', startTime: '15:30', endTime: '16:15', displayTime: '03:30–04:15 PM', title: 'Aptitude – Logical reasoning', category: 'Aptitude' },
  { id: 'tt-11', startTime: '16:15', endTime: '17:00', displayTime: '04:15–05:00 PM', title: 'Free time and snacks', category: 'Break' },
  { id: 'tt-12', startTime: '17:00', endTime: '17:45', displayTime: '05:00–05:45 PM', title: 'English speaking and grammar', category: 'English' },
  { id: 'tt-13', startTime: '17:45', endTime: '18:15', displayTime: '05:45–06:15 PM', title: 'English reading and vocabulary', category: 'English' },
  { id: 'tt-14', startTime: '18:15', endTime: '20:00', displayTime: '06:15–08:00 PM', title: 'Personal work and free time', category: 'Personal' },
  { id: 'tt-15', startTime: '20:00', endTime: '21:00', displayTime: '08:00–09:00 PM', title: 'Dinner', category: 'Routine' },
  { id: 'tt-16', startTime: '21:00', endTime: '21:30', displayTime: '09:00–09:30 PM', title: 'DSA revision', category: 'DSA' },
  { id: 'tt-17', startTime: '21:30', endTime: '22:00', displayTime: '09:30–10:00 PM', title: 'Plan tomorrow and relax', category: 'Routine' },
  { id: 'tt-18', startTime: '22:30', endTime: '23:00', displayTime: '10:30 PM', title: 'Sleep', category: 'Routine' },
];

export const DSA_CATEGORIES = [
  'Arrays',
  'Strings',
  'Hashing',
  'Binary Search',
  'Linked Lists',
  'Stack',
  'Queue',
  'Trees',
  'Recursion',
  'Dynamic Programming',
  'Graphs',
];

export const DSA_STATUSES = ['Not Started', 'Attempted', 'Solved', 'Revised'];
export const DSA_DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const DSA_JANUARY_ROADMAP = [
  {
    id: 'week-1',
    label: 'Jan 1–7',
    title: 'Linked List revision',
    startDate: '2027-01-01',
    endDate: '2027-01-07',
    topics: ['Linked Lists'],
    targetCount: 14,
  },
  {
    id: 'week-2',
    label: 'Jan 8–14',
    title: 'Stack and Queue',
    startDate: '2027-01-08',
    endDate: '2027-01-14',
    topics: ['Stack', 'Queue'],
    targetCount: 14,
  },
  {
    id: 'week-3',
    label: 'Jan 15–21',
    title: 'Trees and Binary Trees',
    startDate: '2027-01-15',
    endDate: '2027-01-21',
    topics: ['Trees', 'Recursion'],
    targetCount: 14,
  },
  {
    id: 'week-4',
    label: 'Jan 22–28',
    title: 'Mixed DSA revision',
    startDate: '2027-01-22',
    endDate: '2027-01-28',
    topics: ['Arrays', 'Strings', 'Hashing', 'Binary Search', 'Dynamic Programming', 'Graphs'],
    targetCount: 15,
  },
  {
    id: 'week-5',
    label: 'Jan 29–31',
    title: 'Timed assessments and mock interviews',
    startDate: '2027-01-29',
    endDate: '2027-01-31',
    topics: DSA_CATEGORIES,
    targetCount: 6,
  },
];

export const APTITUDE_ROADMAP = [
  {
    week: 1,
    label: 'Week 1 (Jan 1–7)',
    topics: ['Percentages', 'Ratio and Proportion', 'Averages'],
  },
  {
    week: 2,
    label: 'Week 2 (Jan 8–14)',
    topics: ['Profit and Loss', 'Simple and Compound Interest', 'Time and Work'],
  },
  {
    week: 3,
    label: 'Week 3 (Jan 15–21)',
    topics: ['Speed and Distance', 'Number System', 'Mixtures'],
  },
  {
    week: 4,
    label: 'Week 4 (Jan 22–31)',
    topics: ['Permutations and Combinations', 'Probability', 'Data Interpretation'],
  },
];

export const YOGA_ACTIVITIES = [
  { key: 'surya', label: 'Surya Namaskar', targetMinutes: 10 },
  { key: 'stretching', label: 'Stretching', targetMinutes: 5 },
  { key: 'poses', label: 'Yoga poses', targetMinutes: 10 },
  { key: 'meditation', label: 'Meditation', targetMinutes: 5 },
];

export const ENGLISH_ACTIVITIES = [
  { key: 'grammar', label: 'Grammar', targetMinutes: 10 },
  { key: 'vocabulary', label: 'Vocabulary', targetMinutes: 10 },
  { key: 'reading', label: 'Reading aloud', targetMinutes: 10 },
  { key: 'speaking', label: 'Speaking practice', targetMinutes: 15 },
];

export const SUGGESTED_SPEAKING_TOPICS = [
  'Introduce yourself.',
  'Explain your final-year project.',
  'Your daily routine.',
  'Your career goals.',
  'Why do you want to become a software developer?',
  'Describe your strengths and weaknesses.',
];

export const PASTEL_COLORS = [
  { id: 'pink', label: 'Pastel Pink', hex: '#F4A9B8', bg: '#FDE8ED', text: '#8E354A' },
  { id: 'lavender', label: 'Lavender', hex: '#C3B1E1', bg: '#EFEAF8', text: '#574182' },
  { id: 'sage', label: 'Sage Green', hex: '#9EC5AB', bg: '#E6F2EA', text: '#2E5B3E' },
  { id: 'peach', label: 'Peach', hex: '#F7C59F', bg: '#FDF0E4', text: '#8B4F24' },
  { id: 'butter', label: 'Warm Butter', hex: '#EED68A', bg: '#FBF5DE', text: '#755B14' },
  { id: 'rose', label: 'Dusty Rose', hex: '#E2A3B7', bg: '#F8E7ED', text: '#7A384E' },
];

export const DEFAULT_HABITS = [
  { id: 'hab-1', name: 'LeetCode / DSA', color: 'pink' },
  { id: 'hab-2', name: 'Aptitude practice', color: 'lavender' },
  { id: 'hab-3', name: 'Yoga', color: 'sage' },
  { id: 'hab-4', name: 'English practice', color: 'peach' },
  { id: 'hab-5', name: 'DSA revision', color: 'butter' },
  { id: 'hab-6', name: 'No unnecessary morning scrolling', color: 'rose' },
];

export const DEFAULT_TARGETS = {
  leetcodeDaily: 3,
  aptitudeDaily: 20,
  yogaDailyMinutes: 30,
  englishDailyMinutes: 45,
};

export const ACCENT_THEMES = [
  { id: 'pink', label: 'Rose Blush', swatch: '#F4A9B8', soft: '#FDE8ED', strong: '#8E354A' },
  { id: 'lavender', label: 'Soft Lavender', swatch: '#C3B1E1', soft: '#EFEAF8', strong: '#574182' },
  { id: 'sage', label: 'Matcha Sage', swatch: '#9EC5AB', soft: '#E6F2EA', strong: '#2E5B3E' },
  { id: 'peach', label: 'Warm Peach', swatch: '#F7C59F', soft: '#FDF0E4', strong: '#8B4F24' },
];

export const DEFAULT_FOCUS_SETTINGS = {
  workMins: 25,
  breakMins: 5,
  longBreakMins: 15,
};

export const INITIAL_STATE = {
  version: 2,
  theme: 'light',
  accent: 'pink',
  reducedMotion: false,
  targets: DEFAULT_TARGETS,
  focusSettings: DEFAULT_FOCUS_SETTINGS,
  focusSessions: [],
  defaultTimetable: DEFAULT_TIMETABLE,
  timetableByDate: {},
  dsaProblems: [],
  aptitudeLogs: [],
  aptitudeMocks: [],
  aptitudeTopicNotes: {},
  yogaLogs: {},
  englishLogs: {},
  vocabWords: [],
  englishJournal: [],
  habits: DEFAULT_HABITS,
  habitCompletions: {},
};
