import { defaultData, loadData, normalizeData, STORAGE_KEY } from './data.js';

const tabs = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'content', label: 'Content', icon: 'content' },
  { id: 'analytics', label: 'Analytics', icon: 'analytics' },
  { id: 'community', label: 'Community', icon: 'community' },
  { id: 'earn', label: 'Earn', icon: 'earn' }
];
let data = loadData();
let activeTab = 'dashboard';
let toastTimer;

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const icons = {
  views: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3v18h18M8 16V9m5 7V5m5 11v-4"/></svg>',
  like: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10v11H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3Zm0 0 5-8a3 3 0 0 1 2 3v4h5a3 3 0 0 1 3 3l-1.5 7a3 3 0 0 1-3 2H7"/></svg>',
  dislike: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 14V3H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3Zm0 0 5 8a3 3 0 0 0 2-3v-4h5a3 3 0 0 0 3-3l-1.5-7a3 3 0 0 0-3-2H7"/></svg>',
  comment: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-5 2v-4a2 2 0 0 1-1-1.8v-10a2 2 0 0 1 2-2.2Z"/><path d="M7 9h10M7 13h7"/></svg>',
  reply: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17 4 12l5-5M4 12h10a6 6 0 0 1 6 6v1"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>'
};
const navIcons = {
  dashboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="8" height="8" rx="1.5"/><rect x="13.5" y="2.5" width="8" height="8" rx="1.5"/><rect x="2.5" y="13.5" width="8" height="8" rx="1.5"/><rect x="13.5" y="13.5" width="8" height="8" rx="1.5"/></svg>',
  content: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="3" width="15" height="17" rx="2"/><path d="m11 8 6 3.5-6 3.5z"/><path d="M3 7v14a1 1 0 0 0 1 1h13"/></svg>',
  analytics: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="2"/><path d="M7 17v-4m5 4V7m5 10v-7"/></svg>',
  community: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20v-1.2a6.5 6.5 0 0 1 13 0V20zM16 5.2a3.2 3.2 0 0 1 0 6.1m2.2 2.2a5.4 5.4 0 0 1 3.3 5V20h-3"/></svg>',
  earn: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M15.2 8.5c-.6-.8-1.6-1.2-3-1.2-1.7 0-2.8.8-2.8 2s1 1.8 2.8 2.2 2.8 1 2.8 2.2-1.1 2-2.8 2c-1.4 0-2.5-.5-3.2-1.4M12 5.8v12.4"/></svg>'
};
const navMarkup = () => tabs.map(tab => `<button class="nav-item ${activeTab === tab.id ? 'active' : ''}" data-tab="${tab.id}" ${activeTab === tab.id ? 'aria-current="page"' : ''}><span class="nav-icon">${navIcons[tab.icon]}</span><span>${tab.label}</span></button>`).join('');
const trendMarkup = (trend, label = '') => {
  if (!trend) return '';
  const isCheck = trend === '✓' || /subscriber/i.test(label);
  return `<span class="trend ${isCheck ? 'trend-check' : 'trend-up'}" aria-label="${isCheck ? 'Goal met' : 'Trending up'}">${isCheck ? '✓' : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 12V4m-3 3 3-3 3 3"/></svg>'}</span>`;
};

function render() {
  document.querySelector('#desktop-nav').innerHTML = navMarkup();
  document.querySelector('#bottom-nav').innerHTML = navMarkup();
  document.querySelector('#avatar-trigger').innerHTML = data.channel.avatar ? `<img id="top-avatar" src="${escapeHTML(data.channel.avatar)}" alt="Channel profile">` : escapeHTML(data.channel.initials || 'R');
  const app = document.querySelector('#app');
  app.innerHTML = activeTab === 'dashboard' ? dashboardView() : sectionView(activeTab);
  document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => { activeTab = button.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }));
}

function dashboardView() {
  const channel = data.channel;
  return `<div class="page-wrap">
    <section class="channel-card"><div class="avatar avatar-large">${channel.avatar ? `<img src="${escapeHTML(channel.avatar)}" alt="Channel profile">` : escapeHTML(channel.initials || 'R')}</div><div class="channel-copy"><h1>${escapeHTML(channel.name)}</h1><div class="subscriber-count"><strong>${escapeHTML(channel.subscribers)}</strong><span>Total subscribers</span></div></div></section>
    <section class="section-block"><div class="section-heading"><h2>Channel analytics</h2><span class="date-range">Last 28 days</span></div><div class="analytics-grid">${data.analytics.map(item => `<article class="metric-card"><div class="metric-label">${escapeHTML(item.label)}</div><div class="metric-bottom"><strong>${escapeHTML(item.value)}</strong>${trendMarkup(item.trend, item.label)}</div></article>`).join('')}</div></section>
    <section class="section-block"><div class="section-heading"><h2>Latest published content</h2></div><div class="video-list">${data.videos.slice(0, 3).map(video => videoCard(video, false)).join('')}</div></section>
    <section class="section-block comments-section"><div class="section-heading"><h2>Comments</h2></div><div class="comment-list">${data.comments.slice(0, 2).map(commentCard).join('') || '<div class="empty-state">No comments yet. Add one in the editor.</div>'}</div></section>
  </div>`;
}

function videoCard(video, showStatus = true) {
  const image = video.thumbnail || '';
  return `<article class="video-card"><div class="video-main"><img class="thumbnail" src="${escapeHTML(image)}" alt="Thumbnail for ${escapeHTML(video.title)}" onerror="this.style.visibility='hidden'"><div class="video-info">${showStatus ? `<span class="status"><i></i>${escapeHTML(video.status || 'Published')}</span>` : ''}<h3>${escapeHTML(video.title)}</h3><p>${escapeHTML(video.period || '')}</p></div><button class="more-button" aria-label="More video details">···</button></div><div class="video-stats"><span>${icons.views}${escapeHTML(video.views)}</span><span>${icons.heart}${escapeHTML(video.likes)}</span><span>${icons.comment}${escapeHTML(video.comments)}</span><button class="chevron" aria-label="Expand video details">⌄</button></div><div class="video-extra"><span>Visibility <b>Public</b></span><span>Restrictions <b>None</b></span><span>Thumbnail <b>16:9</b></span></div></article>`;
}

function commentCard(comment) {
  const video = data.videos.find(item => item.id === comment.videoId) || data.videos[0];
  const replies = Array.isArray(comment.replyItems) ? comment.replyItems : [];
  return `<article class="comment-card" data-comment-id="${escapeHTML(comment.id)}"><div class="comment-video"><img class="thumbnail" src="${escapeHTML(video?.thumbnail || '')}" alt=""><strong>${escapeHTML(video?.title || 'Your video')}</strong></div><div class="comment-body"><div class="comment-meta"><div class="avatar comment-avatar">${escapeHTML(comment.initials || 'U')}</div><span>${escapeHTML(comment.author)}</span><span class="verified" aria-label="Channel member">★</span><span>· ${escapeHTML(comment.age || 'recently')}</span><button class="more-button" aria-label="More comment options">···</button></div><p class="comment-text">${escapeHTML(comment.text)}</p><div class="comment-actions"><button aria-label="Like comment">${icons.like}<span>${escapeHTML(comment.likes || '0')}</span></button><button aria-label="Dislike comment">${icons.dislike}</button><button class="comment-heart" aria-label="Heart comment">${icons.heart}</button><button class="creator-heart" aria-label="Creator heart">${data.channel.avatar ? `<img src="${escapeHTML(data.channel.avatar)}" alt="Channel">` : `<span>${escapeHTML(data.channel.initials || 'R')}</span>`}<span class="heart-badge">${icons.heart}</span></button></div><button class="reply-link" aria-expanded="false">${escapeHTML(comment.replies || `View all ${replies.length} replies`)}</button><div class="reply-thread" hidden>${replies.length ? replies.map(reply => `<div class="reply-item"><div class="reply-avatar">${escapeHTML((reply.author || 'U').replace('@','').slice(0,1).toUpperCase())}</div><div><strong>${escapeHTML(reply.author || 'Creator')}</strong><p>${escapeHTML(reply.text || '')}</p></div></div>`).join('') : '<p class="no-replies">No replies yet.</p>'}</div></div></article>`;
}

function sectionView(tabId) {
  const tab = tabs.find(item => item.id === tabId);
  let content = '';
  if (tabId === 'content') content = `<div class="video-list">${data.videos.map(video => videoCard(video)).join('')}</div>`;
  if (tabId === 'analytics') content = `<section class="analytics-grid analytics-grid-expanded">${data.analytics.map(item => `<article class="metric-card"><div class="metric-label">${escapeHTML(item.label)}</div><div class="metric-bottom"><strong>${escapeHTML(item.value)}</strong>${trendMarkup(item.trend, item.label)}</div><div class="sparkline"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div></article>`).join('')}</section>`;
  if (tabId === 'community') content = `<div class="comment-list">${data.comments.map(commentCard).join('') || '<div class="empty-state">No comments yet. Add one in the editor.</div>'}</div>`;
  if (tabId === 'earn') content = `<article class="earn-card"><span class="earn-icon">$</span><p class="eyebrow">YOUTUBE PARTNER PROGRAM</p><h2>Estimated revenue</h2><strong>${escapeHTML(data.analytics.find(item => item.label.toLowerCase().includes('revenue'))?.value || '—')}</strong><p>Revenue is shown for the last 28 days in this simulator.</p><div class="earn-progress"><span></span></div><small>Monetization status · Simulated</small></article>`;
  return `<div class="page-wrap subpage"><div class="subpage-heading"><p class="eyebrow">STUDIO</p><h1>${tab.label}</h1>${tabId === 'content' ? `<p>Manage your published videos.</p>` : tabId === 'community' ? `<p>Recent comments on your videos.</p>` : ''}</div>${content}<button class="button secondary edit-inline" id="edit-inline">Edit dashboard data</button></div>`;
}

function openEditor() { const backdrop = document.querySelector('#editor-backdrop'); backdrop.hidden = false; document.querySelector('#data-json').value = JSON.stringify(data, null, 2); document.querySelector('#save-status').textContent = 'Saved locally'; document.querySelector('#close-editor').focus(); }
function closeEditor() { document.querySelector('#editor-backdrop').hidden = true; }
function save(next, message = 'Changes saved on this device') { data = next; localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); document.querySelector('#data-json').value = JSON.stringify(data, null, 2); toast(message); }
function toast(message) { const el = document.querySelector('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }

document.querySelector('#avatar-trigger').addEventListener('click', openEditor);
document.querySelector('#close-editor').addEventListener('click', closeEditor);
document.querySelector('#editor-backdrop').addEventListener('click', event => { if (event.target.id === 'editor-backdrop') closeEditor(); });
document.addEventListener('keydown', event => { if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'e') { event.preventDefault(); openEditor(); } if (event.key === 'Escape') closeEditor(); });
document.querySelector('#data-json').addEventListener('input', event => { const status = document.querySelector('#save-status'); try { const next = normalizeData(JSON.parse(event.target.value)); data = next; localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); render(); status.textContent = 'Saved locally'; status.className = 'valid'; } catch { status.textContent = 'Editing…'; status.className = ''; } });
document.querySelector('#apply-json').addEventListener('click', () => { try { save(normalizeData(JSON.parse(document.querySelector('#data-json').value))); document.querySelector('#save-status').textContent = 'Saved locally'; } catch (error) { document.querySelector('#save-status').textContent = error.message; document.querySelector('#save-status').className = 'error'; } });
document.querySelector('#export-json').addEventListener('click', () => { const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'studio-simulator-data.json'; link.click(); URL.revokeObjectURL(link.href); toast('Dashboard data exported'); });
document.querySelector('#import-json').addEventListener('change', async event => { const file = event.target.files?.[0]; if (!file) return; try { save(normalizeData(JSON.parse(await file.text())), 'Dashboard data imported'); } catch (error) { toast(`Import failed: ${error.message}`); } event.target.value = ''; });
document.querySelector('#reset-data').addEventListener('click', () => { if (!confirm('Reset all dashboard edits and restore the demo data?')) return; save(structuredClone(defaultData), 'Demo data restored'); });
document.addEventListener('click', event => {
  if (event.target.closest('.chevron')) event.target.closest('.video-card').classList.toggle('expanded');
  const repliesButton = event.target.closest('.reply-link');
  if (repliesButton) {
    const thread = repliesButton.nextElementSibling;
    const expanded = repliesButton.getAttribute('aria-expanded') === 'true';
    repliesButton.setAttribute('aria-expanded', String(!expanded));
    thread.hidden = expanded;
    repliesButton.textContent = expanded ? (data.comments.find(comment => comment.id === repliesButton.closest('.comment-card')?.dataset.commentId)?.replies || 'View replies') : 'Hide replies';
  }
  if (event.target.closest('#edit-inline')) openEditor();
  const tabButton = event.target.closest('[data-tab]');
  if (tabButton && !tabButton.closest('nav')) { activeTab = tabButton.dataset.tab; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
});

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
