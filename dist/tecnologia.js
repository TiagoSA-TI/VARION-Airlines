'use strict';

const tecnologia = (() => {
  const host = document.getElementById('canva-show');
  const screen = host.querySelector('.canva-screen');
  const stage = host.querySelector('.canva-stage');
  const actions = host.querySelector('.canva-actions');
  const reveal = actions.querySelector('.canva-reveal');
  const tools = document.getElementById('canva-tools');
  const returnBar = document.getElementById('tech-return');
  const content = document.getElementById('route-content');
  const title = document.getElementById('canva-title');
  const crumb = document.getElementById('canva-crumb');
  const presentLink = host.querySelector('.canva-intro .primary');
  const closeLink = tools.querySelector('[data-close-presentation]');
  const openLink = document.getElementById('canva-open');
  const author = document.getElementById('canva-credit-author');
  const decks = [
    {
      title: 'Tecnologia e Inovação',
      frameTitle: 'Apresentação de Tecnologia e Inovação da VARION Airlines, por Tiago Souza Andrade',
      preview: 'quem-somos',
      presentation: 'apresentar',
      credit: 'Por Tecnologia da Informação · VARION · ',
      embed: 'https://www.canva.com/design/DAHbwG4uaaA/Con643UnKq09c1_P31aFBg/view?embed'
    },
    {
      title: 'Apresentação final',
      frameTitle: 'Apresentação final da VARION Airlines',
      preview: 'apresentacao-final',
      presentation: 'apresentacao-final/em-tela',
      credit: 'VARION · ',
      embed: 'https://www.canva.com/design/DAHcNOuJPWA/lObkT-HuEdVSOj0BoK3eRA/view?embed'
    }
  ];
  const frames = new Map();
  let activeDeck;
  let demonstrating = false;
  let inactivity;
  let lastPoint;

  function hideTools() {
    clearTimeout(inactivity);
    actions.classList.remove('is-visible');
    reveal.setAttribute('aria-expanded', 'false');
    tools.inert = true;
  }
  function showTools() {
    clearTimeout(inactivity);
    actions.classList.add('is-visible');
    reveal.setAttribute('aria-expanded', 'true');
    tools.inert = false;
    inactivity = setTimeout(() => {
      if (!actions.querySelector(':focus-visible')) hideTools();
    }, 3000);
  }
  function showPlayer(deck) {
    if (!frames.has(deck)) {
      const frame = document.createElement('iframe');
      frame.title = deck.frameTitle;
      frame.allow = 'fullscreen';
      frame.allowFullscreen = true;
      frame.src = deck.embed;
      frames.set(deck, frame);
      screen.append(frame);
    }
    for (const [item, frame] of frames) frame.hidden = item !== deck;
    return frames.get(deck);
  }
  // The external document owns all slide input. The parent listens only on its
  // own surface and small corner target, never over the full iframe.
  stage.addEventListener('pointermove', event => {
    if (actions.hidden || event.pointerType === 'touch') return;
    const point = [event.clientX, event.clientY];
    const moved = lastPoint && Math.hypot(point[0]-lastPoint[0], point[1]-lastPoint[1]) >= 3;
    if (!lastPoint || moved) lastPoint = point;
    if (moved) showTools();
  }, {passive:true});
  stage.addEventListener('pointerdown', () => { if (!actions.hidden) showTools(); }, {passive:true});
  reveal.addEventListener('pointerenter', showTools);
  reveal.addEventListener('click', showTools);
  actions.addEventListener('focusin', showTools);
  actions.addEventListener('focusout', event => {
    if (!actions.contains(event.relatedTarget)) hideTools();
  });
  tools.querySelector('[data-demo]').addEventListener('click', () => {
    demonstrating = true;
    returnBar.querySelector('a').href = '#companhia/' + activeDeck.presentation;
  });
  document.addEventListener('keydown', event => {
    if (!actions.hidden && event.key === 'Escape' && !document.fullscreenElement) {
      location.hash = 'companhia/' + activeDeck.preview;
    }
  });
  function route(page, part, subpage) {
    const path = subpage ? part + '/' + subpage : part;
    activeDeck = page === 'companhia'
      ? decks.find(deck => path === deck.preview || path === deck.presentation)
      : undefined;
    const show = Boolean(activeDeck);
    const presenting = show && path === activeDeck.presentation;
    document.body.classList.toggle('canva-presenting', presenting);
    if (show) demonstrating = false;
    host.hidden = !show;
    content.hidden = show;
    actions.hidden = !presenting;
    returnBar.hidden = !demonstrating;
    hideTools();
    lastPoint = undefined;
    if (show) {
      const frame = showPlayer(activeDeck);
      title.textContent = activeDeck.title;
      crumb.hidden = activeDeck.preview !== 'quem-somos';
      author.textContent = activeDeck.credit;
      presentLink.href = '#companhia/' + activeDeck.presentation;
      closeLink.href = '#companhia/' + activeDeck.preview;
      const canvaUrl = new URL(activeDeck.embed);
      canvaUrl.searchParams.delete('embed');
      openLink.href = canvaUrl.href;
      document.title = activeDeck.title + ' | VARION Airlines';
      window.scrollTo(0, 0);
      if (presenting) frame.focus({preventScroll:true});
      else presentLink.focus({preventScroll:true});
    }
    return show;
  }
  return {route};
})();
