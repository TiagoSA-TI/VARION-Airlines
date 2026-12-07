'use strict';
chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command !== 'recover-focus') return;
  const target = tab?.id != null ? tab : (await chrome.tabs.query({active:true,currentWindow:true}))[0];
  if (target?.id == null) return;
  try { await chrome.tabs.sendMessage(target.id, {type:'varion-recover-focus'}, {frameId:0}); } catch { /* Not on VARION or page not yet loaded. */ }
});
