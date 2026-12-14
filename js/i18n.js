/* ==========================================================================
   TRUTH+ — language support (English / German)

   UI text:   every visible string goes through TP.t('English text', params).
              The English text is the key; German lives in TP.i18n.de
              (js/i18n.de.js). Missing German entries fall back to English.
   Content:   posts, bios, comments, signals … are written in English in
              data.js. js/data.de.js holds a German overlay by id.
              TP.setLang() rebuilds TP.accounts / TP.posts in that language.
   ========================================================================== */
(function () {
  const TP = window.TP;
  const clone = (x) => JSON.parse(JSON.stringify(x));

  /* Untouched English originals. */
  const base = {
    SCENARIO: clone(TP.SCENARIO),
    accounts: clone(TP.accounts),
    posts: clone(TP.posts),
    adPost: clone(TP.adPost),
    scanSteps: clone(TP.scanSteps),
    featureTable: clone(TP.featureTable),
    history: clone(TP.history),
  };

  TP.i18n = TP.i18n || {};
  TP.content = TP.content || {};
  TP.lang = 'en';

  TP.t = function (key, params) {
    const dict = TP.i18n[TP.lang];
    let out = (dict && dict[key]) || key;
    if (params) out = out.replace(/\{(\w+)\}/g, (m, k) => (params[k] != null ? params[k] : m));
    return out;
  };

  TP.locale = () => (TP.lang === 'de' ? 'de-DE' : 'en-US');
  TP.num = (n) => Number(n).toLocaleString(TP.locale());

  const applyPost = (p, o) => {
    if (!o) return p;
    if (o.text) p.text = o.text;
    if (o.aiNote) p.aiNote = o.aiNote;
    if (o.caption && p.media) p.media.caption = o.caption;
    if (o.comments) o.comments.forEach((txt, i) => { if (p.comments[i] && txt) p.comments[i].text = txt; });
    if (o.sources) o.sources.forEach((name, i) => { if (p.sources && p.sources[i] && name) p.sources[i].name = name; });
    return p;
  };

  TP.setLang = function (lang) {
    TP.lang = lang === 'de' ? 'de' : 'en';
    const o = TP.content[TP.lang] || {};

    TP.SCENARIO = Object.assign(clone(base.SCENARIO), o.SCENARIO || {});

    const accounts = clone(base.accounts);
    Object.keys(o.accounts || {}).forEach((id) => { if (accounts[id]) Object.assign(accounts[id], o.accounts[id]); });
    TP.accounts = accounts;

    TP.posts = clone(base.posts).map((p) => applyPost(p, (o.posts || {})[p.id]));
    TP.adPost = applyPost(clone(base.adPost), (o.posts || {})[base.adPost.id]);
    TP.scanSteps = o.scanSteps || clone(base.scanSteps);
    TP.featureTable = o.featureTable || clone(base.featureTable);
    TP.history = Object.assign(clone(base.history), o.history || {});

    document.documentElement.lang = TP.lang;
  };
})();
