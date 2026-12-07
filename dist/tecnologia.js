'use strict';

const tecnologia = (() => {
  const overview = '#companhia/apresentacao-final';
  const fullPage = overview + '/em-tela';
  const host = document.getElementById('canva-show');
  const player = document.getElementById('canva-player');
  const present = player.querySelector('.primary');
  const stage = host.querySelector('.canva-stage');
  const screen = host.querySelector('.canva-screen');
  const actions = host.querySelector('.canva-actions');
  const demo = actions.querySelector('[data-demo]');
  const content = document.getElementById('route-content');
  const mousePresentation = window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame;
  let presenting = false;
  let demonstrating = false;
  let cursorTimer;
  const idleShield = host.querySelector('.canva-idle-shield');
  const returnButton = document.querySelector('[data-return-slides]');
  const controls = actions.querySelector('summary');

  function showSlideCursor() {
    clearTimeout(cursorTimer);
    screen.classList.remove('canva-cursor-idle');
    if (presenting && mousePresentation.matches && !actions.open) {
      // A cross-origin iframe cannot report its pointer activity to this page.
      // Use a separate shield instead of disabling the iframe itself.
      cursorTimer = setTimeout(() => {
        if (presenting && !actions.open && !actions.matches(':hover')) {
          screen.classList.add('canva-cursor-idle');
        }
      }, 2500);
    }
  }

  function focusControls() {
    if (presenting) controls.focus({ preventScroll: true });
  }

  function enterPresentation() {
    location.hash = fullPage;
    host.hidden = false;
    if (stage.requestFullscreen && !document.fullscreenElement) {
      stage.requestFullscreen().catch(() => {
        // The presentation route also works when the browser denies fullscreen.
      });
    }
  }

  function leaveFullscreen() {
    if (document.fullscreenElement && stage.contains(document.fullscreenElement)) {
      document.exitFullscreen().catch(() => {
        // A browser exit may already be in progress.
      });
    }
  }

  function route(page, part, subpage) {
    const show = page === 'companhia' && part === 'apresentacao-final'
      && (!subpage || subpage === 'em-tela');
    const wasPresenting = presenting;
    presenting = show && subpage === 'em-tela';
    if (show) demonstrating = false;
    document.body.classList.toggle('canva-presenting', presenting);
    host.hidden = !show;
    content.hidden = show;
    actions.hidden = !presenting;
    returnButton.hidden = show || !demonstrating || !frame;
    if (!presenting) {
      actions.open = false;
      leaveFullscreen();
    }
    if (presenting !== wasPresenting) showSlideCursor();
    if (show) {
      document.title = 'Apresentação final | VARION Airlines';
      window.scrollTo(0, 0);
      if (!presenting) present.focus({ preventScroll: true });
      else if (!wasPresenting) frame?.focus({ preventScroll: true });
    }
    return show;
  }

  async function access(username, password, form) {
    let response, result;
    try {
      response = await fetch('/api/apresentacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      result = await response.json();
    } catch {
      throw Error('Não foi possível fazer login agora. Tente novamente.');
    }
    if (!response.ok) throw Error(result.message || 'Não foi possível fazer login.');
    if (!form.isConnected) return;

    const url = new URL(result.embed);
    if (url.origin !== 'https://www.canva.com' || !url.pathname.startsWith('/design/')) {
      throw Error('Não foi possível carregar a apresentação.');
    }
    contas.logout();
    frame = document.createElement('iframe');
    frame.title = 'Apresentação final da VARION Airlines';
    frame.allow = 'fullscreen';
    frame.allowFullscreen = true;
    frame.src = url.href;
    screen.append(frame);
    location.hash = overview;
  }

  function exit() {
    frame?.remove();
    frame = undefined;
    demonstrating = false;
    returnButton.hidden = true;
    clearTimeout(cursorTimer);
    go('conta/acessar');
  }

  player.querySelector('[data-presenter-exit]').addEventListener('click', exit);
  present.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    enterPresentation();
  });

  screen.addEventListener('pointerenter', showSlideCursor);
  screen.addEventListener('pointermove', event => {
    if (event.target !== idleShield || event.movementX || event.movementY) showSlideCursor();
  });
  screen.addEventListener('pointerdown', showSlideCursor);

  // Motion wakes the transparent shield. A deliberate click also wakes it,
  // without sending an accidental click to the slide underneath.
  idleShield.addEventListener('pointermove', event => {
    if (event.movementX || event.movementY) showSlideCursor();
  });
  idleShield.addEventListener('pointerdown', event => {
    event.preventDefault();
    showSlideCursor();
  });
  actions.addEventListener('pointerenter', () => {
    clearTimeout(cursorTimer);
    screen.classList.remove('canva-cursor-idle');
    focusControls();
  });
  actions.addEventListener('pointerleave', () => {
    if (!actions.open && document.activeElement === controls) {
      frame?.focus({ preventScroll: true });
    }
    showSlideCursor();
  });
  actions.addEventListener('toggle', () => {
    if (presenting && !actions.open && !actions.matches(':hover') && actions.contains(document.activeElement)) {
      frame?.focus({ preventScroll: true });
    }
    showSlideCursor();
  });
  screen.addEventListener('pointerenter', () => {
    if (actions.open) actions.open = false;
  });
  returnButton.addEventListener('click', enterPresentation);

  stage.addEventListener('fullscreenchange', () => {
    if (location.hash !== fullPage) {
      leaveFullscreen();
    } else if (!document.fullscreenElement) {
      location.replace(overview);
    } else if (document.fullscreenElement === stage) {
      frame?.focus({ preventScroll: true });
    }
  });

  function demonstrate() {
    actions.open = false;
    demonstrating = true;
    location.hash = 'inicio';
  }

  demo.addEventListener('click', demonstrate);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return;
    if (presenting && event.key === 'Escape' && !document.fullscreenElement) {
      event.preventDefault();
      location.replace(overview);
      return;
    }
    if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || !frame) return;
    if (event.code === 'KeyD' && presenting) {
      event.preventDefault();
      demonstrate();
    } else if (event.code === 'KeyA' && demonstrating) {
      event.preventDefault();
      enterPresentation();
    }
  }, true);

  return { route, access, exit, active: () => Boolean(frame) };
})();
