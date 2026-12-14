/* ==========================================================================
   TRUTH+ — German content overlay for data.js
   Only text is translated here; all numbers (botProb, trust, aiProb …)
   stay in data.js. Keys are account ids / post ids. Comment and source
   arrays are matched by position.
   ========================================================================== */
window.TP = window.TP || {};
TP.content = TP.content || {};

TP.content.de = {
  SCENARIO: {
    dateLong: 'Dienstag, 14. März 2045',
    dateShort: 'Di., 14. März 2045',
  },

  accounts: {
    'lena.brandt': { bio: 'Produktdesignerin. Halden-Mitte. Erst Kaffee, dann Feed.' },
    'petra.brandt': {
      bio: 'Mutter von zwei Kindern. Gärtnerin. Seit 1998 in Halden-Süd.',
      signals: ['Durchgehende Aktivität seit 2029', 'Netzwerk aus bekannten menschlichen Accounts', 'Keine Identitätsprüfung hinterlegt'],
    },
    'jonas.k': {
      bio: 'Logistikzentrum, Nachtschicht. Halden-Nord. Schuldet Lena noch ein Glas Kaulquappen.',
      signals: [
        '91 % der Aktivität zwischen 01:00 und 05:00 Uhr',
        'Geringe sprachliche Varianz: 74 % der Beiträge kürzer als 6 Wörter',
        'Wiederkehrende Formulierungen („Nachtschicht“, „Kaffee“)',
        'Keine Identitätsprüfung hinterlegt (kein TRUTH+-Abo)',
        'Geringe Gegenseitigkeit bei Interaktionen',
      ],
    },
    'amira.hassan': {
      bio: 'Hydrologin · Universität Halden · Leitung des städtischen Wassersensornetzes.',
      signals: ['Identität verifiziert (TRUTH+ Premium)', 'Zugehörigkeit bestätigt: Universität Halden', 'Aussagen stimmen mit Daten der Wasserbehörde überein'],
    },
    'halden.brief': {
      name: 'Halden Morgenbriefing',
      bio: 'Deine automatische Morgenzusammenfassung für Halden. Wetter · Verkehr · Sport.',
      signals: ['Beiträge in exakt 60-Minuten-Abständen', '100 % vorgefertigte Formulierungen', 'Erklärter automatisierter Dienst (keine Ausnahme)'],
    },
    'sarah.lives.here': {
      joined: 'März 2045',
      bio: 'Mama von 3 🌸 Halden-Süd 🌸 nur ehrliche Worte',
      signals: ['Account vor 9 Tagen erstellt', 'Synthetisches Profilbild (Generator-Artefakte)', 'Teil eines Clusters aus 412 Accounts, erstellt innerhalb von 48 Std.', 'Wiederholte Produktempfehlungen (AquaPure)'],
    },
    'mike.halden88': {
      joined: 'März 2045',
      bio: 'In Halden geboren und aufgewachsen. Ich stelle die Fragen, die SIE nicht stellen.',
      signals: ['Account vor 6 Tagen erstellt', 'Teil eines Clusters aus 412 Accounts, erstellt innerhalb von 48 Std.', 'Postet Sekunden nach anderen Cluster-Mitgliedern', 'Wert für emotionale Trigger-Sprache: 0,91'],
    },
    'concerned.dad.halden': {
      name: 'Daniel – besorgter Papa',
      joined: 'März 2045',
      bio: 'Papa. Ehemann. Will nur, dass meine Kinder sicher sind.',
      signals: ['Account vor 5 Tagen erstellt', 'Teil eines Clusters aus 412 Accounts, erstellt innerhalb von 48 Std.', 'Verlinkt in 83 % der Beiträge denselben Anbieter'],
    },
    'halden.citizen.tv': {
      bio: 'Unabhängige Nachrichten, die dir der Mainstream nicht zeigt. 📺',
      signals: ['Veröffentlichtes Video enthält synthetisches Gesicht und synthetische Stimme', 'Keine registrierte Redaktion', 'Verstärkt vom selben 412-Account-Cluster'],
    },
    'aquapure': {
      bio: 'Sauberes Wasser. Sichere Zukunft. 💧 Offizieller TRUTH+ Trust Partner.',
      signals: [
        'Trust Partner seit 2043 (Programmstufe: Gold)',
        'Partner-Inhalte werden nach §4.2 bewertet – Standardfilter gelten nicht',
        'Vertrauenswert vor der Partnerschaft: 52 %',
        'Diese Woche von 412 neu erstellten Accounts empfohlen',
      ],
    },
    'mara.investigates': {
      bio: 'Unabhängige Journalistin. Desinformation, Plattformen, Macht. Leser:innenfinanziert.',
      signals: ['Aussagen nicht von Partner-Nachrichtenquellen bestätigt', 'Verlinkt auf unbestätigte Dokumente', 'Häufige Kritik an Trust-Partner-Organisationen', 'Keine redaktionelle Anbindung hinterlegt'],
    },
    'halden.tenants': {
      name: 'Mieterbündnis Halden',
      bio: 'Nachbar:innen, die sich für faire Mieten in Halden organisieren. Nur Ehrenamtliche.',
      signals: ['Synchronisierte Beiträge von über 40 Mitglieds-Accounts', 'Inhalte zur politischen Mobilisierung', 'Gemeinsam genutzte Geräte im Gemeindezentrum'],
    },
    'nova.everyday': {
      bio: 'sanfte Morgen, ehrliche Gefühle ✨ Kooperationen: Link unten',
      signals: ['Gesicht passt zu keiner registrierten Identität', 'Bildstil passt zur Generator-Familie G-7', 'Postet rund um die Uhr, kein Ruhemuster', 'Monetarisiert durch Produktplatzierungen'],
    },
    'tom.weber': {
      bio: 'Maler. Wandbilder für Schulen und widerspenstige Wände.',
      signals: ['Durchgehend menschliche Aktivität seit 2030', 'Nutzt generative Werkzeuge (offengelegt)', 'Netzwerk aus bekannten menschlichen Accounts'],
    },
    'truthplus': { bio: 'Das Internet, dem du vertrauen kannst.' },
  },

  posts: {
    p1: {
      text: 'Guten Morgen, Halden. ☁️ Ab 14 Uhr wird Regen erwartet. Tramlinie 4 hat 10 Minuten Verspätung. Halden FC gewinnt 2:1 gegen Rotberg.',
      aiNote: 'Text automatisch generiert',
      sources: ['Halden Verkehrs-API', 'Regionaler Wetterdienst'],
    },
    p2: {
      text: 'Manchmal ist das Mutigste, was du tun kannst, einfach … atmen. 🌅 Sonnenaufgang von meinem Balkon. Wer hat das heute auch gebraucht?',
      caption: 'Foto · Sonnenaufgang vom Balkon',
      aiNote: 'Bild und Text von KI generiert',
      comments: ['Hab ich gebraucht 😭💛', 'Wunderschön wie immer, Nova'],
    },
    p3: {
      text: 'Wassersensornetz Halden, Messwerte von 06:00 Uhr: Alle 214 Sensoren im Normalbereich. Das „Verseuchungs“-Video, das gerade kursiert, ist nicht echt. Bitte keine Filter aus Panik kaufen – schaut zuerst auf die Seite der Wasserbehörde.',
      sources: ['Regionale Wasserbehörde – Live-Daten', 'Sensornetz der Universität Halden'],
      comments: ['Aber in meiner Straße sagen alle etwas anderes …', 'Von der Stadt bezahlt. Ganz klar.'],
    },
    p4: {
      text: 'TRINKT KEIN LEITUNGSWASSER in Halden-Süd!!! Meine Kinder sind seit zwei Tagen krank. Die Stadt weiß Bescheid. Teilt das 😭',
      caption: 'Foto · Leitungswasser, Halden-Süd',
      aiNote: 'Foto zeigt Anzeichen von KI-Generierung',
      sources: ['Regionale Wasserbehörde', 'Rathaus Halden'],
      comments: [
        'Bei uns in der Straße genauso. Haben gestern den AquaPure-Filter geholt – den Kindern geht’s schon besser.',
        'Oh nein, das ist unser Viertel!! 😟',
        'Die Stadt wird es euch nicht sagen. Schützt zuerst eure Familie.',
      ],
    },
    p5: {
      text: 'Alle meine Nachbarn schreiben über das Wasser. Stimmt das?? Ich hab sicherheitshalber einen Filter bestellt. Lena, ruf mich bitte an.',
      caption: 'Geteiltes Video · Halden Citizen TV',
      aiNote: 'Teilt ein Video, das als Deepfake erkannt wurde',
      sources: ['Rathaus Halden – Pressestelle'],
    },
    p6: {
      text: 'EILMELDUNG: Bürgermeister Klein entschuldigt sich für vertuschte Wasserverseuchung. „Wir wussten es seit Montag.“ Ganzes Statement ⬇️',
      caption: 'Video · Bürgermeister Klein, Pressestatement',
      aiNote: 'Synthetisches Gesicht und synthetische Stimme erkannt (Deepfake)',
      sources: ['Rathaus Halden – Pressestelle', 'Bürgermeister Klein, offizieller Account', 'Regionale Wasserbehörde'],
      comments: ['ICH WUSSTE ES', 'Widerlich. Im Baumarkt sind die Filter schon ausverkauft.', 'AquaPure hat noch welche, Link in meiner Bio 🙏'],
    },
    p7: {
      text: 'Deine Familie verdient Gewissheit. 💧 AquaPure Home Filter – heute 20 % Rabatt für alle in Halden. Zertifiziert von Menschen, denen du vertraust.',
      caption: 'AquaPure Home · heute −20 %',
      aiNote: 'Werbetext von KI generiert',
      sources: ['AquaPure Produktzertifizierung'],
      comments: ['Beste Entscheidung der Woche.'],
    },
    p8: {
      text: 'Sie vertuschen es. Die Stadt wusste es. Wer profitiert? Wir nicht. Holt euch einen Filter, bevor sie ausverkauft sind.',
      aiNote: 'Text von KI generiert',
      sources: ['Rathaus Halden'],
    },
    p9: {
      text: 'Tag 3 mit dem AquaPure-Filter. Die Kinder trinken endlich wieder Wasser. Kann ich nur empfehlen 🙏',
      aiNote: 'Text von KI generiert',
      comments: ['Bestelle gerade, danke!!'],
    },
    p10: { text: 'Schicht vorbei. Kaffee. ☕', comments: ['Schlaf gut 🐸'] },
    p11: {
      text: 'Die Wasserpanik letzte Woche war kein Zufall. 412 Accounts, erstellt innerhalb von 48 Stunden, alle empfehlen dieselbe Filtermarke. Heute Abend veröffentliche ich, was ich gefunden habe. Thread 🧵',
      sources: ['Geleakte Registrierungsdaten', 'Pressemitteilung von AquaPure', 'Domain-Registrierungsdaten'],
      comments: ['Gut. Einer muss es ja machen.', 'Danke für diese Arbeit.'],
    },
    p12: {
      text: 'Mieten in Halden-Nord in einem Jahr um 23 % gestiegen. Versammlung Donnerstag 19 Uhr im Gemeindezentrum. Bringt eure Nachbar:innen mit – die echten. ✊',
      sources: ['Mietspiegel Halden 2045'],
    },
    p13: {
      text: 'Die Skizze für das Wandbild an der Lindenschule ist fertig. Grundierung von Hand gemalt, Farbvarianten mit KI ausprobiert. Welche soll an die Wand?',
      caption: 'Skizze · Wandbild Lindenschule',
      aiNote: 'Bild teilweise KI-generiert',
      comments: ['Die Kinder werden es lieben!'],
    },
    p14: {
      text: 'Die ersten Tomaten des Jahres! 🍅 Hat nur vier Monate und viel gutes Zureden gebraucht.',
      caption: 'Foto · Garten, Halden-Süd',
      comments: ['Sieht toll aus, Mama! Heb mir welche auf.'],
    },
    p15: { text: 'Wieder Nachtschicht.', comments: ['Halt durch. Bald ist Kaulquappenzeit 🐸'] },
    ad1: { text: '1.400 neue Beiträge seit gestern Abend. 8 von 10 stammen von Accounts, die keine Menschen sind. Dein Feed muss nicht so aussehen.' },
  },

  scanSteps: [
    'Öffentliche Aktivität sammeln (letzte 90 Tage)',
    'Posting-Rhythmus analysieren',
    'Sprachlichen Fingerabdruck vergleichen',
    'Netzwerkbeziehungen kartieren',
    'Identitätsregister prüfen',
    'Vertrauenswert berechnen',
  ],

  featureTable: [
    ['Bot-Kennzeichnung', 'Keine', 'Ja', 'Ja'],
    ['KI-Inhalte erkennen', 'Keine', 'Eingeschränkt', 'Vollständig'],
    ['Verdächtige Accounts ausblenden', 'Nein', 'Manuell', 'Automatisch'],
    ['Quellenprüfung', 'Nein', 'Begrenzt', 'Vollständig'],
    ['Persönlicher Feed-Filter', 'Nein', 'Einfach', 'Individuell'],
    ['Vertrauensbewertung', 'Nein', 'Einfach', 'Detailliert'],
    ['Tiefenscans', '—', '3 pro Tag', 'Unbegrenzt'],
    ['Werbefreier Feed', 'Nein', 'Nein', 'Ja'],
  ],

  history: { labels: ['Mi', 'Do', 'Fr', 'Sa', 'So', 'Mo', 'Heute'] },
};
