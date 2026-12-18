/* Anonymous guide engagement. No form values, names, email addresses or replay. */
(() => {
  'use strict';
  if (window.bmtGuideAnalyticsInstalled || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  window.bmtGuideAnalyticsInstalled = true;
  const pages = ['index','starting-your-business','getting-your-first-customer','meeting-your-first-customer','quoting-your-first-job','completing-your-first-job','outro','next-steps'];
  const slug = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const step = pages.indexOf(slug);
  if (step < 0 || typeof window.gtag !== 'function') return;
  const emit = (name, params = {}) => window.gtag('event', name, {
    send_to: 'G-BWF7GN8082', guide_name: 'construction_free_guide',
    guide_chapter: slug, guide_step: step, page_path: location.pathname, ...params
  });
  emit('guide_chapter_view');
  if (slug === 'next-steps') emit('guide_next_steps_reached');
  const main = document.querySelector('main');
  const headings = [...(main?.querySelectorAll('h2,h3') || [])];
  const sections = headings.map((node, i) => ({node, id: `${slug}:${i + 1}-${node.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}`.slice(0, 100)}));
  let active = 0, lastTick = performance.now(), lastInteraction = lastTick;
  const sectionTimes = new Map(), seen = new Set(), scrollMarks = new Set();
  const videos = [...document.querySelectorAll('video')];
  const reading = () => {
    const middle = innerHeight * .45;
    let current;
    for (const s of sections) if (s.node.getBoundingClientRect().top <= middle) current = s;
    if (!current && sections[0]?.node.getBoundingClientRect().top < innerHeight * .8) current = sections[0];
    if (main && (main.getBoundingClientRect().bottom < middle || main.getBoundingClientRect().top > innerHeight)) return null;
    return current;
  };
  const tick = () => {
    const now = performance.now(), delta = Math.min((now - lastTick) / 1000, 2); lastTick = now;
    if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
    if (now - lastInteraction > 60000 && !videos.some(v => !v.paused && !v.ended)) return;
    active += delta;
    const section = reading();
    if (section) {
      sectionTimes.set(section.id, (sectionTimes.get(section.id) || 0) + delta);
      if (!seen.has(section.id)) { seen.add(section.id); emit('guide_section_view', {resource_name: section.id}); }
    }
  };
  const flush = () => {
    tick();
    if (active >= 1) { emit('guide_active_time', {active_seconds: Math.round(active * 10) / 10, value: Math.round(active * 10) / 10}); active = 0; }
    for (const [id, seconds] of sectionTimes) if (seconds >= 1) {
      emit('guide_section_time', {resource_name: id, active_seconds: Math.round(seconds * 10) / 10, value: Math.round(seconds * 10) / 10}); sectionTimes.set(id, 0);
    }
  };
  ['pointerdown','keydown','touchstart','scroll'].forEach(type => addEventListener(type, () => {lastInteraction = performance.now();}, {passive:true}));
  setInterval(tick, 1000); setInterval(flush, 15000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); lastTick = performance.now(); });
  addEventListener('pagehide', flush);
  addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    if (max <= 0) return;
    const percent = Math.min(100, 100 * scrollY / max);
    for (const mark of [25,50,75,90]) if (percent >= mark && !scrollMarks.has(mark)) {scrollMarks.add(mark); emit('guide_scroll', {percent_scrolled: mark});}
  }, {passive:true});
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]'); if (!link) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !url.pathname.startsWith('/education/free-guide-7c42/')) return;
    const target = url.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
    if (!pages.includes(target)) return;
    emit('guide_navigation', {resource_name: target, placement: link.closest('.page-controls') ? 'next_back' : link.closest('.course-map') ? 'chapter_menu' : 'lesson_link'});
  });
  videos.forEach((video, i) => {
    const label = slug === 'index' ? 'intro' : slug === 'next-steps' ? 'outro' : `video_${i+1}`;
    let started = false; const marks = new Set();
    video.addEventListener('play', () => { if (!started) {started = true; emit('guide_video_start', {resource_name: label});} });
    video.addEventListener('timeupdate', () => {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      let watched = 0; for (let n=0; n<video.played.length; n++) watched += video.played.end(n)-video.played.start(n);
      for (const mark of [25,50,75,90]) if (watched / video.duration * 100 >= mark && !marks.has(mark)) {marks.add(mark); emit(`guide_video_${mark}`, {resource_name: label});}
    });
    video.addEventListener('ended', () => emit('guide_video_ended', {resource_name: label}));
    video.addEventListener('error', () => emit('guide_video_error', {resource_name: label, error_code: video.error?.code || 0}));
  });
  const form = document.querySelector('#interest-form'); let formStarted = false;
  form?.addEventListener('focusin', () => {if (!formStarted) {formStarted = true; emit('guide_form_start');}});
  document.addEventListener('bmt:guide_interest', e => {
    if (e.detail?.status === 'success') emit('guide_opt_in_success');
    else if (e.detail?.status === 'error') emit('guide_opt_in_error');
  });
})();
