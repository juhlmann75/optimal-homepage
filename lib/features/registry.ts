export const FEATURES = [
    { key: 'bookmarks', name: 'Bookmarks', defaultEnabled: true },
    { key: 'dailyQuote', name: 'Daily Quote', defaultEnabled: true },
    { key: 'search', name: 'Search', defaultEnabled: true },
    { key: 'todoList', name: 'To-Do Lists', defaultEnabled: true },
] as const;

export type FeatureKey = typeof FEATURES[number]['key'];
