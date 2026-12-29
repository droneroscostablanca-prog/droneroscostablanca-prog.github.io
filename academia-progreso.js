/* Progreso personal: sin cuentas, sin servidor ni peticiones de seguimiento. */
(() => {
  'use strict';
  const prefix = 'dcb_academia_v1:';
  const courseId = href => new URL(href, location.href).pathname.split('/').pop().replace(/\.html$/, '');
  const labels = { pending: 'Pendiente', started: 'Iniciado', completed: 'Visto' };
  const memory = new Map();
  let persistent = true;
  try {
    const probe = prefix + 'probe';
    localStorage.setItem(probe, '1');
    localStorage.removeItem(probe);
  } catch (_) { persistent = false; }

  const key = (course, n) => prefix + course + ':' + n;
  function read(course, n) {
    const k = key(course, n);
    let value = memory.get(k);
    if (persistent) {
      try { value = localStorage.getItem(k); } catch (_) { persistent = false; }
    }
    return value === 'completed' || value === 'started' ? value : 'pending';
  }
  function write(course, n, value) {
    const k = key(course, n);
    memory.set(k, value);
    if (persistent) {
      try { localStorage.setItem(k, value); } catch (_) { persistent = false; }
    }
  }
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }
  function progressPanel(course, total, target, before) {
    const panel = element('div', 'dcb-progress');
    const summary = element('p', 'dcb-progress-summary');
    summary.setAttribute('aria-live', 'polite');
    const bar = element('progress', 'dcb-progress-bar');
    bar.max = total;
    bar.setAttribute('aria-label', 'Vídeos completados');
    panel.append(summary, bar);
    target.insertBefore(panel, before || null);
    return () => {
      let completed = 0;
      for (let n = 1; n <= total; n++) if (read(course, n) === 'completed') completed++;
      bar.value = completed;
      const label = completed + ' de ' + total + ' vídeos vistos · ' + Math.round(100 * completed / total) + ' %';
      if (summary.textContent !== label) summary.textContent = label;
    };
  }
  function localNote() {
    return persistent ? 'Tu progreso se guarda solo en este navegador.' :
      'No se puede guardar en este navegador; el progreso durará solo mientras esta página esté abierta.';
  }

  const lessons = [...document.querySelectorAll('.lesson[data-module]')];
  if (lessons.length) {
    const course = courseId(location.href);
    const playlist = document.querySelector('.playlist');
    const list = playlist.querySelector('.lessons');
    const video = document.querySelector('#lesson-video');
    const loadButton = document.querySelector('#play-lesson');
    const external = document.querySelector('#external-link');
    const controls = element('section', 'dcb-mark');
    controls.setAttribute('aria-label', 'Control de progreso del vídeo');
    const mark = element('button', 'dcb-mark-button');
    mark.type = 'button';
    const note = element('p', 'dcb-progress-note');
    const storageNote = element('p', 'dcb-progress-note');
    controls.append(mark, note, storageNote);
    const nextArea = document.querySelector('.next-area');
    nextArea.parentElement.insertBefore(controls, nextArea);

    const updatePanel = progressPanel(course, lessons.length, playlist, list);
    const badges = lessons.map(button => {
      const badge = element('small', 'dcb-lesson-state');
      button.querySelector('.lesson-info').append(badge);
      return badge;
    });
    function activeNumber() {
      const active = lessons.find(button => button.getAttribute('aria-pressed') === 'true');
      return active ? Number(active.dataset.module) + 1 : 1;
    }
    function render() {
      lessons.forEach((button, i) => {
        const state = read(course, Number(button.dataset.module) + 1);
        button.dataset.progress = state;
        badges[i].textContent = (state === 'completed' ? '✓ ' : '') + labels[state];
      });
      const state = read(course, activeNumber());
      mark.textContent = state === 'completed' ? '✓ Visto · Desmarcar' : 'Marcar como visto';
      mark.setAttribute('aria-pressed', String(state === 'completed'));
      note.textContent = video
        ? 'Al terminar el vídeo se marcará como visto automáticamente. También puedes cambiarlo aquí.'
        : 'HeyGen no comunica de forma verificable el final del vídeo. Pulsa «Marcar como visto» cuando lo termines.';
      storageNote.textContent = localNote();
      updatePanel();
    }
    function start() {
      const n = activeNumber();
      if (read(course, n) === 'pending') write(course, n, 'started');
      render();
    }
    mark.addEventListener('click', () => {
      const n = activeNumber();
      write(course, n, read(course, n) === 'completed' ? 'started' : 'completed');
      render();
    });
    if (video) {
      video.addEventListener('playing', start);
      video.addEventListener('ended', () => {
        write(course, activeNumber(), 'completed');
        render();
      });
    }
    if (loadButton) loadButton.addEventListener('click', start);
    if (external) external.addEventListener('click', start);
    lessons.forEach(button => button.addEventListener('click', render));
    ['#prev-lesson', '#next-lesson'].forEach(sel => {
      document.querySelector(sel)?.addEventListener('click', render);
    });
    addEventListener('hashchange', render);
    addEventListener('pageshow', render);
    addEventListener('storage', e => { if (!e.key || e.key.startsWith(prefix)) render(); });
    render();
  } else {
    const cards = [...document.querySelectorAll('.tutorial-card')];
    const updates = cards.map(card => {
      const link = card.querySelector('.tutorial-info a');
      const total = Number(link?.dataset.progressTotal);
      if (!link || !Number.isInteger(total) || total < 1) return null;
      return progressPanel(courseId(link.href), total, link.parentElement, link);
    }).filter(Boolean);
    const intro = document.querySelector('.library-intro');
    const info = element('p', 'dcb-library-note');
    if (intro && updates.length) intro.after(info);
    const render = () => {
      updates.forEach(update => update());
      info.textContent = localNote();
    };
    addEventListener('pageshow', render);
    addEventListener('storage', e => { if (!e.key || e.key.startsWith(prefix)) render(); });
    render();
  }
})();
