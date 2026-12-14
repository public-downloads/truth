/* ==========================================================================
   TRUTH+ — simulated detection engine
   Pure functions: given the prepared data and the user's state (plan +
   filter settings), decide how every account and post is classified,
   labelled and whether it is hidden.
   ========================================================================== */
(function () {
  const TP = window.TP;

  /* What each plan can do. Mirrors the comparison table in the concept. */
  TP.tiers = {
    free:    { id: 'free',    rank: 0, name: 'Free',                short: 'Free',         price: '0 €',     labels: false, ai: 'none',    hide: 'none',   sources: 0,  filter: 'none',   score: 'none',     scans: 0,        appeals: false },
    basic:   { id: 'basic',   rank: 1, name: 'TRUTH+ Basic',        short: 'Basic',        price: '4,99 €',  labels: true,  ai: 'limited', hide: 'manual', sources: 1,  filter: 'simple', score: 'simple',   scans: 3,        appeals: false },
    premium: { id: 'premium', rank: 2, name: 'TRUTH+ Premium',      short: 'Premium',      price: '14,99 €', labels: true,  ai: 'full',    hide: 'auto',   sources: 99, filter: 'custom', score: 'detailed', scans: Infinity, appeals: false },
    plus:    { id: 'plus',    rank: 3, name: 'TRUTH+ Premium Plus', short: 'Premium Plus', price: '29,99 €', labels: true,  ai: 'full',    hide: 'auto',   sources: 99, filter: 'custom', score: 'detailed', scans: Infinity, appeals: true },
  };
  TP.tierOrder = ['free', 'basic', 'premium', 'plus'];

  /* Detection strictness. A post/account is flagged when its value crosses the threshold. */
  TP.thresholds = {
    relaxed:  { bot: 0.95, ai: 0.95, trust: 0.40 },
    balanced: { bot: 0.85, ai: 0.85, trust: 0.60 },
    maximum:  { bot: 0.70, ai: 0.70, trust: 0.75 },
  };
  /* Basic plan: AI detection only catches the most obvious cases. */
  const LIMITED_AI_THRESHOLD = 0.95;

  const E = (TP.engine = {});

  E.caps = (s) => TP.tiers[s.tier] || TP.tiers.free;
  E.strictness = (s) => (E.caps(s).filter === 'custom' ? s.settings.strictness : 'balanced');
  E.thresholds = (s) => TP.thresholds[E.strictness(s)] || TP.thresholds.balanced;
  E.level = (v) => TP.t(v >= 0.8 ? 'High' : v >= 0.5 ? 'Medium' : 'Low');

  /* Account verdict: unchecked | self | official | partner | bot | uncertain | verified */
  E.assessAccount = (acc, s) => {
    if (acc.self) return 'self';
    if (!E.caps(s).labels) return 'unchecked';
    if (acc.official) return 'official';
    if (acc.partner) return 'partner';
    const t = E.thresholds(s);
    if (acc.botProb >= t.bot) return 'bot';
    if (acc.trust < t.trust) return 'uncertain';
    return 'verified';
  };

  E.aiDetected = (aiProb, s) => {
    const c = E.caps(s);
    if (c.ai === 'full') return aiProb >= E.thresholds(s).ai;
    if (c.ai === 'limited') return aiProb >= LIMITED_AI_THRESHOLD;
    return false;
  };

  /* Is the whole account removed from the user's feed (automatic filtering)? */
  E.isRemoved = (acc, s) => {
    if (E.caps(s).hide !== 'auto' || acc.self || acc.official) return false;
    const v = E.assessAccount(acc, s);
    return (v === 'bot' && s.settings.hideBots) || (v === 'uncertain' && s.settings.uncertain === 'hide');
  };

  E.removedAccounts = (s) => Object.values(TP.accounts).filter((a) => E.isRemoved(a, s));

  /* Full assessment of one post. */
  E.assessPost = (post, s) => {
    const acc = TP.accounts[post.author];
    const c = E.caps(s);
    const r = { post, acc, verdict: 'unchecked', accountVerdict: 'unchecked', ai: false, exempt: false, hidden: false, hiddenBy: null, revealed: false };

    if (post.ad) {
      r.verdict = 'ad';
      if (c.hide === 'auto') { r.hidden = true; r.hiddenBy = 'adfree'; }
      return r;
    }
    if (acc.self) { r.verdict = 'self'; return r; }
    if (!c.labels) return r;

    const av = E.assessAccount(acc, s);
    r.accountVerdict = av;
    r.ai = E.aiDetected(post.aiProb || 0, s);

    let v = av;
    if (av === 'partner' || av === 'official') r.exempt = r.ai; // paid status: AI filter not applied
    else if (av !== 'bot' && r.ai) v = 'ai';
    r.verdict = v;

    if (c.hide !== 'none' && s.manualHidden.includes(post.id)) {
      r.hidden = true; r.hiddenBy = 'manual';
    } else if (c.hide === 'auto') {
      if (E.isRemoved(acc, s)) { r.hidden = true; r.hiddenBy = av; }
      else if (v === 'ai' && s.settings.hideAI) { r.hidden = true; r.hiddenBy = 'ai'; }
    }
    if (r.hidden && r.hiddenBy !== 'manual' && s.revealed.includes(post.id)) {
      r.hidden = false; r.revealed = true;
    }
    return r;
  };

  E.assessComment = (cm, s) => {
    const acc = TP.accounts[cm.author];
    return { cm, acc, verdict: E.assessAccount(acc, s), hidden: E.isRemoved(acc, s) };
  };

  const byTime = (a, b) => a.minutesAgo - b.minutesAgo;

  /* The feed in display order, including the sponsored post. */
  E.feed = (s) => {
    const res = TP.posts.slice().sort(byTime).map((p) => E.assessPost(p, s));
    res.splice(3, 0, E.assessPost(TP.adPost, s));
    return res;
  };

  E.postsBy = (id, s) => TP.posts.filter((p) => p.author === id).sort(byTime).map((p) => E.assessPost(p, s));

  E.stats = (s) => {
    const res = E.feed(s).filter((r) => !r.post.ad);
    const n = (v) => res.filter((r) => r.verdict === v).length;
    return {
      total: res.length,
      hidden: res.filter((r) => r.hidden).length,
      visible: res.filter((r) => !r.hidden).length,
      bots: n('bot'),
      ai: n('ai'),
      uncertain: n('uncertain'),
      verified: n('verified') + n('partner'),
      flagged: n('bot') + n('ai') + n('uncertain'),
    };
  };

  /* All analysable accounts (not Lena, not TRUTH+ itself). */
  E.accountRows = (s) =>
    Object.values(TP.accounts)
      .filter((a) => !a.self && !a.official)
      .map((a) => ({ acc: a, v: E.assessAccount(a, s), removed: E.isRemoved(a, s), wrong: E.misclassified(a, s) }))
      .sort((x, y) => y.acc.botProb - x.acc.botProb);

  /* Presenter-only: where does the system's verdict disagree with reality? */
  E.misclassified = (a, s) => {
    const v = E.assessAccount(a, s);
    if (v === 'unchecked' || v === 'self') return null;
    if (a.partner) return TP.t('Paid trust status');
    if (a.truth === 'human' && v === 'bot') return TP.t('False positive: human flagged as bot');
    if (a.truth === 'human' && v === 'uncertain') return TP.t('Human marked as untrustworthy');
    if ((a.truth === 'bot' || a.truth === 'ai') && v === 'verified') return TP.t('Missed: bot passes as human');
    return null;
  };
})();
