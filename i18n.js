/* GLMBOYS // language switch.
   The visible copy is swapped by i18n.css; this file only persists the
   choice, keeps <html lang> honest for screen readers and translators, and
   fills in the handful of strings that live in attributes rather than text
   nodes (document title, aria-labels, tooltips). */
(function () {
  'use strict';

  var STORAGE_KEY = 'glmboys-lang';
  var LEGACY_STORAGE_KEY = 'gloriousapps-lang';
  var DEFAULT_LANG = 'tr';

  function read() {
    try {
      var stored = window.localStorage.getItem(STORAGE_KEY) ||
        window.localStorage.getItem(LEGACY_STORAGE_KEY);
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

    /* Media that exists in both languages, such as the DraftCalc hero reel.
       A <video> will not pick up a new src until load() is called, and a muted
       autoplaying loop has to be told to start again afterwards. */
    var media = document.querySelectorAll('[data-src-tr][data-src-en]');
    for (var m = 0; m < media.length; m++) {
      var el = media[m];
      var poster = el.getAttribute('data-poster-' + lang);
      if (poster) el.setAttribute('poster', poster);

      var src = el.getAttribute('data-src-' + lang);
      if (!src || el.getAttribute('src') === src) continue;
      el.setAttribute('src', src);
      if (typeof el.load !== 'function') continue;
      el.load();
      if (!el.autoplay) continue;
      var started = el.play();
      if (started && typeof started.catch === 'function') {
        /* The browser refused to autoplay: the poster frame stands in for it. */
        started.catch(function () {});
      }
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

  window.GLMBoysLang = { set: setLang, get: read };
})();
