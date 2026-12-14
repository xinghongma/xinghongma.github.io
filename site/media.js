// Keep external players off the page until a visitor selects a specific item.
const dialog = document.querySelector('dialog');
const player = document.querySelector('#player');
const source = document.querySelector('#media-title');
let widgetLoader;

function loadX() {
  if (!widgetLoader) {
    widgetLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://platform.twitter.com/widgets.js';
      script.onload = () => window.twttr?.widgets ? resolve(window.twttr.widgets) : reject();
      script.onerror = reject;
      document.head.append(script);
    }).catch(error => {
      widgetLoader = undefined;
      throw error;
    });
  }
  return widgetLoader;
}

async function embedPost(id, link) {
  const mount = document.createElement('div');
  mount.style.width = '100%';
  // A local preview remains readable if the widget is slow or blocked.
  const preview = document.createElement('a');
  preview.className = 'preview';
  preview.href = link.href;
  preview.target = '_blank';
  preview.rel = 'noopener noreferrer';
  const byline = document.createElement('strong');
  byline.textContent = 'Philo AI · @Philo_AGI · ' + link.dataset.date;
  const summary = document.createElement('p');
  summary.textContent = link.dataset.summary;
  preview.append(byline, summary, link.querySelector('img').cloneNode());
  player.append(preview, mount);
  try {
    const widgets = await loadX();
    if (!mount.isConnected) return;
    const post = await widgets.createTweet(id, mount, {
      conversation: 'none', dnt: true, lang: 'en', align: 'center', theme: 'light'
    });
    if (post) preview.remove();
    else mount.remove();
  } catch {
    mount.remove();
  }
}

function showMedia(link) {
  const url = new URL(link.href);
  const isPost = url.hostname === 'x.com';
  const youtube = url.hostname === 'www.youtube.com';
  const service = isPost ? 'X' : youtube ? 'YouTube' : 'Bilibili';
  source.href = url.href;
  source.textContent = 'Open on ' + service + ' →';
  dialog.classList.toggle('video', !isPost);
  player.replaceChildren();
  dialog.showModal();
  dialog.scrollTop = 0;
  if (isPost) {
    embedPost(url.pathname.split('/').pop(), link);
    return;
  }
  const frame = document.createElement('iframe');
  frame.title = link.textContent.trim();
  frame.allow = "fullscreen; autoplay 'none'";
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = youtube
    ? 'https://www.youtube-nocookie.com/embed/' + url.searchParams.get('v') + '?autoplay=0&mute=1&playsinline=1&rel=0'
    : 'https://player.bilibili.com/player.html?bvid=' + url.pathname.split('/')[2] + '&page=1&high_quality=1&danmaku=0&autoplay=0&muted=1';
  player.append(frame);
}

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.post, details a').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      showMedia(link);
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => player.replaceChildren());
}
