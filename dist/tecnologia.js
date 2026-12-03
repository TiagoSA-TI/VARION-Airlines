'use strict';

const tecnologia = (() => {
  const overview = '#companhia/apresentacao-final';
  const fullPage = overview + '/em-tela';
  const host = document.getElementById('canva-show');
  const form = document.getElementById('canva-login');
  const status = document.getElementById('canva-login-status');
  const player = document.getElementById('canva-player');
  const screen = host.querySelector('.canva-screen');
  const actions = host.querySelector('.canva-actions');
  const demo = actions.querySelector('[data-demo]');
  const heading = document.getElementById('canva-title');
  const content = document.getElementById('route-content');
  let frame;
  let presenting = false;
  let demonstrating = false;

  function route(page, part, subpage) {
    const show = page === 'companhia' && part === 'apresentacao-final'
      && (!subpage || subpage === 'em-tela');
    presenting = Boolean(show && frame && subpage === 'em-tela');
    if (show) demonstrating = false;
    document.body.classList.toggle('canva-presenting', presenting);
    host.hidden = !show;
    content.hidden = show;
    form.hidden = Boolean(frame);
    player.hidden = !frame;
    actions.hidden = !presenting;
    if (show) {
      document.title = 'Apresentação final | VARION Airlines';
      window.scrollTo(0, 0);
      const focusTarget = presenting ? actions.querySelector('summary') : frame ? player.querySelector('.primary') : heading;
      focusTarget.focus({ preventScroll: true });
    }
    return show;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = form.querySelector('button[type="submit"]');
    if (submit.disabled) return;
    const { username, password } = Object.fromEntries(new FormData(form));
    submit.disabled = true;
    status.textContent = 'Verificando acesso…';
    try {
      const response = await fetch('/api/apresentacao', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim().toLowerCase(), password })
      });
      const result = await response.json();
      if (!response.ok) {
        status.textContent = result.message;
        return;
      }

      const url = new URL(result.embed);
      if (url.origin !== 'https://www.canva.com' || !url.pathname.startsWith('/design/')) {
        throw new Error('Endereço do player inválido');
      }
      frame = document.createElement('iframe');
      frame.title = 'Apresentação final da VARION Airlines';
      frame.allow = 'fullscreen';
      frame.allowFullscreen = true;
      frame.src = url.href;
      screen.append(frame);
      form.reset();
      status.textContent = '';
      render();
    } catch {
      status.textContent = 'Não foi possível abrir a apresentação. Tente novamente.';
    } finally {
      submit.disabled = false;
    }
  });

  player.querySelector('[data-presenter-exit]').addEventListener('click', () => {
    frame.remove();
    frame = undefined;
    render();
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

  return { route };
})();
