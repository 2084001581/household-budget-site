// Hearth & Ledger — hash router. One page, six views, every view reached by
// a link in the header (and the footer on a phone). No network, no build.
'use strict';

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return VIEWS[hash] ? hash : '/';
}

function render() {
  const route = currentRoute();
  const view = VIEWS[route];
  document.getElementById('app').innerHTML = view.html();
  document.querySelectorAll('.nav a').forEach(a => {
    a.classList.toggle('on', a.getAttribute('href') === '#' + route);
  });
  if (view.bind) view.bind();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
document.addEventListener('DOMContentLoaded', render);
