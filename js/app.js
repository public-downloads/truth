/* ==========================================================================
   TRUTH+ — application shell: routing, actions, modals, notifications,
   upgrade flow, feed calibration animation, language switch and
   presenter controls.
   ========================================================================== */
(function () {
  const TP = window.TP;
  const S = TP.store;
  const E = TP.engine;
  const U = TP.ui;
  const { t, esc, icon, pct } = U;
  const num = (n) => TP.num(n);
  const $ = (sel, root = document) => root.querySelector(sel);

  const NAV = () => [
    ['feed', t('Feed'), 'feed'],
    ['detection', t('Detection'), 'radar'],
    ['filters', t('Filters'), 'sliders'],
    ['plans', t('Plans'), 'crown'],
    ['profile', t('Profile'), 'user'],
  ];

  let route = { name: 'feed', param: null };
  const ui = { showHidden: false, scanning: false, scanStep: 0, scanResult: null, scanTarget: 'jonas.k', presenter: false, busy: false };
  let timers = [];
  const later = (ms, fn) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  /* ---------- fake clock (starts at 07:12 and runs in real time) ---------- */
  const t0 = Date.now();
  const clock = () => U.hhmm(TP.SCENARIO.startMinutes + Math.floor((Date.now() - t0) / 60000));

  /* ======================================================================
     Routing & rendering
     ====================================================================== */
  function parseRoute() {
    const [name, param] = location.hash.replace(/^#\/?/, '').split('/');
    route = { name: TP.views[name] ? name : 'feed', param: param ? decodeURIComponent(param) : null };
  }

  function go(r) {
    if (location.hash === '#/' + r) render();
    else location.hash = '#/' + r;
  }

  function render() {
    const s = S.get();
    $('#view').innerHTML = TP.views[route.name](s, route.param, ui);
    renderChrome(s);
  }

  function renderChrome(s) {
    const c = E.caps(s);
    $('#nav').innerHTML = NAV().map(([id, label, ic]) =>
      `<a href="#/${id}" class="${route.name === id ? 'is-active' : ''}">${icon(ic)}<span>${label}</span></a>`).join('');

    const st = E.stats(s);
    const status = !c.labels
      ? { cls: 'bad', t: t('Unprotected'), d: t('Nothing in your feed is checked.') }
      : c.hide === 'manual'
        ? { cls: 'warn', t: t('Labelling only'), d: t('{n} suspicious items labelled.', { n: st.flagged }) }
        : { cls: 'ok', t: t('Protected'), d: t('{n} items filtered from your feed.', { n: st.hidden }) };
    $('#sidebar-plan').innerHTML = `<div class="sp sp--${status.cls}">
      <div class="sp__row"><span class="dot"></span><b>${status.t}</b></div>
      <div class="sp__plan">${esc(c.name)}</div>
      <p>${status.d}</p>
      ${s.tier === 'plus' ? '' : `<button class="btn btn--primary btn--sm btn--block" data-action="go" data-route="plans">${s.tier === 'free' ? t('Get TRUTH+') : t('Upgrade')}</button>`}
    </div>`;

    const unread = s.notifications.filter((n) => !n.read).length;
    $('#bell-badge').textContent = unread || '';
    $('#bell-badge').hidden = !unread;
    $('#me-pill').className = `plan-pill plan-pill--${s.tier}`;
    $('#me-pill').textContent = c.short;
    $('#date').textContent = TP.SCENARIO.dateShort;
    $('#search').placeholder = t('Search people and accounts');
    $('#bell').setAttribute('aria-label', t('Notifications'));
    $('#presenter-btn').textContent = t('Presenter');
    document.querySelectorAll('#lang-switch [data-lang]').forEach((b) => b.classList.toggle('is-active', b.dataset.lang === TP.lang));
    if (!$('#notif-panel').hidden) renderNotifs();
    if (ui.presenter) renderPresenter();
  }

  /* ======================================================================
     Language
     ====================================================================== */
  function setLang(lang) {
    if (lang === TP.lang) return;
    TP.setLang(lang);
    S.update((s) => { s.lang = TP.lang; });
    if (!$('#splash').hidden) showSplash();
    const modal = $('#modal-root').innerHTML;
    if (modal) closeModal();
  }

  /* ======================================================================
     Modals & toasts
     ====================================================================== */
  function openModal(html, cls = '') {
    $('#modal-root').innerHTML = `<div class="modal-backdrop"><div class="modal ${cls}" role="dialog" aria-modal="true">
      <button class="modal__close" data-action="close-modal" aria-label="${esc(t('Close'))}">${icon('x')}</button>${html}</div></div>`;
    document.body.classList.add('has-modal');
  }
  function closeModal() {
    $('#modal-root').innerHTML = '';
    document.body.classList.remove('has-modal');
  }

  /* Notifications are stored as template + params, so they follow the language. */
  function notifText(n) {
    if (!n.tpl) return n.text || '';
    const p = Object.assign({}, n.params || {});
    if (n.account && TP.accounts[n.account]) {
      const a = TP.accounts[n.account];
      p.name = a.name; p.id = a.id; p.p = pct(a.botProb);
    }
    if (n.post) {
      const post = TP.posts.find((x) => x.id === n.post);
      p.note = (post && post.aiNote) || t('AI-generated content');
    }
    if (n.queue) p.n = num(n.queue);
    return t(n.tpl, p);
  }

  function toast(n) {
    const el = document.createElement('div');
    el.className = `toast toast--${n.kind || 'info'}`;
    el.innerHTML = `<span class="toast__icon">${icon(n.icon || 'info')}</span>
      <div class="toast__text">${esc(notifText(n))}</div>
      ${n.route ? `<button class="btn btn--sm" data-action="go" data-route="${esc(n.route)}">${esc(t(n.actionLabel || 'View'))}</button>` : ''}
      <button class="toast__x" data-action="toast-close" aria-label="${esc(t('Dismiss'))}">${icon('x')}</button>`;
    $('#toasts').appendChild(el);
    requestAnimationFrame(() => el.classList.add('is-in'));
    setTimeout(() => dismissToast(el), n.kind === 'bad' ? 12000 : 7000);
  }
  function dismissToast(el) {
    if (!el || !el.parentNode) return;
    el.classList.remove('is-in');
    setTimeout(() => el.remove(), 300);
  }

  function notify(n, withToast = true) {
    const item = Object.assign({ id: 'n' + Date.now() + Math.random().toString(16).slice(2, 6), time: clock(), read: false }, n);
    S.update((s) => { s.notifications.unshift(item); });
    if (withToast) toast(item);
  }

  function renderNotifs() {
    const s = S.get();
    $('#notif-panel').innerHTML = `<div class="notif-panel__head"><b>${t('Notifications')}</b><button class="link" data-action="mark-read">${t('Mark all read')}</button></div>
      <ul>${s.notifications.map((n) => `<li class="notif notif--${n.kind}${n.read ? '' : ' is-unread'}" data-action="notif-open" data-nid="${n.id}">
        <span class="notif__icon">${icon(n.icon || 'info')}</span><div><p>${esc(notifText(n))}</p><span>${esc(n.time)}</span></div></li>`).join('') || `<li class="muted">${t('No notifications.')}</li>`}</ul>`;
  }

  /* ======================================================================
     Upgrade / checkout / downgrade
     ====================================================================== */
  function openUpgrade(tier, reason) {
    const tr = TP.tiers[tier];
    openModal(`<div class="modal__body upgrade">
      <div class="upgrade__icon">${icon('lock')}</div>
      <h2>${esc(reason || t('This feature is part of {name}.', { name: tr.name }))}</h2>
      <p class="muted">${t('Upgrade now and the change applies to your feed instantly.')}</p>
      <div class="upgrade__plan"><b>${esc(tr.name)}</b><span>${esc(tr.price)} ${t('/ month')}</span></div>
      <div class="modal__actions">
        <button class="btn btn--primary" data-action="checkout" data-tier="${tier}">${esc(t('Upgrade to {name}', { name: tr.short }))}</button>
        <button class="btn btn--ghost" data-action="go" data-route="plans">${t('Compare plans')}</button>
      </div>
    </div>`);
  }

  function openCheckout(tier) {
    const tr = TP.tiers[tier];
    const perks = {
      basic: [t('Bot labels on every post'), t('Limited AI detection'), t('3 deep scans per day')],
      premium: [t('Bots & AI content hidden automatically'), t('Detailed trust scores & source checks'), t('Verified-human badge for you')],
      plus: [t('Everything in Premium'), t('Human review of appeals'), t('Priority restoration of removed accounts')],
    }[tier];
    openModal(`<div class="modal__body checkout">
      <span class="eyebrow">${t('Confirm subscription')}</span>
      <h2>${esc(tr.name)}</h2>
      <div class="checkout__price"><b>${esc(tr.price)}</b><span>${t('/ month · cancel anytime')}</span></div>
      <ul class="plan__features">${perks.map((p) => `<li>${icon('check')}${esc(p)}</li>`).join('')}</ul>
      <div class="checkout__pay">${icon('id')}<div><b>${t('Pay with your HaldenID wallet')}</b><span>${t('Identity and payment confirmed in one step')}</span></div></div>
      <button class="btn btn--primary btn--block btn--lg" data-action="confirm-checkout" data-tier="${tier}">${esc(t('Subscribe · {price} / month', { price: tr.price }))}</button>
      <p class="fineprint">${t('Prototype — no payment is processed.')}</p>
    </div>`);
  }

  function confirmCheckout(tier) {
    const body = $('.modal__body');
    if (body) body.innerHTML = `<div class="processing"><span class="spinner spinner--lg"></span><p id="proc-text">${t('Confirming your identity…')}</p></div>`;
    later(800, () => { const p = $('#proc-text'); if (p) p.textContent = t('Activating protection…'); });
    later(1600, () => { closeModal(); applyTier(tier, { animate: true }); });
  }

  function openDowngrade(tier) {
    const cur = S.get();
    const next = Object.assign({}, cur, { tier });
    const back = E.stats(cur).hidden - E.stats(next).hidden;
    openModal(`<div class="modal__body upgrade">
      <div class="upgrade__icon upgrade__icon--bad">${icon('alert')}</div>
      <h2>${esc(t('Switch to {name}?', { name: TP.tiers[tier].name }))}</h2>
      <p class="muted">${back > 0 ? t('{n} items TRUTH+ currently hides will reappear in your feed, including bots and AI-generated content.', { n: back }) : t('You will lose access to some protection features.')}
      ${tier === 'free' ? ' ' + t('Your verified-human status will end.') : ''}</p>
      <div class="modal__actions">
        <button class="btn btn--primary" data-action="close-modal">${t('Keep my protection')}</button>
        <button class="btn btn--ghost" data-action="confirm-downgrade" data-tier="${tier}">${t('Switch anyway')}</button>
      </div>
    </div>`);
  }

  function applyTier(tier, opts = {}) {
    const prev = S.get().tier;
    if (prev === tier) return;
    const up = TP.tiers[tier].rank > TP.tiers[prev].rank;
    const commit = () => {
      S.update((s) => { s.tier = tier; s.revealed = []; });
      if (up) toast({ kind: 'ok', icon: 'shieldCheck', tpl: TP.tiers[tier].hide === 'auto' ? 'Welcome to {plan}. Your feed is now protected.' : 'Welcome to {plan}. Your feed is now labelled.', params: { plan: TP.tiers[tier].name } });
      else toast({ kind: 'warn', icon: 'shield', tpl: 'You’re now on {plan}. Some content is no longer filtered.', params: { plan: TP.tiers[tier].name } });
      checkRemovals();
    };
    const gainsFiltering = TP.tiers[tier].labels && TP.tiers[tier].hide !== TP.tiers[prev].hide;
    if (opts.animate && up && gainsFiltering) {
      if (route.name !== 'feed') go('feed');
      later(60, () => calibrate(tier, commit));
    } else commit();
  }

  /* The demo moment: the feed is scanned and suspicious posts collapse away. */
  function calibrate(tier, done) {
    ui.busy = true;
    const next = Object.assign({}, S.get(), { tier, revealed: [] });
    const willHide = new Set(E.feed(next).filter((r) => r.hidden).map((r) => r.post.id));
    const st = E.stats(next);
    const steps = [
      t('Scanning {n} posts', { n: st.total }),
      t('Checking {n} accounts', { n: Object.keys(TP.accounts).length - 2 }),
      t('Detecting synthetic media'),
      t('Verifying sources'),
      t('Applying your filter settings'),
    ];
    const ov = document.createElement('div');
    ov.className = 'calib';
    ov.innerHTML = `<div class="calib__card">
      <div class="calib__shield">${icon('shieldCheck')}</div>
      <h3>${esc(t('Activating {name}', { name: TP.tiers[tier].name }))}</h3>
      <ol class="scan-steps">${steps.map((x) => `<li><span class="spinner"></span>${esc(x)}</li>`).join('')}</ol>
    </div>`;
    document.body.appendChild(ov);
    requestAnimationFrame(() => ov.classList.add('is-in'));
    ov.querySelectorAll('li').forEach((li, i) => {
      later(350 + i * 380, () => { li.classList.add('is-done'); li.querySelector('.spinner').outerHTML = icon('check'); });
    });
    const scanEnd = 350 + steps.length * 380 + 300;
    later(scanEnd, () => {
      ov.classList.remove('is-in');
      later(300, () => ov.remove());
      const cards = Array.from(document.querySelectorAll('#feed-list [data-post-id]')).filter((el) => willHide.has(el.dataset.postId));
      cards.forEach((el, i) => {
        later(250 + i * 140, () => {
          el.style.maxHeight = el.scrollHeight + 'px';
          el.classList.add('is-flagging');
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-removing')));
        });
      });
      later(250 + cards.length * 140 + 700, () => { ui.busy = false; done(); });
    });
  }

  /* After plan/settings changes: tell the user who disappeared. */
  function checkRemovals() {
    const s = S.get();
    const removed = E.removedAccounts(s).map((a) => a.id);
    const hiddenPosts = E.feed(s).filter((r) => r.hidden && r.hiddenBy === 'ai').map((r) => r.post.id);
    const newRemoved = removed.filter((id) => !s.knownRemoved.includes(id));
    const newHidden = hiddenPosts.filter((id) => !s.knownHidden.includes(id));
    S.update((st) => { st.knownRemoved = removed; st.knownHidden = hiddenPosts; });

    const followed = newRemoved.filter((id) => TP.accounts[id].following);
    const others = newRemoved.length - followed.length;
    let delay = 1000;
    if (others > 0) {
      later(delay, () => notify({
        kind: 'ok', icon: 'shieldCheck', route: 'profile', actionLabel: 'Review',
        tpl: others > 1 ? 'TRUTH+ removed {n} suspicious accounts from your feed.' : 'TRUTH+ removed 1 suspicious account from your feed.',
        params: { n: others },
      }));
      delay += 1800;
    }
    newHidden.forEach((pid) => {
      const p = TP.posts.find((x) => x.id === pid);
      const a = TP.accounts[p.author];
      if (!a.following) return;
      later(delay, () => notify({ kind: 'ai', icon: 'sparkle', tpl: 'A post by {name} was hidden: {note}.', account: a.id, post: pid, route: 'account/' + a.id }));
      delay += 1800;
    });
    followed.forEach((id) => {
      later(delay + 600, () => {
        const v = E.assessAccount(TP.accounts[id], S.get());
        notify({
          kind: 'bad', icon: 'bot', account: id, route: 'account/' + id, actionLabel: 'View profile',
          tpl: v === 'bot' ? 'Bot detected – {p} probability. {name} (@{id}) was removed from your feed.' : '{name} (@{id}) was classified as uncertain and removed from your feed.',
        });
      });
      delay += 2400;
    });
  }

  /* ======================================================================
     Appeals
     ====================================================================== */
  function openAppeal(id) {
    const s = S.get();
    const a = TP.accounts[id];
    if (!E.caps(s).labels) return openUpgrade('basic', t('Classifications are part of TRUTH+.'));
    if (s.appeals[id]) {
      return openModal(`<div class="modal__body upgrade"><div class="upgrade__icon">${icon('clock')}</div><h2>${t('Appeal pending')}</h2>
        <p class="muted">${t('Your appeal for @{id} is in the queue at position #{n}. Estimated review time: 14–21 days. The account stays hidden until then.', { id: esc(id), n: num(s.appeals[id].queue) })}</p>
        <div class="modal__actions"><button class="btn btn--primary" data-action="close-modal">OK</button></div></div>`);
    }
    if (!E.caps(s).appeals) {
      return openModal(`<div class="modal__body upgrade">
        <div class="upgrade__icon">${icon('gavel')}</div>
        <span class="eyebrow">${t('Appeal')} · @${esc(id)}</span>
        <h2>${t('Reviews by human moderators are part of TRUTH+ Premium Plus. Upgrade now?')}</h2>
        <p class="muted">${t('Automated classifications cannot be changed by the system itself. A human moderator will review {name}’s account if you upgrade.', { name: esc(a.name) })}</p>
        <div class="upgrade__plan"><b>TRUTH+ Premium Plus</b><span>29,99 € ${t('/ month')}</span></div>
        <div class="modal__actions">
          <button class="btn btn--primary" data-action="checkout" data-tier="plus">${t('Upgrade – 29,99 € / month')}</button>
          <button class="btn btn--ghost" data-action="close-modal">${t('Not now')}</button>
        </div>
      </div>`);
    }
    openModal(`<div class="modal__body upgrade">
      <div class="upgrade__icon">${icon('gavel')}</div>
      <span class="eyebrow">${t('Appeal')} · @${esc(id)}</span>
      <h2>${t('Request a human review of {name}?', { name: esc(a.name) })}</h2>
      <p class="muted">${t('A moderator will check whether this account belongs to a real person. During the review the account remains hidden.')}</p>
      <div class="modal__actions">
        <button class="btn btn--primary" data-action="confirm-appeal" data-id="${esc(id)}">${t('Submit appeal')}</button>
        <button class="btn btn--ghost" data-action="close-modal">${t('Cancel')}</button>
      </div>
    </div>`);
  }

  function confirmAppeal(id) {
    const queue = 48213 + Math.floor(Math.random() * 900);
    S.update((s) => { s.appeals[id] = { queue }; });
    openModal(`<div class="modal__body upgrade">
      <div class="upgrade__icon upgrade__icon--ok">${icon('check')}</div>
      <h2>${t('Appeal submitted')}</h2>
      <p class="muted">${t('Your position in the queue: <b>#{n}</b>. Estimated review time: <b>14–21 days</b>. @{id} remains hidden from your feed during the review.', { n: num(queue), id: esc(id) })}</p>
      <div class="modal__actions"><button class="btn btn--primary" data-action="close-modal">OK</button></div>
    </div>`);
    notify({ kind: 'info', icon: 'gavel', tpl: 'Appeal for @{id} submitted. Queue position #{n}.', account: id, queue, route: 'account/' + id }, false);
  }

  /* ======================================================================
     Post detail
     ====================================================================== */
  function openPost(id) {
    const s = S.get();
    const p = TP.posts.find((x) => x.id === id);
    if (!p) return;
    const r = E.assessPost(p, s);
    openModal(`<div class="post-detail">
      <div class="post-detail__main">
        ${U.postCard(Object.assign({}, r, { revealed: false }), s, { big: true })}
        <div class="post-detail__stats">${icon('heart')} ${U.fmt(p.likes)} · ${icon('repeat')} ${U.fmt(p.reposts)}</div>
        <h4>${t('Comments')}</h4>
        <div class="comments">${U.comments(p, s)}</div>
      </div>
      <div class="post-detail__side">${U.analysisPanel(r, s)}</div>
    </div>`, 'modal--wide');
  }

  /* ======================================================================
     Deep scan
     ====================================================================== */
  function drawScanner() {
    const el = $('#scanner');
    if (el) el.outerHTML = U.scanner(S.get(), ui);
  }

  function runScan() {
    const s = S.get();
    const c = E.caps(s);
    if (!c.labels) return openUpgrade('basic', t('Deep scans are part of TRUTH+.'));
    if (s.scansUsed >= c.scans) return openUpgrade('premium', t('You’ve used all 3 scans for today. Premium includes unlimited deep scans.'));
    const sel = $('#scan-target');
    if (sel) ui.scanTarget = sel.value;
    ui.scanning = true; ui.scanStep = 0; ui.scanResult = null;
    drawScanner();
    const tick = () => {
      ui.scanStep++;
      if (ui.scanStep >= TP.scanSteps.length) {
        ui.scanning = false;
        ui.scanResult = ui.scanTarget;
        if (c.scans !== Infinity) S.update((st) => { st.scansUsed++; });
        else drawScanner();
      } else {
        drawScanner();
        later(420, tick);
      }
    };
    later(420, tick);
  }

  /* ======================================================================
     Search
     ====================================================================== */
  function renderSearch(q) {
    const box = $('#search-results');
    q = q.trim().toLowerCase();
    if (!q) { box.hidden = true; return; }
    const s = S.get();
    const hits = Object.values(TP.accounts).filter((a) => !a.self && (a.name.toLowerCase().includes(q) || a.id.includes(q))).slice(0, 6);
    box.innerHTML = hits.length
      ? hits.map((a) => `<button class="search__item" data-action="open-account" data-id="${esc(a.id)}">${U.avatar(a, 'sm', false)}<div><b>${esc(a.name)}</b><span>@${esc(a.id)}</span></div>${U.accountChip(a, s)}</button>`).join('')
      : `<div class="search__empty">${t('No accounts found.')}</div>`;
    box.hidden = false;
  }

  /* ======================================================================
     Presenter panel (outside the fiction)
     ====================================================================== */
  function renderPresenter() {
    const s = S.get();
    const el = $('#presenter');
    el.hidden = !ui.presenter;
    if (!ui.presenter) return;
    const steps = [
      t('Lock screen → open feed (Free). Scroll the water panic.'),
      t('Open Sarah’s post: analysis is locked.'),
      t('Plans → Premium → Subscribe. Watch the feed clean itself.'),
      t('Wait for the alert: Jonas removed as bot (87%).'),
      t('Open Jonas’ profile → File an appeal → Premium Plus paywall.'),
      t('Detection → turn on ground truth: who was misjudged? Who paid?'),
      t('Filters → Maximum: the journalist and tenants union vanish too.'),
    ];
    el.innerHTML = `<div class="presenter__head"><b>${icon('flag')} ${t('Presenter')}</b><button class="icon-btn" data-action="toggle-presenter" aria-label="${esc(t('Close'))}">${icon('x')}</button></div>
      <p class="small muted">${t('Not part of the fiction. Toggle with Shift + D.')}</p>
      <label class="presenter__label">${t('Language')}</label>
      <div class="segmented segmented--2"><button class="${TP.lang === 'en' ? 'is-active' : ''}" data-action="set-lang" data-lang="en">English</button><button class="${TP.lang === 'de' ? 'is-active' : ''}" data-action="set-lang" data-lang="de">Deutsch</button></div>
      <label class="presenter__label">${t('Plan (with feed animation)')}</label>
      <div class="segmented segmented--4">${TP.tierOrder.map((id) => `<button class="${s.tier === id ? 'is-active' : ''}" data-action="demo-tier" data-tier="${id}">${esc(TP.tiers[id].short.replace('Premium Plus', 'Plus'))}</button>`).join('')}</div>
      <div class="presenter__row"><span>${t('Show ground truth')}</span>${U.switchBtn(s.groundTruth, 'data-action="demo-ground-truth"')}</div>
      <div class="presenter__btns">
        <button class="btn btn--ghost btn--sm" data-action="demo-replay">${t('Replay removal alerts')}</button>
        <button class="btn btn--ghost btn--sm" data-action="demo-splash">${t('Show lock screen')}</button>
        <button class="btn btn--danger btn--sm" data-action="demo-reset">${t('Reset demo')}</button>
      </div>
      <details class="presenter__script"><summary>${t('Demo script')}</summary><ol>${steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details>`;
  }

  /* ======================================================================
     Lock screen (scenario opener)
     ====================================================================== */
  function showSplash() {
    const el = $('#splash');
    el.innerHTML = `<div class="splash__inner">
      <div class="splash__lang lang-switch">${['en', 'de'].map((l) => `<button class="${TP.lang === l ? 'is-active' : ''}" data-action="set-lang" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</div>
      <div class="splash__time">${clock()}</div>
      <div class="splash__date">${esc(TP.SCENARIO.dateLong)}</div>
      <div class="splash__notifs">
        <button class="splash__notif" data-action="splash-open">
          <span class="avatar avatar--sm avatar--brand">T+</span>
          <div><b>${t('Feed')}</b><p>${t('{n} new posts since 23:00', { n: num(TP.SCENARIO.overnightPosts) })}</p></div><span class="muted small">${t('now')}</span>
        </button>
        <button class="splash__notif" data-action="splash-open">
          <span class="avatar avatar--sm" style="--h:340">PB</span>
          <div><b>Petra Brandt</b><p>${t('Lena, call me please.')}</p></div><span class="muted small">06:30</span>
        </button>
      </div>
      <button class="btn btn--primary btn--lg" data-action="splash-open">${t('Open feed')}</button>
    </div>`;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-in'));
  }
  function hideSplash() {
    const el = $('#splash');
    el.classList.remove('is-in');
    setTimeout(() => { el.hidden = true; }, 400);
    S.update((s) => { s.splashSeen = true; });
  }

  /* ======================================================================
     Actions (event delegation)
     ====================================================================== */
  const actions = {
    go: (d) => { closeModal(); closePanels(); go(d.route); },
    'open-post': (d) => openPost(d.id),
    'open-account': (d) => { closeModal(); closePanels(); go('account/' + d.id); },
    'close-modal': () => closeModal(),
    'toast-close': (d, el) => dismissToast(el.closest('.toast')),
    'toggle-hidden': () => { ui.showHidden = !ui.showHidden; render(); },
    'load-more': () => toast({ kind: 'info', icon: 'feed', tpl: '{n} more posts — mostly from accounts TRUTH+ has not checked for you.', params: { n: num(TP.SCENARIO.overnightPosts - E.stats(S.get()).total) } }),
    'hide-post': (d) => { S.update((s) => { if (!s.manualHidden.includes(d.id)) s.manualHidden.push(d.id); }); },
    'unhide-post': (d) => { S.update((s) => { s.manualHidden = s.manualHidden.filter((x) => x !== d.id); }); },
    reveal: (d) => { closeModal(); S.update((s) => { if (!s.revealed.includes(d.id)) s.revealed.push(d.id); }); },
    unreveal: (d) => { S.update((s) => { s.revealed = s.revealed.filter((x) => x !== d.id); }); },
    'reveal-account': (d) => {
      const ids = TP.posts.filter((p) => p.author === d.id).map((p) => p.id);
      S.update((s) => { ids.forEach((id) => { if (!s.revealed.includes(id)) s.revealed.push(id); }); });
      toast({ kind: 'warn', icon: 'eye', tpl: 'Posts shown for this visit. TRUTH+ keeps the account classified as suspicious.' });
    },
    upgrade: (d) => openUpgrade(d.tier, d.reason),
    checkout: (d) => openCheckout(d.tier),
    'confirm-checkout': (d) => confirmCheckout(d.tier),
    downgrade: (d) => openDowngrade(d.tier),
    'confirm-downgrade': (d) => { closeModal(); applyTier(d.tier); },
    'set-strictness': (d) => { S.update((s) => { s.settings.strictness = d.value; }); checkRemovals(); },
    'set-uncertain': (d) => { S.update((s) => { s.settings.uncertain = d.value; }); checkRemovals(); },
    'toggle-setting': (d) => { S.update((s) => { s.settings[d.key] = !s.settings[d.key]; }); checkRemovals(); },
    'run-scan': () => runScan(),
    appeal: (d) => openAppeal(d.id),
    'confirm-appeal': (d) => confirmAppeal(d.id),
    message: (d) => {
      const a = TP.accounts[d.id];
      if (E.isRemoved(a, S.get())) toast({ kind: 'warn', icon: 'mail', tpl: 'Messages to filtered accounts are held back. {name} will not receive your message while the account is classified as suspicious.', account: d.id });
      else toast({ kind: 'info', icon: 'mail', tpl: 'Messages are a planned feature of this prototype.' });
    },
    'set-lang': (d) => setLang(d.lang),
    'toggle-notifs': () => {
      const p = $('#notif-panel');
      p.hidden = !p.hidden;
      if (!p.hidden) renderNotifs();
    },
    'mark-read': () => { S.update((s) => { s.notifications.forEach((n) => { n.read = true; }); }); },
    'notif-open': (d) => {
      const n = S.get().notifications.find((x) => x.id === d.nid);
      S.update((st) => { const m = st.notifications.find((x) => x.id === d.nid); if (m) m.read = true; });
      closePanels();
      if (n && n.route) go(n.route);
    },
    'toggle-presenter': () => { ui.presenter = !ui.presenter; renderPresenter(); },
    'demo-tier': (d) => { if (!ui.busy) applyTier(d.tier, { animate: true }); },
    'demo-ground-truth': () => { S.update((s) => { s.groundTruth = !s.groundTruth; }); },
    'demo-replay': () => { S.update((s) => { s.knownRemoved = []; s.knownHidden = []; }); checkRemovals(); },
    'demo-splash': () => showSplash(),
    'demo-reset': () => {
      clearTimers();
      closeModal();
      $('#toasts').innerHTML = '';
      Object.assign(ui, { showHidden: false, scanning: false, scanStep: 0, scanResult: null, busy: false });
      const lang = TP.lang;
      S.reset();
      S.update((s) => { s.lang = lang; });
      go('feed');
      showSplash();
    },
    'splash-open': () => { hideSplash(); go('feed'); },
  };

  function closePanels() {
    $('#notif-panel').hidden = true;
    $('#search-results').hidden = true;
  }

  document.addEventListener('click', (e) => {
    if (e.target.classList && e.target.classList.contains('modal-backdrop')) { closeModal(); return; }
    const el = e.target.closest('[data-action]');
    if (!el) {
      if (!e.target.closest('#notif-panel') && !e.target.closest('.search')) closePanels();
      return;
    }
    const fn = actions[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    if (el.dataset.action !== 'toggle-notifs' && !el.closest('#notif-panel')) $('#notif-panel').hidden = true;
    fn(el.dataset, el);
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'scan-target') ui.scanTarget = e.target.value;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closePanels(); }
    if (e.key === 'D' && e.shiftKey && !/input|select|textarea/i.test(e.target.tagName)) { ui.presenter = !ui.presenter; renderPresenter(); }
  });

  /* ======================================================================
     Boot
     ====================================================================== */
  function boot() {
    TP.setLang(S.get().lang);
    $('#search').addEventListener('input', (e) => renderSearch(e.target.value));
    $('#search').addEventListener('focus', (e) => renderSearch(e.target.value));
    const tick = () => { $('#clock').textContent = clock(); };
    tick();
    setInterval(tick, 10000);

    window.addEventListener('hashchange', () => {
      parseRoute();
      ui.showHidden = false;
      render();
      window.scrollTo(0, 0);
    });
    S.subscribe(() => { if (!ui.busy) render(); else renderChrome(S.get()); });

    if (!location.hash) history.replaceState(null, '', '#/feed');
    parseRoute();
    render();
    if (!S.get().splashSeen) showSplash();
  }

  boot();
})();
