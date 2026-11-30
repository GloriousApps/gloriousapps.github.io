/* GloriousApps // language switch.
   The visible copy is swapped by i18n.css; this file only persists the
   choice, keeps <html lang> honest for screen readers and translators, and
   fills in the handful of strings that live in attributes rather than text
   nodes (document title, aria-labels, tooltips). */
(function () {
  'use strict';

  var STORAGE_KEY = 'gloriousapps-lang';
  var DEFAULT_LANG = 'tr';

  function read() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === 'tr' || stored === 'en') return stored;
    } catch (err) {
      /* private mode or blocked storage: fall through to the default */
    }
    return DEFAULT_LANG;
  }

  function write(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (err) {
      /* nothing to do: the page still works for this visit */
    }
  }

  function applyAttributes(lang) {
    var root = document.documentElement;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);

    var body = document.body;
    if (body) {
      var docTitle = body.getAttribute('data-doc-' + lang);
      if (docTitle) document.title = docTitle;
    }

    var labelled = document.querySelectorAll('[data-label-tr][data-label-en]');
    for (var i = 0; i < labelled.length; i++) {
      var label = labelled[i].getAttribute('data-label-' + lang);
      if (label) labelled[i].setAttribute('aria-label', label);
    }

    var tipped = document.querySelectorAll('[data-tip-tr][data-tip-en]');
    for (var j = 0; j < tipped.length; j++) {
      var tip = tipped[j].getAttribute('data-tip-' + lang);
      if (tip) tipped[j].setAttribute('title', tip);
    }

    var buttons = document.querySelectorAll('.lang-switch button[data-lang-set]');
    for (var k = 0; k < buttons.length; k++) {
      buttons[k].setAttribute(
        'aria-pressed',
        buttons[k].getAttribute('data-lang-set') === lang ? 'true' : 'false'
      );
    }
  }

  function setLang(lang, persist) {
    if (lang !== 'tr' && lang !== 'en') lang = DEFAULT_LANG;
    applyAttributes(lang);
    if (persist) write(lang);
  }

  function init() {
    setLang(read(), false);

    document.addEventListener('click', function (event) {
      var target = event.target.closest
        ? event.target.closest('.lang-switch button[data-lang-set]')
        : null;
      if (!target) return;
      event.preventDefault();
      setLang(target.getAttribute('data-lang-set'), true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.GloriousLang = { set: setLang, get: read };
})();
