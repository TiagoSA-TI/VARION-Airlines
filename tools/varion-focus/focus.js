'use strict';
chrome.runtime.onMessage.addListener((message, sender) => {
  if (sender.id !== chrome.runtime.id || message?.type !== 'varion-recover-focus') return;
  if (!document.body.classList.contains('canva-presenting')) return;
  const stage = document.querySelector('.canva-stage');
  if (!stage) return;
  stage.focus({preventScroll:true});
});
