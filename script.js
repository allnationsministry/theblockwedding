(() => {
  // Nav: solid background after scrolling, mobile menu
  const nav = document.getElementById('nav');
  const links = nav.querySelector('.nav__links');
  const toggle = nav.querySelector('.nav__toggle');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open);
  });
  links.addEventListener('click', () => { links.classList.remove('open'); toggle.setAttribute('aria-expanded', false); });

  // Countdown — change data-date on #countdown in index.html
  const cd = document.getElementById('countdown');
  const target = new Date(cd.dataset.date).getTime();
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    document.getElementById('cd-d').textContent = Math.floor(s / 86400);
    document.getElementById('cd-h').textContent = pad(Math.floor(s % 86400 / 3600));
    document.getElementById('cd-m').textContent = pad(Math.floor(s % 3600 / 60));
    document.getElementById('cd-s').textContent = pad(s % 60);
  };
  tick(); setInterval(tick, 1000);

  // Scroll reveal
  const items = document.querySelectorAll('.section .wrap > *, .card, .timeline__item, .party figure');
  items.forEach(el => el.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  items.forEach(el => io.observe(el));

  // Gallery: a preview of photos, "See more" reveals the rest.
  // Desktop preview: 5 photos pinned [left, left, middle(feature), right, right].
  // Small screens: the tall feature photo is skipped in the preview (it appears after "See more").
  const gallery = document.querySelector('.gallery');
  const moreBtn = document.querySelector('.gallery__more');
  const allPhotos = [...gallery.querySelectorAll('.gallery__item')];  // original order (used by the lightbox)
  const mq = window.matchMedia('(max-width: 820px)');
  let extra = [];
  function layoutGallery() {
    const small = mq.matches;
    const n = small ? 2 : 3;
    const feature = allPhotos.find(a => a.classList.contains('gallery__item--feature'));
    const preview = small ? 4 : 5;
    let order = allPhotos;
    if (small && feature) {
      order = allPhotos.filter(a => a !== feature);
      order.splice(preview, 0, feature);
    }
    const pinned = small ? null : [0, 0, 1, 2, 2];
    const cols = Array.from({ length: n }, () => {
      const c = document.createElement('div'); c.className = 'gallery__col'; return c;
    });
    const heights = new Array(n).fill(0);
    order.forEach((a, i) => {
      const img = a.querySelector('img');
      const ratio = a === feature && !small ? 1 / 0.658 : img.height / img.width;
      const k = pinned && i < pinned.length ? pinned[i] : heights.indexOf(Math.min(...heights));
      cols[k].appendChild(a); heights[k] += ratio;
      a.classList.toggle('is-extra', i >= preview);
    });
    gallery.replaceChildren(...cols);
    gallery.classList.add('js-cols');
    extra = order.slice(preview);
    if (gallery.classList.contains('collapsed')) moreBtn.textContent = 'See more photos (' + extra.length + ')';
  }
  if (allPhotos.length > 5) {
    gallery.classList.add('collapsed');
    layoutGallery();
    moreBtn.hidden = false;
    mq.addEventListener('change', layoutGallery);
    moreBtn.addEventListener('click', () => {
      const collapsing = !gallery.classList.contains('collapsed');
      gallery.classList.toggle('collapsed', collapsing);
      extra.forEach(a => a.classList.toggle('pop', !collapsing));
      moreBtn.textContent = collapsing ? 'See more photos (' + extra.length + ')' : 'Show fewer photos';
      if (collapsing) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Gallery lightbox: click a photo, then use arrows / swipe / keyboard to browse
  const photos = allPhotos;  // original order, independent of column layout
  const lb = document.createElement('dialog');
  lb.className = 'lightbox';
  lb.innerHTML = '<button class="lb-close" aria-label="Close">&times;</button>' +
    '<button class="lb-nav lb-prev" aria-label="Previous photo">&#8249;</button>' +
    '<img alt=""><button class="lb-nav lb-next" aria-label="Next photo">&#8250;</button>' +
    '<p class="lb-count"></p>';
  document.body.appendChild(lb);
  const lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count');
  let cur = 0;
  const show = i => {
    cur = (i + photos.length) % photos.length;
    const img = photos[cur].querySelector('img');
    lbImg.classList.remove('in');
    lbImg.src = photos[cur].href; lbImg.alt = img.alt;
    lbCount.textContent = (cur + 1) + ' / ' + photos.length;
    lbImg.onload = () => lbImg.classList.add('in');
  };
  photos.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); show(i); lb.showModal(); }));
  lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(cur - 1); });
  lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(cur + 1); });
  lb.querySelector('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', e => { if (e.target === lb || e.target === lbImg) lb.close(); });
  lb.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(cur - 1);
    if (e.key === 'ArrowRight') show(cur + 1);
  });
  let x0 = null;
  lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
  });

  // RSVP form — posts via fetch if action is a real URL, otherwise shows a placeholder message
  const form = document.getElementById('rsvp-form');
  const status = document.getElementById('rsvp-status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const action = form.getAttribute('action');
    if (!action || action === '#') {
      status.textContent = 'RSVP form is not connected yet — coming soon!';
      return;
    }
    status.textContent = 'Sending…';
    try {
      const r = await fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      form.reset();
      status.textContent = 'Thank you! We got your RSVP.';
    } catch {
      status.textContent = 'Something went wrong — please try again.';
    }
  });
})();
