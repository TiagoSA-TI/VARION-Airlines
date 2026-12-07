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
  const recover = host.querySelector('[data-recover-focus]');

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

  function focusStage() {
    if (presenting) stage.focus({ preventScroll: true });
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
    recover.hidden = !presenting;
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
      else if (!wasPresenting) focusStage();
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

  // Only actual movement may wake the cursor. A change in hit testing
  // when the idle shield appears must not restart the timer.
  stage.addEventListener('pointermove', event => {
    if (event.movementX || event.movementY) showSlideCursor();
  });
  idleShield.addEventListener('pointerdown', event => {
    event.preventDefault();
    focusStage();
  });
  // Reclaim keyboard shortcuts from the embedded document when the
  // presenter moves into the VARION control area, without focusing its menu.
  actions.addEventListener('pointerenter', () => {
    clearTimeout(cursorTimer);
    screen.classList.remove('canva-cursor-idle');
    focusStage();
  });
  actions.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {
      actions.open = false;
      if (actions.contains(document.activeElement)) focusStage();
    }
    showSlideCursor();
  });
  actions.addEventListener('toggle', () => {
    if (!actions.open && actions.contains(document.activeElement)) focusStage();
    showSlideCursor();
  });
  returnButton.addEventListener('click', enterPresentation);
  recover.addEventListener('pointerenter', focusStage);
  recover.addEventListener('click', () => {
    actions.open = false;
    focusStage();
    showSlideCursor();
  });

  stage.addEventListener('fullscreenchange', () => {
    if (location.hash !== fullPage) {
      leaveFullscreen();
    } else if (!document.fullscreenElement) {
      location.replace(overview);
    } else if (document.fullscreenElement === stage) {
      focusStage();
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
    if (presenting && event.altKey && !event.ctrlKey && !event.shiftKey && !event.metaKey && event.code === 'KeyR') {
      event.preventDefault();
      focusStage();
      return;
    }
    if (event.altKey || event.shiftKey || event.ctrlKey || event.metaKey || !frame) return;
    // Single-letter shortcuts must never interrupt a form or editable field.
    if (event.target instanceof Element && (event.target.closest('input, textarea, select, [role="textbox"]') || event.target.isContentEditable)) return;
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
