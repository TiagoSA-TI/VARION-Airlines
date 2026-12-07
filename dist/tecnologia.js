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
  let frame;
  let presenting = false;
  let demonstrating = false;
  let ownsFullscreen = false;
  let fullscreenPending = false;
  const returnButton = document.querySelector('[data-return-slides]');
  const recover = host.querySelector('[data-recover-focus]');

  function focusStage() {
    if (presenting) stage.focus({ preventScroll: true });
  }

  function enterPresentation() {
    location.hash = fullPage;
    // Keep one fullscreen session across both the site and the original Canva.
    // Request it directly from the user gesture; never fullscreen the iframe.
    if (document.fullscreenElement || fullscreenPending || !document.documentElement.requestFullscreen) return;
    fullscreenPending = true;
    ownsFullscreen = true;
    document.documentElement.requestFullscreen().catch(() => {
      ownsFullscreen = false;
    }).finally(() => { fullscreenPending = false; });
  }

  function leaveFullscreen() {
    if (ownsFullscreen && document.fullscreenElement === document.documentElement) {
      ownsFullscreen = false;
      document.exitFullscreen().catch(() => {});
    }
  }

  function route(page, part, subpage) {
    const show = page === 'companhia' && part === 'apresentacao-final'
      && (!subpage || subpage === 'em-tela');
    const wasPresenting = presenting;
    presenting = show && subpage === 'em-tela';
    if (show) demonstrating = false;
    document.body.classList.toggle('canva-presenting', presenting);
    // Preserve the same iframe instance and its layout during the demonstration.
    host.hidden = !show && !demonstrating;
    host.classList.toggle('canva-parked', !show && demonstrating);
    host.inert = !show;
    content.hidden = show;
    actions.hidden = !presenting;
    recover.hidden = !presenting;
    returnButton.hidden = show || !demonstrating || !frame;
    if (!presenting) {
      if (!demonstrating) leaveFullscreen();
    }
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
    leaveFullscreen();
    go('conta/acessar');
  }

  player.querySelector('[data-presenter-exit]').addEventListener('click', exit);
  present.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    enterPresentation();
  });

  // Controls belong to the parent page. Do not intercept clicks in the Canva
  // or repeatedly change focus while the presenter is navigating the slides.
  returnButton.addEventListener('click', enterPresentation);
  recover.addEventListener('click', () => {
    focusStage();
  });
  for (const control of [actions, recover]) {
    control.addEventListener('pointerenter', () => {
      if (document.activeElement === frame) focusStage();
    });
  }

  document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement === document.documentElement && ownsFullscreen) {
      if (!presenting && !demonstrating && location.hash !== fullPage) leaveFullscreen();
      return;
    }
    if (document.fullscreenElement || !ownsFullscreen) return;
    ownsFullscreen = false;
    if (presenting && location.hash === fullPage) location.replace(overview);
  });

  function demonstrate() {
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
