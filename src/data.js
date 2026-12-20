export const STORAGE_KEY = 'studio-simulator-dashboard-v1';

export const defaultData = {
  channel: { name: 'Ranjeet Bhaiya Reaction Vlogs', handle: '@ranjeetbhaiyakireactionvlogs', subscribers: '88,700', initials: 'R', avatar: 'mock-ss/channel-avatar.jpeg', description: '' },
  analytics: [
    { label: 'Views', value: '13.1M', trend: '↑', note: 'Up 18% from previous 28 days' },
    { label: 'Watch time (hours)', value: '40.3K', trend: '↑', note: 'Up 12% from previous 28 days' },
    { label: 'Subscribers', value: '+886.0K', trend: '✓', note: 'Up 24% from previous 28 days' },
    { label: 'Estimated revenue', value: '$1,500.80', trend: '', note: 'Last 28 days' }
  ],
  videos: [
    { id: 'v1', title: 'Ek Sahi Cut Aur Crazy Boy Seedha Toilet Mein! #shorts', period: 'First 2 hours', views: '2.2K', likes: '0', comments: '1', thumbnail: 'mock-ss/thumnail-mock.jpeg', status: 'Published' },
    { id: 'v2', title: 'House Cut Karke Toilet Tak Kaise Pahunche? #shorts', period: 'First 24 hours', views: '98.0K', likes: '0', comments: '10', thumbnail: 'mock-ss/thumnail-mock.jpeg', status: 'Published' },
    { id: 'v3', title: 'The Last Jellyfish Cut Saved Crazy Boy! #shorts', period: 'First 72 hours', views: '99.0K', likes: '0', comments: '14', thumbnail: 'mock-ss/thumnail-mock.jpeg', status: 'Published' }
  ],
  comments: [
    { id: 'c1', videoId: 'v1', author: '@animates', initials: 'A', age: '14 minutes ago', text: 'Watched this twice. The part at 3:12 finally made it click for me.', likes: '38', replies: 'View all 3 replies', replyItems: [{ author: '@ranjeetbhaiyakireactionvlogs', text: 'Thanks for watching! 🙌' }, { author: '@animates', text: 'The ending was so good!' }, { author: '@ranjeetbhaiyakireactionvlogs', text: 'Glad you enjoyed it 😊' }], hearted: true }
  ]
};

export function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return structuredClone(defaultData);
    return normalizeData(JSON.parse(saved));
  } catch { return structuredClone(defaultData); }
}

export function normalizeData(value) {
  if (!value || typeof value !== 'object' || !value.channel || !Array.isArray(value.analytics) || !Array.isArray(value.videos) || !Array.isArray(value.comments)) throw new Error('JSON must include channel, analytics, videos and comments.');
  if (value.channel.description === 'A local preview of your Studio dashboard.') value.channel.description = '';
  return value;
}
