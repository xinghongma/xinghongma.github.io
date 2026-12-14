// All thumbnails and titles remain ordinary links if dialogs are unavailable.
const viewer = document.querySelector('dialog');
const player = document.querySelector('#player');
const title = document.querySelector('#media-title');
const source = document.querySelector('#source');
const excerpt = document.querySelector('#excerpt');
const count = document.querySelector('#count');
const covers = Array.from(document.querySelectorAll('.cover'));
let collection = [];
let active = 0;

function clearPlayer() {
  const video = player.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  player.replaceChildren();
}

function showVideo(index) {
  clearPlayer();
  active = (index + collection.length) % collection.length;
  const link = collection[active];
  const data = link.dataset;
  const [width, height] = data.aspect.split('/').map(Number);
  viewer.style.setProperty('--ratio',width / height);
  title.textContent = data.title;
  source.href = link.href;
  source.textContent = data.site === 'X' ? 'View post on X ↗' : 'Watch on ' + data.site + ' ↗';
  count.textContent = (active + 1) + ' / ' + collection.length;
  excerpt.hidden = !data.excerpt;
  excerpt.textContent = data.excerpt ? '@Philo_AGI · ' + data.excerpt : '';
  viewer.classList.toggle('with-quote', !!data.excerpt);
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = 0;

  if (data.site === 'X') {
    const video = document.createElement('video');
    video.setAttribute('aria-label', data.title);
    video.playsInline = true;
    video.controls = true;
    video.muted = true;
    video.poster = link.querySelector('img').src;
    video.src = data.src;
    video.addEventListener('error', () => {
      if (!video.isConnected) return;
      const retry = source.cloneNode(true);
      retry.removeAttribute('id');
      retry.textContent = 'Open video on X ↗';
      player.replaceChildren(retry);
    });
    player.append(video);
    // A browser may require its own play control, which stays available.
    video.play().catch(() => {});
  } else {
    const frame = document.createElement('iframe');
    frame.title = data.title;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.src = data.src;
    player.append(frame);
  }
}

if (viewer && typeof viewer.showModal === 'function') {
  covers.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      collection = Array.from(link.closest('.gallery').querySelectorAll('.cover'));
      showVideo(collection.indexOf(link));
    });
  });
  document.querySelector('#prev').onclick = () => showVideo(active - 1);
  document.querySelector('#next').onclick = () => showVideo(active + 1);
  document.querySelector('#dismiss').onclick = () => viewer.close();
  viewer.addEventListener('keydown', event => {
    if (event.target.closest('video, iframe') || event.metaKey || event.altKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft') showVideo(active - 1);
    if (event.key === 'ArrowRight') showVideo(active + 1);
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    if (!viewer.open) clearPlayer();
  });
}
