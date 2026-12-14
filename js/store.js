/* ==========================================================================
   TRUTH+ — persistent user state (localStorage)
   ========================================================================== */
(function () {
  const TP = window.TP;
  const KEY = 'truthplus.state.v1';

  const browserLang = () => (/^de\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'de' : 'en');

  const defaults = () => ({
    lang: browserLang(),   // 'en' | 'de'
    tier: 'free',
    settings: { strictness: 'balanced', hideBots: true, hideAI: true, uncertain: 'mark' },
    manualHidden: [],   // post ids hidden by hand (Basic)
    revealed: [],       // post ids shown despite the filter
    knownRemoved: [],   // accounts the user was already notified about
    knownHidden: [],    // posts the user was already notified about
    notifications: [
      { id: 'n0', kind: 'info', icon: 'comment', tpl: 'Petra Brandt mentioned you: “Lena, call me please.”', route: 'feed', time: '06:30', read: false },
    ],
    appeals: {},        // accountId -> { queue }
    scansUsed: 0,
    groundTruth: false, // presenter mode: reveal reality behind classifications
    splashSeen: false,
  });

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaults();
      const saved = JSON.parse(raw);
      const d = defaults();
      return Object.assign(d, saved, { settings: Object.assign(d.settings, saved.settings || {}) });
    } catch (e) {
      return defaults();
    }
  }

  let state = load();
  const listeners = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }
  function emit() { listeners.forEach((fn) => fn(state)); }

  TP.store = {
    get: () => state,
    update(fn) { fn(state); save(); emit(); },
    reset() { state = defaults(); save(); emit(); },
    subscribe(fn) { listeners.push(fn); },
  };
})();
