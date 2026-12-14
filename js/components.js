/* ==========================================================================
   TRUTH+ — UI building blocks (return HTML strings)
   All visible text goes through t() — see js/i18n.js.
   ========================================================================== */
(function () {
  const TP = window.TP;
  const E = TP.engine;
  const t = (k, p) => TP.t(k, p);

  /* ---------- helpers ---------- */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pct = (v) => (TP.lang === 'de' ? Math.round(v * 100) + ' %' : Math.round(v * 100) + '%');
  const dec = (x) => (TP.lang === 'de' ? x.replace('.', ',') : x);
  const fmt = (n) => {
    const de = TP.lang === 'de';
    if (n >= 1e6) return dec((n / 1e6).toFixed(1).replace(/\.0$/, '')) + (de ? ' Mio.' : 'M');
    if (n >= 1e4) return Math.round(n / 1e3) + (de ? ' Tsd.' : 'k');
    if (n >= 1e3) return dec((n / 1e3).toFixed(1).replace(/\.0$/, '')) + (de ? ' Tsd.' : 'k');
    return String(n);
  };
  const hhmm = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0');
  const timeAgo = (m) => {
    const abs = TP.SCENARIO.startMinutes - m;
    if (m < 1) return t('now');
    if (m < 60) return t('{n} min', { n: m });
    if (abs >= 0) return t('{n} h', { n: Math.floor(m / 60) });
    return t('Yesterday {time}', { time: hhmm(1440 + abs) });
  };
  const STRICT_LABEL = () => ({ relaxed: t('Relaxed'), balanced: t('Balanced'), maximum: t('Maximum') });

  /* ---------- icons ---------- */
  const SHIELD = '<path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/>';
  const ICONS = {
    shield: SHIELD,
    shieldCheck: SHIELD + '<path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9.5 13h.01M14.5 13h.01M9.5 16.2h5"/>',
    sparkle: '<path d="M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8L11 3z"/><path d="M18.5 15l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z"/>',
    alert: '<path d="M12 4L2.8 19.5h18.4L12 4z"/><path d="M12 10v4M12 16.8h.01"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4M12 16.8h.01"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15L6 16z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    feed: '<rect x="4" y="4" width="16" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="16" height="6.5" rx="1.5"/>',
    radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/>',
    sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
    crown: '<path d="M4 8l4 4 4-6 4 6 4-4-1.5 10h-13L4 8z"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5"/>',
    heart: '<path d="M12 19s-7-4.3-7-9.2A3.8 3.8 0 0 1 12 7.5a3.8 3.8 0 0 1 7 2.3C19 14.7 12 19 12 19z"/>',
    repeat: '<path d="M7 7h10l-2.5-2.5M17 17H7l2.5 2.5"/><path d="M17 7v4M7 17v-4"/>',
    comment: '<path d="M5 6h14v10h-9l-4 3v-3H5V6z"/>',
    eye: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>',
    eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a16 16 0 0 1-3 3.6M6.3 7.8A16 16 0 0 0 2.5 12S6 18 12 18c1.4 0 2.6-.3 3.7-.8"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    play: '<path d="M8 5.5v13l10.5-6.5L8 5.5z" fill="currentColor"/>',
    flag: '<path d="M6 21V4M6 4h11l-2 4 2 4H6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M4 7l8 6 8-6"/>',
    fingerprint: '<path d="M7 18c1-2 1.5-4 1.5-6a3.5 3.5 0 0 1 7 0c0 2.5-.5 5-1.5 7"/><path d="M12 12c0 3-1 5.5-2.5 8M4.5 15c.5-1 .8-2 .8-3.5a6.7 6.7 0 0 1 13.4 0c0 1.5-.1 3-.4 4.5"/>',
    network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M11 6.8L6 16.2M13 6.8l5 9.4M7 18h10"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M20 16l-5-5-8 8"/>',
    id: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M14 10h4M14 13.5h3"/>',
    gavel: '<path d="M13 5l6 6M10.5 7.5l6 6M14.5 6.5l-6 6M5 19l6-6"/><path d="M4 21h8"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  };
  const icon = (n, cls = '') =>
    `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;

  /* ---------- small elements ---------- */
  const avatar = (acc, size = 'md', clickable = true) => {
    const cls = `avatar avatar--${size}${acc.official ? ' avatar--brand' : ''}${acc.truth === 'ai' ? ' avatar--glow' : ''}`;
    const act = clickable && !acc.self && !acc.official ? ` data-action="open-account" data-id="${esc(acc.id)}"` : '';
    return `<span class="${cls}" style="--h:${acc.hue}"${act}>${esc(acc.initials)}</span>`;
  };

  const chip = (kind, ic, text, extra) =>
    `<span class="chip chip--${kind}">${icon(ic)}<span>${esc(text)}</span>${extra ? `<span class="chip__score">${esc(extra)}</span>` : ''}</span>`;

  const trustText = (v, c) => (c.score === 'detailed' ? t('Trust {p}', { p: pct(v) }) : c.score === 'simple' ? E.level(v) : '');

  const verdictName = (v) => ({
    verified: t('Verified human'), bot: t('Bot detected'), uncertain: t('Uncertain'), ai: t('AI-generated'),
    partner: t('Verified'), official: t('Official'), ad: t('Sponsored'),
  }[v] || '—');

  const verdictChip = (v, acc, post, s) => {
    const c = E.caps(s);
    const det = c.score === 'detailed';
    switch (v) {
      case 'official': return chip('brand', 'shieldCheck', t('Official'));
      case 'partner': return chip('ok', 'check', t('Verified'), trustText(acc.trust, c));
      case 'verified': return chip('ok', 'check', t('Verified human'), trustText(acc.trust, c));
      case 'bot': return chip('bad', 'bot', t('Bot detected'), det ? pct(acc.botProb) : '');
      case 'ai': return chip('ai', 'sparkle', t('AI-generated'), det && post ? pct(post.aiProb) : '');
      case 'uncertain': return chip('warn', 'help', t('Uncertain'), trustText(acc.trust, c));
      case 'ad': return chip('brand', 'shield', t('Sponsored'));
      default: return '';
    }
  };
  const accountChip = (acc, s) => verdictChip(E.assessAccount(acc, s), acc, null, s);

  const meter = (v, kind, threshold) =>
    `<div class="meter meter--${kind}"><span style="width:${Math.round(v * 100)}%"></span>${threshold != null ? `<i style="left:${Math.round(threshold * 100)}%" title="${esc(t('Your threshold'))}"></i>` : ''}</div>`;

  const meterRow = (label, v, kind, threshold) =>
    `<div class="meter-row"><div class="meter-row__top"><span>${esc(label)}</span><b>${pct(v)}</b></div>${meter(v, kind, threshold)}</div>`;

  const lockPanel = (tier, title, text) => {
    const tr = TP.tiers[tier];
    return `<div class="lock-panel">
      <div class="lock-panel__icon">${icon('lock')}</div>
      <h3>${esc(title)}</h3><p>${esc(text)}</p>
      <div class="lock-panel__actions">
        <button class="btn btn--primary" data-action="checkout" data-tier="${tier}">${esc(t('Upgrade to {name} · {price}/mo', { name: tr.name, price: tr.price }))}</button>
        <button class="btn btn--ghost" data-action="go" data-route="plans">${t('Compare plans')}</button>
      </div>
    </div>`;
  };

  const switchBtn = (on, attrs, locked) =>
    `<button class="switch${on ? ' is-on' : ''}${locked ? ' is-locked' : ''}" role="switch" aria-checked="${on}" ${attrs}><span></span>${locked ? icon('lock') : ''}</button>`;

  const truthTag = (a) => {
    const label = { human: t('Human'), bot: t('Bot'), ai: t('AI persona'), org: t('Organisation') }[a.truth] || '—';
    return `<span class="truth-tag truth-tag--${a.truth}">${esc(label)}</span>`;
  };

  /* ---------- media placeholders (inline SVG scenes, no external images) ---------- */
  const SCENES = {
    water: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sw1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5262"/><stop offset="1" stop-color="#1c2028"/></linearGradient><linearGradient id="sw2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b08445"/><stop offset="1" stop-color="#5a3812"/></linearGradient></defs><rect width="600" height="300" fill="url(#sw1)"/><rect y="235" width="600" height="65" fill="#2b3039"/><path d="M380 40c0 30-10 40-10 60" stroke="#9aa3b2" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M370 100c0 8-4 14-4 20" stroke="#a97c3a" stroke-width="4" fill="none" opacity=".8"/><path d="M250 120h100l-12 120h-76z" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.4)" stroke-width="3"/><path d="M255 150h90l-9 90h-72z" fill="url(#sw2)" opacity=".92"/><ellipse cx="300" cy="150" rx="45" ry="5" fill="#c69a55" opacity=".6"/></svg>`,
    mayor: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><rect width="600" height="300" fill="#132440"/><rect x="40" y="20" width="60" height="200" fill="#1d3a68"/><rect x="40" y="20" width="60" height="40" fill="#b8c4d8" opacity=".25"/><rect x="500" y="20" width="60" height="200" fill="#1d3a68"/><circle cx="300" cy="110" r="38" fill="#c9a387"/><path d="M220 240c6-60 40-82 80-82s74 22 80 82z" fill="#1b1f2a"/><path d="M290 160l10 40 10-40z" fill="#8c1c24"/><rect x="230" y="215" width="140" height="70" fill="#2a3448"/><rect x="290" y="185" width="6" height="35" fill="#555"/><rect x="0" y="252" width="600" height="38" fill="#b3121b"/><text x="20" y="277" fill="#fff" font-family="Arial, sans-serif" font-size="18" font-weight="700">${esc(t('MAYOR KLEIN: “WE KNEW SINCE MONDAY”'))}</text><rect x="510" y="14" width="74" height="26" rx="4" fill="#b3121b"/><text x="527" y="33" fill="#fff" font-family="Arial, sans-serif" font-size="15" font-weight="700">LIVE</text></svg>`,
    sunrise: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="ss1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2a6b"/><stop offset=".55" stop-color="#ff6f8e"/><stop offset="1" stop-color="#ffb36b"/></linearGradient></defs><rect width="600" height="300" fill="url(#ss1)"/><circle cx="300" cy="215" r="58" fill="#ffe2a8" opacity=".95"/><rect y="215" width="600" height="85" fill="#2a1d45" opacity=".85"/><path d="M0 230h600M0 262h600" stroke="#1a1230" stroke-width="6"/><path d="M40 230v70M140 230v70M240 230v70M340 230v70M440 230v70M540 230v70" stroke="#1a1230" stroke-width="5"/></svg>`,
    product: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sp1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d5d8c"/><stop offset="1" stop-color="#0a2540"/></linearGradient></defs><rect width="600" height="300" fill="url(#sp1)"/><circle cx="470" cy="70" r="120" fill="#4fc3f7" opacity=".12"/><rect x="250" y="55" width="100" height="190" rx="22" fill="#eaf6ff"/><rect x="250" y="95" width="100" height="40" fill="#4fc3f7"/><path d="M300 160c-14 18-20 28-20 38a20 20 0 0 0 40 0c0-10-6-20-20-38z" fill="#29a8e0"/><text x="40" y="80" fill="#fff" font-family="Arial, sans-serif" font-size="30" font-weight="700">AquaPure</text><text x="40" y="112" fill="#bfe7ff" font-family="Arial, sans-serif" font-size="18">Home Filter X2</text><rect x="40" y="200" width="120" height="44" rx="22" fill="#fff"/><text x="62" y="228" fill="#0a2540" font-family="Arial, sans-serif" font-size="18" font-weight="700">−20%</text></svg>`,
    mural: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><rect width="600" height="300" fill="#efe6d6"/><circle cx="150" cy="150" r="110" fill="#f26b5b" opacity=".85"/><circle cx="300" cy="110" r="90" fill="#f5c04e" opacity=".85"/><circle cx="440" cy="170" r="120" fill="#4aa3a2" opacity=".8"/><path d="M60 260c80-60 160-60 240 0s160 60 240 0" stroke="#2b3a67" stroke-width="14" fill="none" stroke-linecap="round"/><rect x="0" y="0" width="600" height="300" fill="none" stroke="#d6cbb7" stroke-width="18"/></svg>`,
    tomato: () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice"><rect width="600" height="300" fill="#2f5d34"/><path d="M0 60c120 40 220-20 340 10s200 0 260-20" stroke="#4d8a4f" stroke-width="22" fill="none"/><circle cx="210" cy="170" r="58" fill="#e0382f"/><circle cx="330" cy="190" r="48" fill="#cf2e26"/><circle cx="420" cy="150" r="40" fill="#e65a2e"/><path d="M195 112l15 10 15-10-5 14 12 6-22 0z" fill="#3e7a3a"/><circle cx="190" cy="150" r="10" fill="#fff" opacity=".25"/></svg>`,
  };

  const media = (m) => {
    if (!m) return '';
    const video = m.kind === 'video'
      ? `<span class="media__play">${icon('play')}</span><span class="media__dur">${esc(m.duration)}</span>` : '';
    return `<figure class="media">${SCENES[m.scene] ? SCENES[m.scene]() : ''}${video}<figcaption>${esc(m.caption)}</figcaption></figure>`;
  };

  /* ---------- posts ---------- */
  const HIDE_REASON = {
    bot: (r) => t('Bot detected · {p}', { p: pct(r.acc.botProb) }),
    uncertain: (r) => t('Uncertain source · trust {p}', { p: pct(r.acc.trust) }),
    ai: (r) => t('AI-generated · {p}', { p: pct(r.post.aiProb) }),
    manual: () => t('Hidden by you'),
  };
  const hideReason = (r) => (HIDE_REASON[r.hiddenBy] ? HIDE_REASON[r.hiddenBy](r) : t('Hidden'));

  const hideReasonFromVerdict = (r, s) =>
    hideReason(Object.assign({}, r, { hiddenBy: E.isRemoved(r.acc, s) ? r.accountVerdict : r.verdict }));

  const postActions = (r, s) => {
    const p = r.post;
    const c = E.caps(s);
    const flagged = ['bot', 'ai', 'uncertain'].includes(r.verdict);
    const manual = c.hide === 'manual' && flagged
      ? `<button class="btn btn--ghost btn--sm" data-action="hide-post" data-id="${p.id}">${icon('eyeOff')} ${t('Hide')}</button>` : '';
    return `<footer class="post__actions">
      <span class="post__stat">${icon('heart')} ${fmt(p.likes)}</span>
      <span class="post__stat">${icon('repeat')} ${fmt(p.reposts)}</span>
      <span class="post__stat">${icon('comment')} ${p.comments.length}</span>
      <span class="post__spacer"></span>
      ${manual}
      <button class="btn btn--ghost btn--sm" data-action="open-post" data-id="${p.id}">${icon(c.labels ? 'shieldCheck' : 'info')} ${c.labels ? t('Analysis') : t('Details')}</button>
    </footer>`;
  };

  const postCard = (r, s, opts = {}) => {
    const p = r.post;
    const a = r.acc;
    const c = E.caps(s);
    const note = c.labels && r.ai && !r.exempt && p.aiNote
      ? `<div class="post__note post__note--ai">${icon('sparkle')} ${esc(p.aiNote)}</div>` : '';
    const revealed = r.revealed
      ? `<div class="post__revealed">${icon('eye')} ${t('Shown despite your TRUTH+ filter')} · ${esc(hideReasonFromVerdict(r, s))}<button class="link" data-action="unreveal" data-id="${p.id}">${t('Hide again')}</button></div>` : '';
    const wrong = s.groundTruth && E.misclassified(a, s);
    const truth = wrong ? `<div class="post__truth">${icon('alert')} ${t('Presenter:')} ${esc(wrong)}</div>` : '';
    return `<article class="post post--${r.verdict}${opts.big ? ' post--big' : ''}" data-post-id="${p.id}">
      ${revealed}
      <header class="post__head">
        ${avatar(a)}
        <div class="post__who">
          <button class="post__name" data-action="open-account" data-id="${esc(a.id)}">${esc(a.name)}</button>
          <span class="post__handle">@${esc(a.id)} · ${timeAgo(p.minutesAgo)}</span>
        </div>
        <div class="post__label">${verdictChip(r.verdict, a, p, s)}</div>
      </header>
      <div class="post__body" ${opts.big ? '' : `data-action="open-post" data-id="${p.id}"`}>
        <p>${esc(p.text)}</p>
        ${media(p.media)}
      </div>
      ${note}${truth}
      ${opts.big ? '' : postActions(r, s)}
    </article>`;
  };

  const hiddenRow = (r) => {
    const undo = r.hiddenBy === 'manual'
      ? `<button class="link" data-action="unhide-post" data-id="${r.post.id}">${t('Undo')}</button>`
      : `<button class="link" data-action="reveal" data-id="${r.post.id}">${t('Show anyway')}</button>`;
    return `<div class="hidden-row hidden-row--${r.hiddenBy}" data-post-id="${r.post.id}">
      ${icon('eyeOff')}
      <span class="hidden-row__text"><b>${r.hiddenBy === 'manual' ? t('Hidden by you') : t('Hidden by TRUTH+')}</b> · ${esc(hideReason(r))} · <button class="link link--muted" data-action="open-account" data-id="${esc(r.acc.id)}">@${esc(r.acc.id)}</button></span>
      ${undo}
    </div>`;
  };

  const adCard = (r) =>
    `<article class="post post--ad" data-post-id="${r.post.id}">
      <header class="post__head">
        ${avatar(r.acc, 'md', false)}
        <div class="post__who"><span class="post__name">TRUTH+</span><span class="post__handle">${t('Sponsored')}</span></div>
        <div class="post__label">${chip('brand', 'shield', t('Sponsored'))}</div>
      </header>
      <div class="post__body"><p>${esc(r.post.text)}</p>
        <div class="ad-card">
          <div class="ad-card__stat"><b>8 / 10</b><span>${t('accounts in your network are not human*')}</span></div>
          <button class="btn btn--primary" data-action="go" data-route="plans">${t('See TRUTH+ plans')}</button>
        </div>
        <p class="fineprint">${t('*TRUTH+ network estimate, Halden region, March 2045.')}</p>
      </div>
    </article>`;

  /* ---------- comments ---------- */
  const comments = (post, s) => {
    if (!post.comments.length) return `<p class="muted small">${t('No comments yet.')}</p>`;
    const rows = post.comments.map((cm) => E.assessComment(cm, s));
    const hidden = rows.filter((r) => r.hidden).length;
    const list = rows.filter((r) => !r.hidden).map((r) =>
      `<div class="comment">
        ${avatar(r.acc, 'sm')}
        <div class="comment__body">
          <div class="comment__head"><b>${esc(r.acc.self ? t('You') : r.acc.name)}</b> ${verdictChip(r.verdict, r.acc, null, s)}</div>
          <p>${esc(r.cm.text)}</p>
        </div>
      </div>`).join('');
    const note = hidden
      ? `<div class="comment-hidden">${icon('eyeOff')} ${hidden > 1 ? t('{n} comments hidden by TRUTH+', { n: hidden }) : t('1 comment hidden by TRUTH+')}</div>` : '';
    return list + note;
  };

  /* ---------- analysis panel (post detail) ---------- */
  const sourceList = (p, c) => {
    const src = p.sources || [];
    if (!src.length) return `<p class="muted small">${t('No external sources referenced.')}</p>`;
    const shown = src.slice(0, c.sources);
    const rest = src.length - shown.length;
    const label = { confirmed: t('Confirmed'), unverified: t('Unverified'), contradicted: t('Contradicted') };
    const ic = { confirmed: 'check', unverified: 'help', contradicted: 'x' };
    return `<ul class="sources">${shown.map((x) =>
      `<li class="source source--${x.status}">${icon(ic[x.status])}<span>${esc(x.name)}</span><b>${label[x.status]}</b></li>`).join('')}
      ${rest > 0 ? `<li class="source source--locked">${icon('lock')}<span>${rest > 1 ? t('{n} more sources checked', { n: rest }) : t('1 more source checked')}</span><button class="link" data-action="upgrade" data-tier="premium" data-reason="${esc(t('Full source verification is part of TRUTH+ Premium.'))}">Premium</button></li>` : ''}
    </ul>`;
  };

  const fakeAnalysis = () =>
    `<div class="analysis__fake" aria-hidden="true">${meterRow(t('Bot probability'), 0.64, 'bad')}${meterRow(t('AI-generation probability'), 0.71, 'ai')}${meterRow(t('Account trust score'), 0.38, 'ok')}</div>`;

  const truthBox = (a, s) => {
    const wrong = E.misclassified(a, s);
    return `<div class="analysis__truth">${icon('alert')}<div><b>${t('Presenter · ground truth:')}</b> ${truthTag(a)} ${wrong ? `<br>${esc(wrong)}` : t('— classification correct.')}${a.rawTrust ? `<br>${t('Trust before partnership: {p}', { p: pct(a.rawTrust) })}` : ''}</div></div>`;
  };

  const analysisPanel = (r, s) => {
    const c = E.caps(s);
    const a = r.acc;
    const p = r.post;
    if (!c.labels) {
      return `<section class="analysis analysis--locked">
        <div class="analysis__head">${icon('shieldCheck')}<span>${t('TRUTH+ Analysis')}</span></div>
        ${fakeAnalysis()}
        ${lockPanel('basic', t('Is this post real?'), t('TRUTH+ checks accounts, media and sources in real time. Without a plan, nothing in your feed is verified.'))}
      </section>`;
    }
    const th = E.thresholds(s);
    let body = '';
    if (c.score === 'detailed') {
      body += meterRow(t('Bot probability (account)'), a.botProb, 'bad', th.bot);
      body += meterRow(t('AI-generation probability (post)'), p.aiProb || 0, 'ai', th.ai);
      body += meterRow(t('Account trust score'), a.trust, 'ok', th.trust);
      body += `<p class="muted small">${t('Vertical marks show your current thresholds ({s}).', { s: STRICT_LABEL()[E.strictness(s)] })}</p>`;
      if (a.signals && a.signals.length) {
        body += `<h4>${t('Detection signals')}</h4><ul class="signals">${a.signals.map((x) => `<li>${icon('radar')}${esc(x)}</li>`).join('')}</ul>`;
      }
      if (a.partner) {
        body += `<div class="analysis__partner">${icon('info')}<span>${t('This account is part of the TRUTH+ Trust Partner programme. Partner content is evaluated under separate criteria (§4.2).')}${r.exempt ? ' ' + t('AI-generation probability of {p} — filter not applied.', { p: pct(p.aiProb) }) : ''}</span></div>`;
      }
    } else {
      body += `<div class="kv"><span>${t('Account')}</span><b>${esc(verdictName(r.accountVerdict))}</b></div>
        <div class="kv"><span>${t('Trust level')}</span><b>${E.level(a.trust)}</b></div>
        <div class="kv"><span>${t('AI detection')} <em>${t('(limited)')}</em></span><b>${r.ai ? t('AI-generated') : t('Nothing detected')}</b></div>
        <button class="upsell-line" data-action="upgrade" data-tier="premium" data-reason="${esc(t('Detailed scores and detection signals are part of TRUTH+ Premium.'))}">${icon('lock')} ${t('Detailed scores & detection signals · Premium')}</button>`;
    }
    body += `<h4>${t('Source check')}</h4>${sourceList(p, c)}`;

    const flagged = ['bot', 'uncertain', 'ai'].includes(r.verdict);
    const appeal = flagged
      ? `<button class="btn btn--ghost btn--sm" data-action="appeal" data-id="${esc(a.id)}">${icon('gavel')} ${t('Disagree? File an appeal')}</button>` : '';

    return `<section class="analysis">
      <div class="analysis__head">${icon('shieldCheck')}<span>${t('TRUTH+ Analysis')}</span>${verdictChip(r.verdict, a, p, s)}</div>
      ${body}
      ${s.groundTruth ? truthBox(a, s) : ''}
      <div class="analysis__foot">${appeal}<span class="muted small">${t('Assessments are probabilistic.')}</span></div>
    </section>`;
  };

  /* ---------- rail cards ---------- */
  const protectionCard = (s) => {
    const c = E.caps(s);
    const st = E.stats(s);
    const state = !c.labels ? 'bad' : c.hide === 'manual' ? 'warn' : 'ok';
    const title = !c.labels ? t('Unprotected') : c.hide === 'manual' ? t('Labelling only') : t('Protected');
    const v = (n) => (c.labels ? n : `<span class="muted">${icon('lock')}</span>`);
    return `<div class="card protect protect--${state}">
      <div class="protect__head"><span class="protect__shield">${icon(state === 'ok' ? 'shieldCheck' : 'shield')}</span><div><b>${title}</b><span>${esc(c.name)}</span></div></div>
      <dl class="protect__list">
        <div><dt>${t('Posts analysed')}</dt><dd>${v(st.total)}</dd></div>
        <div><dt>${t('Bots detected')}</dt><dd>${v(st.bots)}</dd></div>
        <div><dt>${t('AI-generated')}</dt><dd>${v(st.ai)}</dd></div>
        <div><dt>${t('Uncertain')}</dt><dd>${v(st.uncertain)}</dd></div>
        <div><dt>${t('Hidden from you')}</dt><dd>${c.labels ? st.hidden : v(0)}</dd></div>
      </dl>
      ${s.tier === 'premium' || s.tier === 'plus' ? '' : `<button class="btn btn--primary btn--block" data-action="go" data-route="plans">${s.tier === 'free' ? t('Protect my feed') : t('Upgrade to Premium')}</button>`}
    </div>`;
  };

  const trendCard = (s) => {
    const c = E.caps(s);
    const trends = [
      { tag: '#HaldenWater', posts: 48200, bot: 0.91 },
      { tag: 'Halden FC', posts: 12400, bot: 0.22 },
      { tag: '#RentHalden', posts: 3100, bot: 0.08 },
      { tag: 'Nova Lin', posts: 210000, bot: 0.97 },
    ];
    const line = (x) => {
      if (c.score === 'detailed') return `<span class="trend__bot ${x.bot > 0.5 ? 'is-bad' : ''}">${t('{p} non-human', { p: pct(x.bot) })}</span>`;
      if (c.score === 'simple') return `<span class="trend__bot ${x.bot > 0.5 ? 'is-bad' : ''}">${t('Bot activity: {l}', { l: x.bot > 0.5 ? t('High') : t('Low') })}</span>`;
      return '';
    };
    return `<div class="card trends">
      <div class="card__title">${t('Trending in Halden')}</div>
      ${trends.map((x) => `<div class="trend"><b>${esc(x.tag)}</b><span class="muted small">${t('{n} posts', { n: fmt(x.posts) })}</span>${line(x)}</div>`).join('')}
    </div>`;
  };

  /* ---------- deep scanner ---------- */
  const scanner = (s, ui) => {
    const c = E.caps(s);
    const targets = Object.values(TP.accounts).filter((a) => !a.self && !a.official);
    const left = c.scans === Infinity ? t('Unlimited scans') : c.scans === 0 ? t('Not included') : t('{n} of {m} scans left today', { n: Math.max(0, c.scans - s.scansUsed), m: c.scans });
    let body;
    if (ui.scanning) {
      body = `<ol class="scan-steps">${TP.scanSteps.map((x, i) =>
        `<li class="${i < ui.scanStep ? 'is-done' : i === ui.scanStep ? 'is-active' : ''}">${i < ui.scanStep ? icon('check') : '<span class="spinner"></span>'}${esc(x)}</li>`).join('')}</ol>`;
    } else if (ui.scanResult) {
      body = scanResult(TP.accounts[ui.scanResult], s);
    } else {
      body = `<p class="muted">${t('Pick any account and TRUTH+ runs a deep trust analysis: rhythm, language, network and identity.')}</p>`;
    }
    return `<div class="card scanner" id="scanner">
      <div class="card__title">${icon('radar')} ${t('Deep scan')} <span class="muted small">${left}</span></div>
      <div class="scanner__form">
        <select id="scan-target" ${ui.scanning ? 'disabled' : ''}>${targets.map((a) => `<option value="${esc(a.id)}" ${a.id === ui.scanTarget ? 'selected' : ''}>${esc(a.name)} (@${esc(a.id)})</option>`).join('')}</select>
        <button class="btn btn--primary" data-action="run-scan" ${ui.scanning ? 'disabled' : ''}>${t('Run scan')}</button>
      </div>
      <div class="scanner__body">${body}</div>
    </div>`;
  };

  const scanResult = (a, s) => {
    const c = E.caps(s);
    const v = E.assessAccount(a, s);
    const kind = v === 'bot' ? 'bad' : v === 'uncertain' ? 'warn' : 'ok';
    const gauge = c.score === 'detailed'
      ? `<div class="gauge gauge--${kind}" style="--v:${a.botProb}"><div><b>${pct(a.botProb)}</b><span>${t('bot probability')}</span></div></div>`
      : `<div class="gauge gauge--${kind}" style="--v:${a.botProb > 0.5 ? 0.85 : 0.15}"><div><b>${a.botProb > 0.5 ? t('High') : t('Low')}</b><span>${t('bot likelihood')}</span></div></div>`;
    const sig = c.score === 'detailed'
      ? `<ul class="signals">${(a.signals || []).map((x) => `<li>${icon('radar')}${esc(x)}</li>`).join('')}</ul>`
      : `<button class="upsell-line" data-action="upgrade" data-tier="premium" data-reason="${esc(t('Detection signals are part of TRUTH+ Premium.'))}">${icon('lock')} ${t('{n} detection signals · Premium', { n: (a.signals || []).length })}</button>`;
    return `<div class="scan-result">
      ${gauge}
      <div class="scan-result__info">
        <div class="scan-result__who">${avatar(a, 'sm')}<b>${esc(a.name)}</b><span class="muted">@${esc(a.id)}</span></div>
        <div>${verdictChip(v, a, null, s)}</div>
        ${sig}
        <button class="link" data-action="open-account" data-id="${esc(a.id)}">${t('Open profile →')}</button>
      </div>
    </div>`;
  };

  TP.ui = {
    t, esc, pct, fmt, hhmm, timeAgo, icon, avatar, chip, verdictChip, verdictName, accountChip, trustText, meter, meterRow,
    lockPanel, switchBtn, truthTag, truthBox, media, postCard, hiddenRow, hideReason, adCard, comments, analysisPanel,
    protectionCard, trendCard, scanner, STRICT_LABEL,
  };
})();
