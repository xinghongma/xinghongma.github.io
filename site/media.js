const posts = document.querySelectorAll('.post video');
const dialog = document.querySelector('dialog');
const player = document.querySelector('#player');
const source = document.querySelector('#source');

function pauseOthers(active) {
  posts.forEach(video => {
    if (video !== active) video.pause();
  });
}

// Keep native controls without JavaScript. With JS the whole cover starts playback.
posts.forEach(video => {
  const post = video.closest('.post');
  const button = post.querySelector('button');
  const original = post.querySelector('a');
  function showCover() {
    post.classList.remove('active');
    video.controls = false;
    button.hidden = false;
  }
  function unavailable() {
    if (!video.isConnected) return;
    const link = original.cloneNode(false);
    link.textContent = 'Watch on X →';
    link.removeAttribute('aria-label');
    post.classList.remove('active');
    video.replaceWith(link);
    button.remove();
  }
  showCover();
  button.addEventListener('click', () => {
    pauseOthers(video);
    post.classList.add('active');
    button.hidden = true;
    video.controls = true;
    video.muted = true;
    video.focus({ preventScroll: true });
    video.play().catch(error => {
      if (error.name !== 'AbortError') unavailable();
    });
  });
  video.addEventListener('play', () => pauseOthers(video));
  video.addEventListener('error', unavailable);
  video.addEventListener('ended', () => {
    showCover();
    video.load();
  });
});

// The provider is contacted only after a specific play request.
function openDemo(link) {
  const url = new URL(link.href);
  const frame = document.createElement('iframe');
  frame.title = link.closest('.demo').querySelector('.caption').textContent;
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = 'https://www.youtube.com/embed/' + url.searchParams.get('v') +
    '?autoplay=1&mute=1&playsinline=1&rel=0';
  source.href = url.href;
  source.textContent = 'YouTube →';
  document.querySelector('#media-title').textContent = frame.title;
  pauseOthers();
  player.replaceChildren(frame);
  dialog.showModal();
}

// A top-level player avoids Bilibili's third-party frame errors.
document.querySelectorAll('.demo a[target]').forEach(link => {
  link.addEventListener('click', () => pauseOthers());
});

if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.youtube').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      openDemo(link);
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
