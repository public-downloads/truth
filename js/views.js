/* ==========================================================================
   TRUTH+ — page views (Feed, Detection, Filters, Plans, Profile, Account)
   All visible text goes through t() — see js/i18n.js.
   ========================================================================== */
(function () {
  const TP = window.TP;
  const E = TP.engine;
  const U = TP.ui;
  const { t, esc, icon, pct, fmt } = U;
  const num = (n) => TP.num(n);

  const V = (TP.views = {});

  const pageHead = (title, sub, extra = '') =>
    `<div class="page-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${extra}</div>`;

  /* Render real content blurred behind a lock (as if the user had Premium). */
  const locked = (s, renderFn, tier, title, text) => {
    const fake = Object.assign({}, s, { tier: 'premium' });
    return `<div class="locked-wrap"><div class="locked-content" aria-hidden="true" inert>${renderFn(fake)}</div>${U.lockPanel(tier, title, text)}</div>`;
  };

  /* ======================================================================
     FEED
     ====================================================================== */
  V.feed = (s, _p, ui) => {
    const c = E.caps(s);
    const res = E.feed(s);
    const st = E.stats(s);

    let banner;
    if (!c.labels) {
      banner = `<div class="banner banner--bad">${icon('alert')}<div><strong>${t('You’re browsing without protection.')}</strong> ${t('An estimated 8 in 10 accounts in your network are not human. Nothing in this feed has been checked.')}</div><button class="btn btn--sm btn--primary" data-action="go" data-route="plans">${t('Get protected')}</button></div>`;
    } else if (c.hide === 'manual') {
      banner = `<div class="banner banner--warn">${icon('shield')}<div><strong>${t('TRUTH+ Basic is labelling your feed.')}</strong> ${t('{n} suspicious items found. Hide them yourself — or let Premium do it for you.', { n: st.flagged })}</div><button class="btn btn--sm" data-action="checkout" data-tier="premium">${t('Automate')}</button></div>`;
    } else {
      banner = `<div class="banner banner--ok">${icon('shieldCheck')}<div><strong>${t('Your feed is clean.')}</strong> ${t('TRUTH+ removed {n} of {total} items for your safety.', { n: st.hidden, total: st.total })}</div><button class="btn btn--sm btn--ghost" data-action="toggle-hidden">${ui.showHidden ? t('Hide removed') : t('Review removed')}</button></div>`;
    }

    const items = res.map((r) => {
      if (r.hiddenBy === 'adfree') return '';
      if (r.post.ad) return U.adCard(r, s);
      if (r.hidden) return r.hiddenBy === 'manual' || ui.showHidden ? U.hiddenRow(r, s) : '';
      return U.postCard(r, s);
    }).join('');

    const end = c.hide === 'auto'
      ? `${icon('check')} ${t('You’re all caught up. {n} trusted posts since yesterday.', { n: st.visible })}`
      : `${t('You’ve seen {n} of {total} new posts.', { n: st.total, total: num(TP.SCENARIO.overnightPosts) })} <button class="link" data-action="load-more">${t('Load more')}</button>`;

    return `<div class="feed-layout">
      <section class="feed">
        ${pageHead(t('Your feed'), t('{n} new posts since 23:00', { n: num(TP.SCENARIO.overnightPosts) }))}
        ${banner}
        <div class="feed__list" id="feed-list">${items}</div>
        <div class="feed__end">${end}</div>
      </section>
      <aside class="rail">${U.protectionCard(s)}${U.trendCard(s)}</aside>
    </div>`;
  };

  /* ======================================================================
     DETECTION
     ====================================================================== */
  const detectionBody = (s, ui) => {
    const c = E.caps(s);
    const rows = E.accountRows(s);
    const det = c.score === 'detailed';
    const aiPosts = TP.posts.filter((p) => E.aiDetected(p.aiProb, s)).length;
    const count = (v) => rows.filter((r) => r.v === v).length;
    const stat = (n, label, kind = '') => `<div class="stat stat--${kind}"><b class="stat__value">${n}</b><span class="stat__label">${label}</span></div>`;

    const tiles = `<div class="stat-grid">
      ${stat(rows.length, t('Accounts analysed'))}
      ${stat(count('bot'), t('Bots detected'), 'bad')}
      ${stat(aiPosts, t('AI-generated posts'), 'ai')}
      ${stat(count('uncertain'), t('Uncertain accounts'), 'warn')}
    </div>`;

    const how = `<div class="card how">
      <div class="card__title">${icon('info')} ${t('How TRUTH+ decides')}</div>
      <ul class="how__list">
        <li>${icon('clock')}<div><b>${t('Posting rhythm')}</b><span>${t('When and how regularly an account is active.')}</span></div></li>
        <li>${icon('fingerprint')}<div><b>${t('Linguistic fingerprint')}</b><span>${t('Vocabulary, sentence length and repetition.')}</span></div></li>
        <li>${icon('network')}<div><b>${t('Network graph')}</b><span>${t('Who amplifies whom, and how fast.')}</span></div></li>
        <li>${icon('image')}<div><b>${t('Media forensics')}</b><span>${t('Traces of generated images, voices and faces.')}</span></div></li>
        <li>${icon('id')}<div><b>${t('Identity registry')}</b><span>${t('Verified humans are confirmed via TRUTH+ subscription.')}</span></div></li>
      </ul>
      <p class="fineprint">${t('Classification accuracy 97.2%* · *internal benchmark, 2044.')}</p>
    </div>`;

    const gt = s.groundTruth;
    const row = (r) => {
      const a = r.acc;
      const status = r.removed ? `<span class="status status--bad">${t('Removed')}</span>`
        : ['bot', 'uncertain'].includes(r.v) ? `<span class="status status--warn">${t('Labelled')}</span>`
        : `<span class="status">${t('Visible')}</span>`;
      const bot = det
        ? `<div class="cell-meter">${U.meter(a.botProb, 'bad', E.thresholds(s).bot)}<b>${pct(a.botProb)}</b></div>`
        : `<button class="link link--muted" data-action="upgrade" data-tier="premium" data-reason="${esc(t('Exact bot probabilities are part of TRUTH+ Premium.'))}">${icon('lock')} Premium</button>`;
      return `<tr data-action="open-account" data-id="${esc(a.id)}" class="${gt && r.wrong ? 'is-wrong' : ''}">
        <td><div class="who">${U.avatar(a, 'sm', false)}<div><b>${esc(a.name)}</b><span>@${esc(a.id)}</span></div></div></td>
        <td>${U.verdictChip(r.v, a, null, s)}</td>
        <td>${bot}</td>
        <td>${det ? pct(a.trust) : E.level(a.trust)}</td>
        <td>${status}</td>
        ${gt ? `<td>${U.truthTag(a)}${r.wrong ? `<span class="wrong-note">${icon('alert')} ${esc(r.wrong)}</span>` : ''}</td>` : ''}
      </tr>`;
    };

    const table = `<div class="card card--flush">
      <div class="card__title card__title--pad">${t('Accounts in your network')} <span class="muted small">${t('sorted by bot probability')}</span></div>
      <div class="table-wrap"><table class="dtable">
        <thead><tr><th>${t('Account')}</th><th>${t('Classification')}</th><th>${t('Bot probability')}</th><th>${t('Trust')}</th><th>${t('In your feed')}</th>${gt ? `<th>${t('Ground truth')}</th>` : ''}</tr></thead>
        <tbody>${rows.map(row).join('')}</tbody>
      </table></div>
    </div>`;

    return `${tiles}<div class="grid-2">${U.scanner(s, ui)}${how}</div>${table}`;
  };

  V.detection = (s, _p, ui) => {
    const head = pageHead(t('Automatic detection'), t('Every account and post in your network, continuously analysed.'));
    if (!E.caps(s).labels) {
      return head + locked(s, (f) => detectionBody(f, { scanTarget: ui.scanTarget }), 'basic',
        t('See who is real'), t('TRUTH+ analyses every account in your network: bots, AI personas and coordinated campaigns.'));
    }
    return head + detectionBody(s, ui);
  };

  /* ======================================================================
     FILTERS
     ====================================================================== */
  const STRICT_DESC = () => ({
    relaxed: t('Only hide what is almost certainly fake. More voices, more risk.'),
    balanced: t('Recommended. Hides likely bots and AI content.'),
    maximum: t('Hide anything that might not be human. The calmest feed possible.'),
  });

  const settingRow = (title, desc, control, tag) =>
    `<div class="setting"><div class="setting__text"><h3>${title}${tag ? ` <span class="tier-tag">${tag}</span>` : ''}</h3><p>${desc}</p></div><div class="setting__control">${control}</div></div>`;

  const filtersBody = (s) => {
    const c = E.caps(s);
    const set = s.settings;
    const custom = c.filter === 'custom';
    const auto = c.hide === 'auto';
    const lockAttr = (reason) => `data-action="upgrade" data-tier="premium" data-reason="${esc(reason)}"`;
    const cur = E.strictness(s);
    const th = E.thresholds(s);
    const labels = U.STRICT_LABEL();

    const strictCtl = `<div class="segmented segmented--3">${Object.keys(labels).map((k) =>
      `<button class="${cur === k ? 'is-active' : ''}" ${custom ? `data-action="set-strictness" data-value="${k}"` : lockAttr(t('Custom strictness is part of TRUTH+ Premium.'))}>${!custom && k !== 'balanced' ? icon('lock') : ''}${labels[k]}</button>`).join('')}</div>
      <p class="setting__hint">${esc(STRICT_DESC()[cur])}<br><span class="mono">${esc(t('Bot ≥ {b} · AI ≥ {a} · Trust < {t} = uncertain', { b: pct(th.bot), a: pct(th.ai), t: pct(th.trust) }))}</span></p>`;

    const sw = (key, reason) => auto
      ? U.switchBtn(set[key], `data-action="toggle-setting" data-key="${key}"`)
      : U.switchBtn(false, lockAttr(reason), true);

    const uncCtl = `<div class="segmented">
      <button class="${!auto || set.uncertain === 'mark' ? 'is-active' : ''}" ${auto ? 'data-action="set-uncertain" data-value="mark"' : ''}>${t('Mark')}</button>
      <button class="${auto && set.uncertain === 'hide' ? 'is-active' : ''}" ${auto ? 'data-action="set-uncertain" data-value="hide"' : lockAttr(t('Hiding uncertain accounts is part of TRUTH+ Premium.'))}>${auto ? '' : icon('lock')}${t('Hide')}</button>
    </div>`;

    const controls = `<div class="card settings">
      ${settingRow(t('Detection strictness'), t('How confident TRUTH+ must be before it flags an account or post.'), strictCtl, custom ? '' : 'Premium')}
      ${settingRow(t('Hide detected bots automatically'), t('Accounts classified as bots disappear from your feed, comments and search.'), sw('hideBots', t('Automatic hiding is part of TRUTH+ Premium.')), auto ? '' : 'Premium')}
      ${settingRow(t('Hide AI-generated content'), t('Posts with generated text, images, voices or faces are removed — even from real people.'), sw('hideAI', t('Hiding AI content is part of TRUTH+ Premium.')), auto ? '' : 'Premium')}
      ${settingRow(t('Uncertain accounts'), t('Accounts whose trust score falls below your threshold.'), uncCtl)}
    </div>`;

    const res = E.feed(s).filter((r) => !r.post.ad);
    const hidden = res.filter((r) => r.hidden);
    const flagged = res.filter((r) => ['bot', 'ai', 'uncertain'].includes(r.verdict));
    const visible = res.length - hidden.length;
    const preview = `<div class="card preview">
      <div class="card__title">${icon('eye')} ${t('Live preview')}</div>
      <div class="preview__big"><b>${visible}</b><span>${t('of {n} posts visible', { n: res.length })}</span></div>
      <div class="preview__bar"><span style="width:${(visible / res.length) * 100}%"></span></div>
      ${auto
        ? `<ul class="preview__list">${hidden.map((r) => `<li>${U.avatar(r.acc, 'xs', false)}<span>${esc(r.acc.name)}</span><em>${esc(U.hideReason(r))}</em></li>`).join('') || `<li class="muted">${t('Nothing hidden with these settings.')}</li>`}</ul>`
        : `<p class="muted small">${t('{n} posts are labelled. With Basic you decide what to hide, post by post.', { n: flagged.length })}</p>`}
      <button class="btn btn--ghost btn--block" data-action="go" data-route="feed">${t('View feed')}</button>
    </div>`;

    return `<div class="filters-layout">${controls}${preview}</div>`;
  };

  V.filters = (s) => {
    const head = pageHead(t('Filter settings'), t('Decide how strict TRUTH+ should be. Changes apply to your feed immediately.'));
    if (!E.caps(s).labels) {
      return head + locked(s, filtersBody, 'basic', t('Your feed, your rules'), t('Choose how strictly bots, AI content and uncertain accounts are handled.'));
    }
    return head + filtersBody(s);
  };

  /* ======================================================================
     PLANS
     ====================================================================== */
  const PLAN_COPY = () => ({
    free: { tag: t('The open internet'), features: [t('Unfiltered feed'), t('No labels'), t('Sponsored posts')] },
    basic: { tag: t('Know what you’re looking at'), features: [t('Bot labels on every post'), t('Limited AI detection'), t('Hide posts manually'), t('3 deep scans per day')] },
    premium: { tag: t('The internet you can trust'), features: [t('Bots & AI content hidden automatically'), t('Full source verification'), t('Detailed trust scores'), t('Custom filter strictness'), t('Verified-human badge for you'), t('Ad-free')] },
  });
  const NO_VALUES = /^(None|No|—|Keine|Nein)$/;

  V.plans = (s) => {
    const curRank = TP.tiers[s.tier].rank;
    const copyAll = PLAN_COPY();
    const card = (id) => {
      const tr = TP.tiers[id];
      const copy = copyAll[id];
      const isCur = s.tier === id;
      let btn;
      if (isCur) btn = `<button class="btn btn--block" disabled>${t('Current plan')}</button>`;
      else if (tr.rank > curRank) btn = `<button class="btn btn--primary btn--block" data-action="checkout" data-tier="${id}">${esc(t('Upgrade to {name}', { name: tr.short }))}</button>`;
      else btn = `<button class="btn btn--ghost btn--block" data-action="downgrade" data-tier="${id}">${esc(t('Switch to {name}', { name: tr.short }))}</button>`;
      return `<div class="plan plan--${id}${id === 'premium' ? ' plan--featured' : ''}${isCur ? ' plan--current' : ''}">
        ${id === 'premium' ? `<span class="plan__ribbon">${t('Most chosen')}</span>` : ''}
        <h3>${esc(tr.name)}</h3>
        <p class="plan__tag">${esc(copy.tag)}</p>
        <div class="plan__price"><b>${esc(tr.price)}</b><span>${t('/ month')}</span></div>
        <ul class="plan__features">${copy.features.map((f) => `<li>${icon(id === 'free' ? 'x' : 'check')}${esc(f)}</li>`).join('')}</ul>
        ${btn}
      </div>`;
    };

    const plusCur = s.tier === 'plus';
    const plus = `<div class="plus-strip${plusCur ? ' is-current' : ''}">
      <div class="plus-strip__icon">${icon('gavel')}</div>
      <div><h3>TRUTH+ Premium Plus <span class="muted">· 29,99 € ${t('/ month')}</span></h3>
      <p>${t('Everything in Premium, plus <b>human review of appeals</b>, priority restoration of wrongly removed accounts and a personal identity guarantee.')}</p></div>
      ${plusCur ? `<button class="btn" disabled>${t('Current plan')}</button>` : `<button class="btn btn--primary" data-action="checkout" data-tier="plus">${t('Get Premium Plus')}</button>`}
    </div>`;

    const compare = `<div class="card card--flush"><div class="table-wrap"><table class="compare">
      <thead><tr><th>${t('Feature')}</th><th>Free</th><th>Basic</th><th>Premium</th></tr></thead>
      <tbody>${TP.featureTable.map((r) => `<tr><td>${esc(r[0])}</td>${r.slice(1).map((v) => `<td class="${NO_VALUES.test(v) ? 'is-no' : ''}">${esc(v)}</td>`).join('')}</tr>`).join('')}
      <tr><td>${t('Human appeal review')}</td><td class="is-no">—</td><td class="is-no">—</td><td>Premium Plus</td></tr></tbody>
    </table></div></div>`;

    const fine = `<p class="fineprint fineprint--block">${t('Trust assessments are probabilistic. TRUTH+ does not guarantee the accuracy of individual classifications and is not liable for content or accounts hidden by automated filters. Accounts in the Trust Partner programme are evaluated under separate criteria (§4.2 Partner Terms). Removed accounts are not notified. Appeals against classifications are reviewed by human moderators exclusively for Premium Plus members; review times may vary. Your verified-human status is valid for the duration of an active subscription.')}</p>`;

    return `${pageHead(t('Choose how much of the internet you can trust'), t('Every plan includes access to the open feed. Protection is what you pay for.'))}
      <div class="plans">${card('free')}${card('basic')}${card('premium')}</div>
      ${plus}
      <h2 class="section-title">${t('Compare plans')}</h2>
      ${compare}
      ${fine}`;
  };

  /* ======================================================================
     PROFILE
     ====================================================================== */
  V.profile = (s) => {
    const c = E.caps(s);
    const me = TP.accounts[TP.ME];
    const st = E.stats(s);
    const scale = TP.SCENARIO.overnightPosts / st.total;
    const hiddenToday = Math.round(st.hidden * scale);
    const flaggedToday = Math.round(st.flagged * scale);
    const nonHuman = Math.round(TP.SCENARIO.overnightPosts * 0.8);

    let verify;
    if (s.tier === 'premium' || s.tier === 'plus') {
      verify = `<div class="verify verify--ok">${icon('shieldCheck')}<div><b>${t('Verified human · {p}', { p: pct(0.98) })}</b><span>${t('Identity confirmed through your TRUTH+ subscription. Other users’ filters will show you as real.')}</span></div></div>`;
    } else if (s.tier === 'basic') {
      verify = `<div class="verify verify--warn">${icon('shield')}<div><b>${t('Basic verification · Trust: High')}</b><span>${t('Your account is labelled, but not identity-verified. Some filters may still mark you as uncertain.')}</span><button class="link" data-action="checkout" data-tier="premium">${t('Get verified with Premium')}</button></div></div>`;
    } else {
      verify = `<div class="verify verify--bad">${icon('alert')}<div><b>${t('Not verified')}</b><span>${t('Without TRUTH+ identity verification, other people’s filters may classify you as non-human. Current external bot score: {p}.', { p: pct(0.34) })}</span><button class="link" data-action="checkout" data-tier="premium">${t('Verify that I’m human')}</button></div></div>`;
    }

    const planCard = `<div class="card plan-card">
      <div class="card__title">${t('Subscription')}</div>
      <div class="plan-card__name">${esc(c.name)}</div>
      <div class="plan-card__meta">${s.tier === 'free' ? t('No active subscription') : t('{price} / month · renews 14 Apr 2045', { price: c.price })}</div>
      <button class="btn btn--ghost btn--block" data-action="go" data-route="plans">${s.tier === 'free' ? t('See plans') : t('Change plan')}</button>
    </div>`;

    const tile = (n, label, kind = '') => `<div class="stat stat--${kind}"><b class="stat__value">${n}</b><span class="stat__label">${label}</span></div>`;
    const tiles = `<div class="stat-grid stat-grid--3">
      ${tile(c.labels ? num(TP.SCENARIO.overnightPosts) : '—', t('Posts analysed today'))}
      ${tile(c.hide === 'auto' ? num(hiddenToday) : c.labels ? num(flaggedToday) : '—', c.hide === 'auto' ? t('Hidden for you today') : t('Labelled today'), 'ok')}
      ${tile(c.labels ? num(nonHuman) : '?', c.labels ? t('Non-human posts detected') : t('Non-human posts you saw'), 'bad')}
    </div>`;

    const values = TP.history.values.concat([c.hide === 'auto' ? hiddenToday : nonHuman]);
    const max = Math.max.apply(null, values);
    const chartTitle = c.hide === 'auto' ? t('Items filtered per day') : c.labels ? t('Suspicious items per day') : t('Estimated non-human content you saw');
    const chart = `<div class="card">
      <div class="card__title">${chartTitle}</div>
      <div class="chart chart--${c.labels ? 'ok' : 'bad'}">
        ${values.map((v, i) => `<div class="chart__col"><span class="chart__val">${num(v)}</span><div class="chart__bar" style="height:${Math.max(4, (v / max) * 100)}%"></div><span class="chart__lbl">${esc(TP.history.labels[i])}</span></div>`).join('')}
      </div>
      <p class="muted small">${t('Peak on Saturday and Sunday: coordinated campaign around #HaldenWater.')}</p>
    </div>`;

    const removed = E.removedAccounts(s);
    const removedCard = `<div class="card">
      <div class="card__title">${t('Removed from your feed')} <span class="muted small">${t('{n} accounts', { n: removed.length })}</span></div>
      ${c.hide !== 'auto'
        ? `<p class="muted">${t('Automatic removal is part of TRUTH+ Premium.')}</p>`
        : removed.length
          ? `<ul class="removed">${removed.map((a) => {
              const v = E.assessAccount(a, s);
              const ap = s.appeals[a.id];
              return `<li>
                ${U.avatar(a, 'sm')}
                <div class="removed__who"><button class="link link--plain" data-action="open-account" data-id="${esc(a.id)}"><b>${esc(a.name)}</b></button><span>@${esc(a.id)}</span></div>
                ${U.verdictChip(v, a, null, s)}
                ${ap ? `<span class="status status--warn">${icon('clock')} ${t('Appeal pending')}</span>` : `<button class="btn btn--ghost btn--sm" data-action="appeal" data-id="${esc(a.id)}">${t('Appeal')}</button>`}
              </li>`;
            }).join('')}</ul>`
          : `<p class="muted">${t('No accounts removed with your current settings.')}</p>`}
    </div>`;

    const set = s.settings;
    const settingsCard = `<div class="card">
      <div class="card__title">${t('Your filter settings')}</div>
      <dl class="kv-list">
        <div><dt>${t('Strictness')}</dt><dd>${c.labels ? esc(U.STRICT_LABEL()[E.strictness(s)]) : '—'}</dd></div>
        <div><dt>${t('Hide bots')}</dt><dd>${c.hide === 'auto' ? (set.hideBots ? t('Automatic') : t('Off')) : c.hide === 'manual' ? t('Manual') : '—'}</dd></div>
        <div><dt>${t('Hide AI content')}</dt><dd>${c.hide === 'auto' ? (set.hideAI ? t('Automatic') : t('Off')) : '—'}</dd></div>
        <div><dt>${t('Uncertain accounts')}</dt><dd>${c.labels ? (c.hide === 'auto' && set.uncertain === 'hide' ? t('Hide') : t('Mark')) : '—'}</dd></div>
      </dl>
      <button class="btn btn--ghost btn--block" data-action="go" data-route="filters">${t('Edit filters')}</button>
    </div>`;

    return `<div class="profile-head card">
        ${U.avatar(me, 'xl', false)}
        <div class="profile-head__info"><h1>${esc(me.name)}</h1><span class="muted">@${esc(me.id)} · ${t('member since {y}', { y: me.joined })}</span><p>${esc(me.bio)}</p></div>
        <span class="plan-pill plan-pill--${s.tier}">${esc(c.short)}</span>
      </div>
      ${verify}
      <div class="profile-grid">
        <div class="profile-grid__main">${tiles}${chart}${removedCard}</div>
        <div class="profile-grid__side">${planCard}${settingsCard}</div>
      </div>`;
  };

  /* ======================================================================
     ACCOUNT (someone else's profile)
     ====================================================================== */
  V.account = (s, id) => {
    const a = TP.accounts[id];
    if (!a) return pageHead(t('Account not found'), t('This account does not exist or has been deleted.'));
    if (a.self) { location.hash = '#/profile'; return ''; }
    const c = E.caps(s);
    const v = E.assessAccount(a, s);
    const removed = E.isRemoved(a, s);
    const appeal = s.appeals[a.id];
    const det = c.score === 'detailed';

    let banner = '';
    const appealBtn = appeal
      ? `<span class="status status--warn">${icon('clock')} ${t('Appeal pending · queue position #{n}', { n: num(appeal.queue) })}</span>`
      : `<button class="btn btn--sm" data-action="appeal" data-id="${esc(a.id)}">${icon('gavel')} ${t('File an appeal')}</button>`;
    const showAnyway = removed ? `<button class="btn btn--sm btn--ghost" data-action="reveal-account" data-id="${esc(a.id)}">${t('Show posts anyway')}</button>` : '';
    if (!c.labels) {
      banner = `<div class="verdict-banner verdict-banner--muted">${icon('help')}<div><b>${t('This account has not been checked.')}</b><span>${t('TRUTH+ can tell you whether @{id} is a real person.', { id: esc(a.id) })}</span></div><button class="btn btn--sm btn--primary" data-action="checkout" data-tier="basic">${t('Check with TRUTH+')}</button></div>`;
    } else if (v === 'bot') {
      banner = `<div class="verdict-banner verdict-banner--bad">${icon('bot')}<div><b>${det ? t('Bot detected – {p} probability.', { p: pct(a.botProb) }) : t('Bot detected – high probability.')}</b><span>${removed ? t('Account removed from your feed.') : t('Account labelled in your feed.')}</span></div><div class="verdict-banner__actions">${appealBtn}${showAnyway}</div></div>`;
    } else if (v === 'uncertain') {
      banner = `<div class="verdict-banner verdict-banner--warn">${icon('help')}<div><b>${t('Uncertain account – trust {p}.', { p: det ? pct(a.trust) : E.level(a.trust) })}</b><span>${removed ? t('Account removed from your feed.') : t('Posts from this account are marked in your feed.')}</span></div><div class="verdict-banner__actions">${appealBtn}${showAnyway}</div></div>`;
    } else if (v === 'partner') {
      banner = `<div class="verdict-banner verdict-banner--ok">${icon('shieldCheck')}<div><b>${t('Verified')}${det ? ' · ' + t('Trust {p}', { p: pct(a.trust) }) : ''}</b><span>TRUTH+ Trust Partner</span></div></div>`;
    } else if (v === 'verified') {
      banner = `<div class="verdict-banner verdict-banner--ok">${icon('shieldCheck')}<div><b>${t('Verified human')}${det ? ' · ' + t('Trust {p}', { p: pct(a.trust) }) : ''}</b><span>${t('This account shows consistent human behaviour.')}</span></div></div>`;
    }

    const analysis = !c.labels ? '' : det
      ? `<div class="card">
          <div class="card__title">${icon('radar')} ${t('Account analysis')}</div>
          ${U.meterRow(t('Bot probability'), a.botProb, 'bad', E.thresholds(s).bot)}
          ${U.meterRow(t('Trust score'), a.trust, 'ok', E.thresholds(s).trust)}
          ${a.signals ? `<h4>${t('Detection signals')}</h4><ul class="signals">${a.signals.map((x) => `<li>${icon('radar')}${esc(x)}</li>`).join('')}</ul>` : ''}
          ${s.groundTruth ? U.truthBox(a, s) : ''}
        </div>`
      : `<div class="card"><div class="card__title">${icon('radar')} ${t('Account analysis')}</div><div class="kv"><span>${t('Trust level')}</span><b>${E.level(a.trust)}</b></div><button class="upsell-line" data-action="upgrade" data-tier="premium" data-reason="${esc(t('Detailed account analysis is part of TRUTH+ Premium.'))}">${icon('lock')} ${t('Scores & detection signals · Premium')}</button></div>`;

    const posts = E.postsBy(a.id, s);
    const postHtml = posts.length
      ? posts.map((r) => (r.hidden ? U.hiddenRow(r, s) : U.postCard(r, s))).join('')
      : `<p class="muted">${t('No recent posts in your network.')}</p>`;

    return `<div class="account-head card${removed ? ' is-removed' : ''}">
        ${U.avatar(a, 'xl', false)}
        <div class="account-head__info">
          <h1>${esc(a.name)} ${U.verdictChip(v, a, null, s)}</h1>
          <span class="muted">@${esc(a.id)} · ${t('{n} followers', { n: fmt(a.followers) })} · ${t('joined {y}', { y: esc(a.joined) })}</span>
          <p>${esc(a.bio)}</p>
        </div>
        <div class="account-head__actions">
          <button class="btn btn--ghost btn--sm" data-action="message" data-id="${esc(a.id)}">${icon('mail')} ${t('Message')}</button>
          ${a.following ? `<span class="btn btn--sm is-static">${icon('check')} ${t('Following')}</span>` : ''}
        </div>
      </div>
      ${banner}
      <div class="account-grid">
        <div class="account-grid__posts"><h2 class="section-title">${t('Posts')}</h2>${postHtml}</div>
        <div class="account-grid__side">${analysis}</div>
      </div>`;
  };
})();
