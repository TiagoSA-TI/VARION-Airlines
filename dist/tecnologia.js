'use strict';

const tecnologia = (() => {
  const overview = '#companhia/apresentacao-final';
  const fullPage = overview + '/em-tela';
  const host = document.getElementById('canva-show');
  const player = document.getElementById('canva-player');
  const stage = host.querySelector('.canva-stage');
  const screen = host.querySelector('.canva-screen');
  const actions = host.querySelector('.canva-actions');
  const demo = actions.querySelector('[data-demo]');
  const content = document.getElementById('route-content');
  let frame;
  let presenting = false;
  let demonstrating = false;

  function route(page, part, subpage) {
    const show = page === 'companhia' && part === 'apresentacao-final'
      && (!subpage || subpage === 'em-tela');
    presenting = show && subpage === 'em-tela';
    if (show) demonstrating = false;
    document.body.classList.toggle('canva-presenting', presenting);
    host.hidden = !show;
    content.hidden = show;
    actions.hidden = !presenting;
    if (!presenting) actions.open = false;
    if (show) {
      document.title = 'Apresentação final | VARION Airlines';
      window.scrollTo(0, 0);
      const focusTarget = presenting ? stage : player.querySelector('.primary');
      focusTarget.focus({ preventScroll: true });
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
    go('conta/acessar');
  }

  player.querySelector('[data-presenter-exit]').addEventListener('click', exit);

  function demonstrate() {
    actions.open = false;
    demonstrating = true;
    location.hash = 'inicio';
  }

  demo.addEventListener('click', demonstrate);
  document.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing) return;
    if (presenting && event.key === 'Escape' && !document.fullscreenElement) {
      actions.open = false;
      location.hash = overview;
      return;
    }
    if (!event.altKey || !event.shiftKey || event.ctrlKey || event.metaKey || !frame) return;
    if (event.code === 'KeyD' && presenting) {
      event.preventDefault();
      demonstrate();
    } else if (event.code === 'KeyA' && demonstrating) {
      event.preventDefault();
      location.hash = fullPage;
    }
  });

  return { route, access, exit, active: () => Boolean(frame) };
})();
