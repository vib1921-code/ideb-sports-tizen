(function () {
  'use strict';
  if (window.__idebRemoteReady) return;
  window.__idebRemoteReady = true;
  var enabled = true;
  var cursor, hint, timer;
  var x = Math.round(window.innerWidth / 2);
  var y = Math.round(window.innerHeight / 2);
  var step = 32;

  function createOverlay() {
    if (cursor || !document.documentElement) return;
    cursor = document.createElement('div');
    cursor.setAttribute('aria-hidden', 'true');
    cursor.style.cssText = 'position:fixed;width:28px;height:28px;border:3px solid white;border-radius:50%;background:rgba(0,150,255,.45);box-shadow:0 0 0 2px #0079ff,0 1px 10px #000;pointer-events:none;z-index:2147483647;transform:translate(-50%,-50%);display:none;';
    hint = document.createElement('div');
    hint.setAttribute('aria-hidden', 'true');
    hint.style.cssText = 'position:fixed;bottom:26px;left:50%;transform:translateX(-50%);padding:12px 22px;background:rgba(0,0,0,.85);color:white;border-radius:10px;font:20px sans-serif;white-space:nowrap;pointer-events:none;z-index:2147483647;display:none;';
    document.documentElement.appendChild(cursor);
    document.documentElement.appendChild(hint);
  }
  function showHint(message) {
    createOverlay();
    if (!hint) return;
    hint.textContent = message;
    hint.style.display = 'block';
    clearTimeout(timer);
    timer = setTimeout(function () { hint.style.display = 'none'; }, 3500);
  }
  function draw() {
    createOverlay();
    if (!cursor) return;
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    cursor.style.display = enabled ? 'block' : 'none';
  }
  function move(dx, dy) {
    var maxX = Math.max(1, window.innerWidth - 2);
    var maxY = Math.max(1, window.innerHeight - 2);
    var nx = x + dx * step;
    var ny = y + dy * step;
    if (ny < 1 || ny > maxY) window.scrollBy(0, dy * 110);
    if (nx < 1 || nx > maxX) window.scrollBy(dx * 110, 0);
    x = Math.max(1, Math.min(maxX, nx));
    y = Math.max(1, Math.min(maxY, ny));
    draw();
  }
  function clickAt(doc, cx, cy) {
    var target = doc.elementFromPoint(cx, cy);
    if (!target) return;
    if (target.tagName === 'IFRAME') {
      try {
        var rect = target.getBoundingClientRect();
        if (target.contentDocument) {
          clickAt(target.contentDocument, cx - rect.left - target.clientLeft, cy - rect.top - target.clientTop);
          return;
        }
      } catch (e) {}
      try { target.focus(); } catch (e) {}
      showHint('Embedded player: use its own controls');
      return;
    }
    var interactive = target.closest ? target.closest('a,button,input,select,textarea,[role="button"],[tabindex],label,video') : null;
    if (interactive) target = interactive;
    if (target.disabled) return;
    try { target.focus(); } catch (err) {}
    if (target.tagName === 'VIDEO') {
      if (target.paused) {
        try { var play = target.play(); if (play && play.catch) play.catch(function () {}); } catch (err) {}
      } else target.pause();
    } else if (typeof target.click === 'function') {
      target.click();
    } else {
      var event = doc.createEvent('MouseEvents');
      event.initMouseEvent('click', true, true, doc.defaultView, 1, 0, 0, cx, cy, false, false, false, false, 0, null);
      target.dispatchEvent(event);
    }
  }
  function onKey(e) {
    var code = e.keyCode || e.which;
    var key = e.key || '';
    if (code === 406 || key === 'ColorF3Blue' || key === 'F4') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (e.repeat) return;
      enabled = !enabled;
      draw();
      showHint(enabled ? 'Pointer ON • arrows + OK' : 'Pointer OFF • Blue to enable');
      return;
    }
    if (!enabled) return;
    var dx = 0, dy = 0;
    if (code === 37 || key === 'ArrowLeft') dx = -1;
    else if (code === 39 || key === 'ArrowRight') dx = 1;
    else if (code === 38 || key === 'ArrowUp') dy = -1;
    else if (code === 40 || key === 'ArrowDown') dy = 1;
    else if (code === 13 || key === 'Enter') {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat) clickAt(document, x, y);
      return;
    } else return;
    e.preventDefault(); e.stopImmediatePropagation();
    move(dx, dy);
  }
  function init() {
    createOverlay();
    draw();
    showHint('Arrows: move • OK: select • Blue: toggle');
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', function () {
      x = Math.max(1, Math.min(x, window.innerWidth - 2));
      y = Math.max(1, Math.min(y, window.innerHeight - 2));
      draw();
    });
    try { window.tizen.tvinputdevice.registerKey('ColorF3Blue'); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
