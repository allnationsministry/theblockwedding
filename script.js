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

  // Gallery lightbox
  const lb = document.createElement('dialog');
  lb.className = 'lightbox';
  lb.innerHTML = '<button aria-label="Close">&times;</button><img alt="">';
  document.body.appendChild(lb);
  document.querySelectorAll('.gallery__item').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const img = a.querySelector('img');
    lb.querySelector('img').src = a.href;
    lb.querySelector('img').alt = img.alt;
    lb.showModal();
  }));
  lb.addEventListener('click', () => lb.close());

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
