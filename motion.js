/* 3 Bears motion: Lenis smooth scroll + GSAP ScrollTrigger.
   Every hidden state is under .js-motion in styles.css; without this file the page is fully visible. */
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !window.gsap || !window.ScrollTrigger) return;
  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  const lenis = window.Lenis ? new Lenis({ lerp: 0.085 }) : null;
  const mnav = document.getElementById('mnav');
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      if (mnav && mnav.open) mnav.open = false;
      lenis.start();
      lenis.scrollTo(el, { offset: -76, duration: 1.4, force: true });
    }));
    if (mnav) {
      mnav.addEventListener('toggle', () => (mnav.open ? lenis.stop() : lenis.start()));
      document.addEventListener('click', (e) => { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.open) mnav.open = false; });
    }
  }

  // headlines rise word by word
  const heads = gsap.utils.toArray('.menu h2, .cubs h2, .party h2, .week h2, .visit h2');
  heads.forEach((h) => {
    h.innerHTML = h.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
    gsap.to(h.querySelectorAll(".w > span"), { y: 0, duration: 1.1, stagger: 0.07, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });

  // generic lift-in for the marked blocks
  gsap.utils.toArray('.rv').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.utils.toArray('.days li, .facts > div, .party li').forEach((el, i) => {
    gsap.from(el, { opacity: 0, y: 28, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
  });

  // photo frames: clip-path reveal, then the picture drifts inside
  gsap.utils.toArray('.panel__pic').forEach((f) => {
    gsap.to(f, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 88%' } });
  });
  gsap.utils.toArray('.panel__pic img, .corner .frame img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -7, scale: 1.18 }, { yPercent: 7, scale: 1.18, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // honey band: the toys drift in opposite directions
  gsap.utils.toArray('.toys li').forEach((li, i) => {
    gsap.fromTo(li, { y: i % 2 ? 8 : -8 }, { y: i % 2 ? -8 : 8, ease: 'none', scrollTrigger: { trigger: '.toys', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // party: the brown curtain opens to full width as it arrives, the word drifts
  gsap.to('.party', { clipPath: 'inset(0 0px round 0px)', ease: 'none', scrollTrigger: { trigger: '.party', start: 'top 95%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.party .panel__word', { y: 60 }, { y: -60, ease: 'none', scrollTrigger: { trigger: '.party', start: 'top bottom', end: 'bottom top', scrub: true } });


  // hero intro (the CSS pop is replaced so scroll can own the transforms), rating counts up
  const intro = gsap.timeline({ defaults: { ease: 'back.out(1.4)' } });
  intro.from('.bear .head', { scale: 0.4, opacity: 0, duration: 0.8, ease: 'power3.out' })
    .from('.bear .ear', { scale: 0.4, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.25)
    .from('.sticker', { scale: 0.4, opacity: 0, duration: 0.7 }, 0.6);
  const num = document.querySelector('.sticker b');
  const target = parseFloat(num.textContent);
  const o = { v: 0 };
  gsap.to(o, { v: target, duration: 1.8, delay: 0.6, ease: 'power2.out', onUpdate: () => { num.textContent = o.v.toFixed(1); }, onComplete: () => { num.textContent = String(target.toFixed(1)); } });

  const mm = gsap.matchMedia();

  // signature scene (desktop): the plate bear is pinned, the ears fly off and the breakfast plate
  // swells until its photograph fills the screen, which then lifts away to the menu
  mm.add('(min-width: 60.01rem) and (min-height: 32rem)', () => {
    const head = document.querySelector('.bear .head');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=110%', pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true },
    });
    tl.to('.hero__copy', { opacity: 0, y: -60, duration: 0.35 }, 0)
      .to('.sticker', { opacity: 0, scale: 0.6, duration: 0.25 }, 0)
      .to('.ear--l', { x: () => -innerWidth * 0.5, y: -160, rotation: -40, duration: 0.7 }, 0)
      .to('.ear--r', { x: () => innerWidth * 0.5, y: -160, rotation: 40, duration: 0.7 }, 0)
      .to(head, {
        x: () => { const b = head.getBoundingClientRect(); return innerWidth / 2 - (b.left + b.width / 2) + gsap.getProperty(head, 'x'); },
        y: () => { const b = head.getBoundingClientRect(); return innerHeight / 2 - (b.top + b.height / 2) + gsap.getProperty(head, 'y'); },
        scale: () => (Math.hypot(innerWidth, innerHeight) / head.offsetWidth) * 1.08,
        duration: 1,
      }, 0.1);
    return () => {};
  });

  // phones and tablets: the bear pins mid-screen, the ears fly off and the breakfast plate swells
  // until its photograph fills the phone, then lifts away to the menu
  mm.add('(max-width: 60rem), (max-height: 32rem)', () => {
    const bear = document.querySelector('.bear');
    const head = document.querySelector('.bear .head');
    document.querySelector('.hero').classList.add('hero--pin');
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: bear, start: 'center center', end: '+=95%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
    });
    tl.to('.sticker', { opacity: 0, scale: 0.6, duration: 0.25 }, 0)
      .to('.ear--l', { x: () => -innerWidth * 0.7, y: -120, rotation: -50, duration: 0.7 }, 0)
      .to('.ear--r', { x: () => innerWidth * 0.7, y: -120, rotation: 50, duration: 0.7 }, 0)
      .to(head, {
        x: () => { const h = head.getBoundingClientRect(), b = bear.getBoundingClientRect(); return (b.left + b.width / 2) - (h.left + h.width / 2) + gsap.getProperty(head, 'x'); },
        y: () => { const h = head.getBoundingClientRect(), b = bear.getBoundingClientRect(); return (b.top + b.height / 2) - (h.top + h.height / 2) + gsap.getProperty(head, 'y'); },
        scale: () => (Math.hypot(innerWidth, innerHeight) / head.offsetWidth) * 1.1,
        duration: 1,
      }, 0.1);
    // hero copy drifts away as it scrolls up
    gsap.to('.hero__copy', { opacity: 0.25, y: -40, ease: 'none', scrollTrigger: { trigger: '.hero__copy', start: 'bottom 40%', end: 'bottom top', scrub: true } });
    // menu rows rise in
    gsap.utils.toArray('#p-1 .items li, .size').forEach((el) => {
      gsap.from(el, { opacity: 0, y: 24, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 94%' } });
    });
    return () => document.querySelector('.hero').classList.remove('hero--pin');
  });

  addEventListener('load', () => ScrollTrigger.refresh());
  document.querySelectorAll('img').forEach((i) => { if (!i.complete) i.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }); });
})();
