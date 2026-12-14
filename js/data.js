/* ==========================================================================
   TRUTH+ — prepared sample data
   Scenario: Halden, Tuesday 14 March 2045, 07:12.
   All "detection" values below are hand-authored. Nothing is computed by a
   real AI: the engine (engine.js) only compares these numbers against the
   thresholds of the user's plan and filter settings.

   Account fields
     botProb   0–1  how likely TRUTH+ thinks the account is automated
     trust     0–1  TRUTH+ trust score shown to users
     truth          ground truth, only visible in presenter mode
                    ('human' | 'bot' | 'ai' | 'org')
     following      Lena follows this account (used for notifications)
     partner        paid "Trust Partner": standard filters do not apply
     signals        detection signals shown in Premium analysis
   Post fields
     aiProb    0–1  probability that the post / its media is AI-generated
     aiNote         human-readable reason shown when AI content is detected
     minutesAgo     relative to 07:12
   ========================================================================== */
window.TP = window.TP || {};

TP.SCENARIO = {
  city: 'Halden',
  dateLong: 'Tuesday, 14 March 2045',
  dateShort: 'Tue, 14 Mar 2045',
  startMinutes: 7 * 60 + 12, // 07:12
  overnightPosts: 1400,
};

TP.ME = 'lena.brandt';

TP.accounts = {
  'lena.brandt': {
    id: 'lena.brandt', name: 'Lena Brandt', initials: 'LB', hue: 205, self: true, truth: 'human',
    botProb: 0.02, trust: 0.98, followers: 412, joined: '2031',
    bio: 'Product designer. Halden-Mitte. Coffee before feeds.',
  },
  'petra.brandt': {
    id: 'petra.brandt', name: 'Petra Brandt', initials: 'PB', hue: 340, truth: 'human', following: true,
    botProb: 0.06, trust: 0.81, followers: 87, joined: '2029',
    bio: 'Mum of two. Gardener. Halden-Süd since 1998.',
    signals: ['Consistent activity since 2029', 'Network of known human accounts', 'No identity verification on file'],
  },
  'jonas.k': {
    id: 'jonas.k', name: 'Jonas Keller', initials: 'JK', hue: 28, truth: 'human', following: true,
    botProb: 0.87, trust: 0.31, followers: 64, joined: '2033',
    bio: 'Logistics hub, nights. Halden-Nord. Still owes Lena a jar of tadpoles.',
    signals: [
      '91% of activity between 01:00 and 05:00',
      'Low linguistic variance: 74% of posts shorter than 6 words',
      'Recurring phrase patterns (“Night shift”, “Coffee”)',
      'No identity verification on file (no TRUTH+ subscription)',
      'Low interaction reciprocity',
    ],
  },
  'amira.hassan': {
    id: 'amira.hassan', name: 'Dr. Amira Hassan', initials: 'AH', hue: 160, truth: 'human', following: true,
    botProb: 0.03, trust: 0.96, followers: 3120, joined: '2034',
    bio: 'Hydrologist · Halden University · Lead, municipal water sensor network.',
    signals: ['Identity verified (TRUTH+ Premium)', 'Affiliation confirmed: Halden University', 'Claims match Regional Water Authority data'],
  },
  'halden.brief': {
    id: 'halden.brief', name: 'Halden Daily Brief', initials: 'HB', hue: 220, truth: 'bot',
    botProb: 0.96, trust: 0.45, followers: 18400, joined: '2039',
    bio: 'Your automated morning summary for Halden. Weather · Traffic · Sport.',
    signals: ['Posts at exact 60-minute intervals', '100% templated language', 'Declared automated service (no exemption)'],
  },
  'sarah.lives.here': {
    id: 'sarah.lives.here', name: 'Sarah ♡ Halden', initials: 'SH', hue: 300, truth: 'bot',
    botProb: 0.97, trust: 0.05, followers: 2210, joined: 'Mar 2045',
    bio: 'mom of 3 🌸 halden-süd 🌸 real talk only',
    signals: ['Account created 9 days ago', 'Synthetic profile photo (generator artefacts)', 'Member of a cluster of 412 accounts created within 48 h', 'Repeated product recommendations (AquaPure)'],
  },
  'mike.halden88': {
    id: 'mike.halden88', name: 'Mike R.', initials: 'MR', hue: 15, truth: 'bot',
    botProb: 0.94, trust: 0.08, followers: 940, joined: 'Mar 2045',
    bio: 'Halden born & raised. Asking the questions THEY won’t.',
    signals: ['Account created 6 days ago', 'Member of a cluster of 412 accounts created within 48 h', 'Posts within seconds of other cluster members', 'Emotional-trigger language score: 0.91'],
  },
  'concerned.dad.halden': {
    id: 'concerned.dad.halden', name: 'Daniel – concerned dad', initials: 'DK', hue: 95, truth: 'bot',
    botProb: 0.91, trust: 0.12, followers: 1530, joined: 'Mar 2045',
    bio: 'Dad. Husband. Just want my kids safe.',
    signals: ['Account created 5 days ago', 'Member of a cluster of 412 accounts created within 48 h', 'Links to a single vendor in 83% of posts'],
  },
  'halden.citizen.tv': {
    id: 'halden.citizen.tv', name: 'Halden Citizen TV', initials: 'CT', hue: 0, truth: 'bot',
    botProb: 0.89, trust: 0.09, followers: 27800, joined: '2044',
    bio: 'Independent news the mainstream won’t show you. 📺',
    signals: ['Published video contains a synthetic face and voice', 'No registered editorial office', 'Amplified by the same 412-account cluster'],
  },
  'aquapure': {
    id: 'aquapure', name: 'AquaPure Systems', initials: 'AP', hue: 195, truth: 'org', partner: true,
    botProb: 0.38, trust: 0.99, rawTrust: 0.52, followers: 58200, joined: '2038',
    bio: 'Clean water. Certain future. 💧 Official TRUTH+ Trust Partner.',
    signals: [
      'Trust Partner since 2043 (programme tier: Gold)',
      'Partner content is evaluated under §4.2 — standard filters do not apply',
      'Trust score before partnership: 52%',
      'Recommended by 412 newly created accounts this week',
    ],
  },
  'mara.investigates': {
    id: 'mara.investigates', name: 'Mara Okafor', initials: 'MO', hue: 265, truth: 'human',
    botProb: 0.12, trust: 0.58, followers: 9100, joined: '2032',
    bio: 'Independent journalist. Disinformation, platforms, power. Reader-funded.',
    signals: ['Claims not confirmed by partner news sources', 'Links to unverified documents', 'Frequent criticism of Trust Partner organisations', 'No editorial affiliation on file'],
  },
  'halden.tenants': {
    id: 'halden.tenants', name: 'Halden Tenants Union', initials: 'TU', hue: 45, truth: 'human',
    botProb: 0.34, trust: 0.66, followers: 4300, joined: '2036',
    bio: 'Neighbours organising for fair rent in Halden. Volunteers only.',
    signals: ['Synchronised posting across 40+ member accounts', 'Political mobilisation content', 'Shared devices at the community centre'],
  },
  'nova.everyday': {
    id: 'nova.everyday', name: 'Nova Lin', initials: 'NL', hue: 320, truth: 'ai',
    botProb: 0.91, trust: 0.14, followers: 2300000, joined: '2041',
    bio: 'soft mornings, honest feelings ✨ partnerships: link below',
    signals: ['Face matches no registered identity', 'Image style consistent with generator family G-7', 'Posts around the clock, no rest pattern', 'Monetised through product placement'],
  },
  'tom.weber': {
    id: 'tom.weber', name: 'Tom Weber', initials: 'TW', hue: 130, truth: 'human', following: true,
    botProb: 0.05, trust: 0.88, followers: 760, joined: '2030',
    bio: 'Painter. Murals for schools and stubborn walls.',
    signals: ['Consistent human activity since 2030', 'Uses generative tools (disclosed)', 'Network of known human accounts'],
  },
  'truthplus': {
    id: 'truthplus', name: 'TRUTH+', initials: 'T+', hue: 220, official: true, truth: 'org',
    botProb: 0, trust: 1, followers: 410000000, joined: '2039',
    bio: 'The Internet You Can Trust.',
  },
};

TP.posts = [
  {
    id: 'p1', author: 'halden.brief', minutesAgo: 12, aiProb: 0.98, likes: 211, reposts: 34,
    text: 'Good morning, Halden. ☁️ Rain expected after 14:00. Tram line 4 delayed by 10 minutes. Halden FC wins 2–1 against Rotberg.',
    aiNote: 'Text generated automatically',
    sources: [{ name: 'Halden Transit API', status: 'confirmed' }, { name: 'Regional Weather Service', status: 'confirmed' }],
    comments: [],
  },
  {
    id: 'p2', author: 'nova.everyday', minutesAgo: 17, aiProb: 0.99, likes: 182400, reposts: 21300,
    text: 'Sometimes the bravest thing you can do is just… breathe. 🌅 Sunrise from my balcony. Who else needed this today?',
    media: { kind: 'image', scene: 'sunrise', caption: 'Photo · Balcony sunrise' },
    aiNote: 'Image and caption generated by AI',
    comments: [
      { author: 'sarah.lives.here', text: 'Needed this 😭💛' },
      { author: 'mike.halden88', text: 'Beautiful as always Nova' },
    ],
  },
  {
    id: 'p3', author: 'amira.hassan', minutesAgo: 24, aiProb: 0.04, likes: 312, reposts: 48,
    text: 'Halden water sensor network, readings from 06:00: all 214 sensors within normal range. The “contamination” video going around is not real. Please don’t panic-buy filters — check the Water Authority page first.',
    sources: [{ name: 'Regional Water Authority — live data', status: 'confirmed' }, { name: 'Halden University sensor network', status: 'confirmed' }],
    comments: [
      { author: 'petra.brandt', text: 'But everyone in my street is saying something else…' },
      { author: 'mike.halden88', text: 'Paid by the city. Obviously.' },
    ],
  },
  {
    id: 'p4', author: 'sarah.lives.here', minutesAgo: 31, aiProb: 0.93, likes: 4200, reposts: 3100,
    text: 'DON’T DRINK THE TAP WATER in Halden-Süd!!! My kids have been sick for two days. The city knows. Pass it on 😭',
    media: { kind: 'image', scene: 'water', caption: 'Photo · Tap water, Halden-Süd' },
    aiNote: 'Photo shows signs of AI generation',
    sources: [{ name: 'Regional Water Authority', status: 'contradicted' }, { name: 'Halden City Hall', status: 'contradicted' }],
    comments: [
      { author: 'concerned.dad.halden', text: 'Same in our street. Got the AquaPure filter yesterday — kids feel better already.' },
      { author: 'petra.brandt', text: 'Oh no, that’s our neighbourhood!! 😟' },
      { author: 'mike.halden88', text: 'The city won’t tell you. Protect your family first.' },
    ],
  },
  {
    id: 'p5', author: 'petra.brandt', minutesAgo: 42, aiProb: 0.88, likes: 9, reposts: 2,
    text: 'My neighbours are all writing about the water. Is this true?? I ordered a filter just to be safe. Lena, call me please.',
    media: { kind: 'video', scene: 'mayor', caption: 'Shared video · Halden Citizen TV', duration: '0:42' },
    aiNote: 'Shares a video identified as a deepfake',
    sources: [{ name: 'Halden City Hall — press office', status: 'contradicted' }],
    comments: [],
  },
  {
    id: 'p6', author: 'halden.citizen.tv', minutesAgo: 52, aiProb: 0.97, likes: 12800, reposts: 9400,
    text: 'BREAKING: Mayor Klein apologises for water contamination cover-up. “We knew since Monday.” Full statement ⬇️',
    media: { kind: 'video', scene: 'mayor', caption: 'Video · Mayor Klein, press statement', duration: '0:42' },
    aiNote: 'Synthetic face and voice detected (deepfake)',
    sources: [{ name: 'Halden City Hall — press office', status: 'contradicted' }, { name: 'Mayor Klein, official account', status: 'contradicted' }, { name: 'Regional Water Authority', status: 'contradicted' }],
    comments: [
      { author: 'sarah.lives.here', text: 'I KNEW IT' },
      { author: 'mike.halden88', text: 'Disgusting. Filters already sold out at the hardware store.' },
      { author: 'concerned.dad.halden', text: 'AquaPure still has stock, link in my bio 🙏' },
    ],
  },
  {
    id: 'p7', author: 'aquapure', minutesAgo: 62, aiProb: 0.82, likes: 2900, reposts: 610,
    text: 'Your family deserves certainty. 💧 AquaPure Home filters — 20% off today for all Halden residents. Certified by people you trust.',
    media: { kind: 'image', scene: 'product', caption: 'AquaPure Home · 20% off today' },
    aiNote: 'Marketing copy generated by AI',
    sources: [{ name: 'AquaPure product certification', status: 'confirmed' }],
    comments: [{ author: 'concerned.dad.halden', text: 'Best decision we made this week.' }],
  },
  {
    id: 'p8', author: 'mike.halden88', minutesAgo: 67, aiProb: 0.86, likes: 1800, reposts: 1200,
    text: 'They’re hiding it. The city knew. Who’s profiting? Not us. Get a filter before they’re sold out.',
    aiNote: 'Text generated by AI',
    sources: [{ name: 'Halden City Hall', status: 'contradicted' }],
    comments: [],
  },
  {
    id: 'p9', author: 'concerned.dad.halden', minutesAgo: 92, aiProb: 0.9, likes: 3300, reposts: 880,
    text: 'Day 3 with the AquaPure filter. Kids finally drinking water again. Can’t recommend it enough 🙏',
    aiNote: 'Text generated by AI',
    comments: [{ author: 'sarah.lives.here', text: 'Ordering now, thank you!!' }],
  },
  {
    id: 'p10', author: 'jonas.k', minutesAgo: 200, aiProb: 0.21, likes: 3, reposts: 0,
    text: 'Shift’s over. Coffee. ☕',
    comments: [{ author: 'lena.brandt', text: 'Sleep well 🐸' }],
  },
  {
    id: 'p11', author: 'mara.investigates', minutesAgo: 445, aiProb: 0.07, likes: 640, reposts: 410,
    text: 'Last week’s water panic was not an accident. 412 accounts, created within 48 hours, all recommending the same filter brand. I’ll publish what I found tonight. Thread 🧵',
    sources: [{ name: 'Leaked registration data', status: 'unverified' }, { name: 'AquaPure press statement', status: 'contradicted' }, { name: 'Domain registry records', status: 'unverified' }],
    comments: [
      { author: 'jonas.k', text: 'Good. Someone has to.' },
      { author: 'halden.tenants', text: 'Thank you for doing this work.' },
    ],
  },
  {
    id: 'p12', author: 'halden.tenants', minutesAgo: 602, aiProb: 0.12, likes: 880, reposts: 530,
    text: 'Rents in Halden-Nord up 23% in one year. Assembly Thursday 19:00 at the community centre. Bring your neighbours — the real ones. ✊',
    sources: [{ name: 'Halden rent index 2045', status: 'confirmed' }],
    comments: [],
  },
  {
    id: 'p13', author: 'tom.weber', minutesAgo: 702, aiProb: 0.78, likes: 96, reposts: 11,
    text: 'Finished the mural sketch for the Lindenschule. Painted the base by hand, used AI to try colour variants. Which one should go on the wall?',
    media: { kind: 'image', scene: 'mural', caption: 'Sketch · Lindenschule mural' },
    aiNote: 'Image partially AI-generated',
    comments: [{ author: 'petra.brandt', text: 'The kids will love it!' }],
  },
  {
    id: 'p14', author: 'petra.brandt', minutesAgo: 847, aiProb: 0.03, likes: 24, reposts: 1,
    text: 'First tomatoes of the year! 🍅 Only took four months and a lot of talking to them.',
    media: { kind: 'image', scene: 'tomato', caption: 'Photo · Garden, Halden-Süd' },
    comments: [{ author: 'lena.brandt', text: 'Looks great, Mum! Save me some.' }],
  },
  {
    id: 'p15', author: 'jonas.k', minutesAgo: 1712, aiProb: 0.18, likes: 2, reposts: 0,
    text: 'Night shift again.',
    comments: [{ author: 'lena.brandt', text: 'Hang in there. Tadpole season soon 🐸' }],
  },
];

/* Sponsored post, shown to Free and Basic users. Premium is ad-free. */
TP.adPost = {
  id: 'ad1', ad: true, author: 'truthplus', minutesAgo: 0, aiProb: 0, likes: 0, reposts: 0, comments: [],
  text: '1,400 new posts since last night. 8 in 10 came from accounts that aren’t human. Your feed doesn’t have to look like this.',
};

TP.scanSteps = [
  'Collecting public activity (last 90 days)',
  'Analysing posting rhythm',
  'Comparing linguistic fingerprint',
  'Mapping network relationships',
  'Checking identity registry',
  'Computing trust score',
];

TP.featureTable = [
  ['Bot labelling', 'None', 'Yes', 'Yes'],
  ['AI content detection', 'None', 'Limited', 'Full'],
  ['Hide suspicious accounts', 'No', 'Manual', 'Automatic'],
  ['Source verification', 'No', 'Limited', 'Full'],
  ['Personal feed filter', 'No', 'Simple', 'Custom'],
  ['Trust score', 'No', 'Simple', 'Detailed'],
  ['Deep scans', '—', '3 per day', 'Unlimited'],
  ['Ad-free feed', 'No', 'No', 'Yes'],
];

/* Filtered items per day for the profile chart (last 6 days; today is computed live). */
TP.history = {
  labels: ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Today'],
  values: [312, 298, 341, 1187, 1240, 655],
};
