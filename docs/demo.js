(function () {
  const I18N = {
    fr: {
      title: "Démonstration interactive en direct",
      subtitle: "Modifiez le texte, ajoutez des entités ou simulez une réponse IA",
      badgeEngine: "Simulateur JS navigateur • L'app Windows utilise spaCy + Presidio NLP",
      step1: "1. Texte d'origine (Confidentiel)",
      step2: "2. Anonymisé (Envoyé à l'IA)",
      step3a: "3. Réponse brute de l'IA (avec balises)",
      step3b: "4. Réponse restaurée (Finale)",
      resetBtn: "Exemple par défaut",
      clearBtn: "Effacer",
      copyAnon: "Copier",
      copied: "Copié !",
      vaultLabel: "Coffre-fort des entités détectées (cliquez pour activer/désactiver) :",
      noEntities: "Aucune entité détectée. Modifiez le texte ou ajoutez une entité personnalisée.",
      customPlaceholder: "Mot ou secret à masquer (ex: Projet Titan)...",
      addBtn: "+ Masquer",
      simulateAiBtn: "Simuler réponse IA",
      sampleInput:
        "Bonjour, je suis Jean Dupont de TechCorp SAS.\n" +
        "Notre SIRET est 802 045 289 00018 et notre IBAN FR76 3000 6000 0112 3456 7890 189.\n" +
        "Vous pouvez me joindre au 06 12 34 56 78 ou à jean.dupont@techcorp.com.\n" +
        "Adresse : 12 rue de la Paix, 75002 Paris. Projet confidentiel : Orion.",
      buildSampleAiReply: (byType) => {
        const person = byType.PERSON?.[0] || "[PERSON_1]";
        const company = byType.COMPANY?.[0] || "[COMPANY_1]";
        const siret = byType.SIRET?.[0] || "[SIRET_1]";
        const email = byType.EMAIL?.[0] || "[EMAIL_1]";
        const extra = byType.CUSTOM?.[0] ? `\nRéférence dossier : ${byType.CUSTOM[0]}.` : "";
        return (
          `Bonjour ${person},\n\n` +
          `J'ai bien enregistré le dossier de ${company} (SIRET ${siret}).\n` +
          `Une confirmation vient d'être envoyée à ${email}.${extra}`
        );
      }
    },
    en: {
      title: "Live Interactive Demonstration",
      subtitle: "Edit the text below, toggle detected entities, or test AI response restoration",
      badgeEngine: "Browser JS simulator • Windows app runs full spaCy + Presidio NLP",
      step1: "1. Original Text (Confidential)",
      step2: "2. Anonymized (Sent to AI)",
      step3a: "3. Raw AI Reply (with tags)",
      step3b: "4. Restored Final Reply",
      resetBtn: "Load sample",
      clearBtn: "Clear",
      copyAnon: "Copy",
      copied: "Copied!",
      vaultLabel: "Detected Entity Vault (click a chip to toggle):",
      noEntities: "No entities detected yet. Edit the text or add a custom secret below.",
      customPlaceholder: "Custom word/secret (e.g. Project Orion)...",
      addBtn: "+ Mask",
      simulateAiBtn: "Simulate AI reply",
      sampleInput:
        "Hello, I am John Doe from Acme Corp Ltd.\n" +
        "Our company IBAN is GB29 NWBK 6016 1331 9268 19 and VAT GB123456789.\n" +
        "Please reach me at +44 20 7946 0958 or john.doe@acme.com.\n" +
        "Office: 10 Downing Street, London. Secret codename: Orion.",
      buildSampleAiReply: (byType) => {
        const person = byType.PERSON?.[0] || "[PERSON_1]";
        const company = byType.COMPANY?.[0] || "[COMPANY_1]";
        const iban = byType.IBAN?.[0] || "[IBAN_1]";
        const email = byType.EMAIL?.[0] || "[EMAIL_1]";
        const extra = byType.CUSTOM?.[0] ? `\nProject reference: ${byType.CUSTOM[0]}.` : "";
        return (
          `Hello ${person},\n\n` +
          `I have reviewed the agreement for ${company} (IBAN ${iban}).\n` +
          `A confirmation was sent to ${email}.${extra}`
        );
      }
    },
    de: {
      title: "Interaktive Live-Demo",
      subtitle: "Text bearbeiten, erkannte Entitäten umschalten oder KI-Antwort wiederherstellen",
      badgeEngine: "Browser-JS-Simulator • Windows-App nutzt spaCy + Presidio NLP",
      step1: "1. Originaltext (Vertraulich)",
      step2: "2. Anonymisiert (An KI gesendet)",
      step3a: "3. Rohe KI-Antwort (mit Platzhaltern)",
      step3b: "4. Wiederhergestellte Antwort",
      resetBtn: "Beispiel laden",
      clearBtn: "Leeren",
      copyAnon: "Kopieren",
      copied: "Kopiert!",
      vaultLabel: "Erkannte Entitäten (klicken zum Aktivieren/Deaktivieren):",
      noEntities: "Keine Entitäten erkannt. Text bearbeiten oder eigenes Geheimwort hinzufügen.",
      customPlaceholder: "Eigenes Wort (z. B. Projekt Orion)...",
      addBtn: "+ Maskieren",
      simulateAiBtn: "KI-Antwort simulieren",
      sampleInput:
        "Hallo, ich bin Lukas Weber von NovaTech GmbH.\n" +
        "Unsere IBAN lautet DE89 3704 0044 0532 0130 00 und USt-IdNr DE123456789.\n" +
        "Erreichbar unter +49 30 12345678 oder lukas.weber@novatech.de.\n" +
        "Adresse: Friedrichstrasse 12, Berlin.",
      buildSampleAiReply: (byType) => {
        const person = byType.PERSON?.[0] || "[PERSON_1]";
        const company = byType.COMPANY?.[0] || "[COMPANY_1]";
        const iban = byType.IBAN?.[0] || "[IBAN_1]";
        const email = byType.EMAIL?.[0] || "[EMAIL_1]";
        return (
          `Hallo ${person},\n\n` +
          `vielen Dank für die Unterlagen der ${company} (IBAN ${iban}).\n` +
          `Eine Bestätigung wurde an ${email} gesendet.`
        );
      }
    },
    es: {
      title: "Demostración interactiva en vivo",
      subtitle: "Edita el texto, activa/desactiva entidades o prueba la restauración de la IA",
      badgeEngine: "Simulador JS en navegador • La app de Windows usa spaCy + Presidio NLP",
      step1: "1. Texto original (Confidencial)",
      step2: "2. Anonimizado (Enviado a la IA)",
      step3a: "3. Respuesta bruta de la IA (con etiquetas)",
      step3b: "4. Respuesta restaurada (Final)",
      resetBtn: "Cargar ejemplo",
      clearBtn: "Limpiar",
      copyAnon: "Copiar",
      copied: "¡Copiado!",
      vaultLabel: "Entidades detectadas (haz clic para activar/desactivar):",
      noEntities: "No se detectaron entidades. Edita el texto o añade una palabra personalizada.",
      customPlaceholder: "Palabra secreta (ej. Proyecto Orion)...",
      addBtn: "+ Ocultar",
      simulateAiBtn: "Simular respuesta IA",
      sampleInput:
        "Hola, soy Carlos Garcia de InnovaSoft SL.\n" +
        "Nuestro IBAN es ES91 2100 0418 4502 0005 1332 y NIF ESB12345678.\n" +
        "Contáctame al +34 612 345 678 o en carlos.garcia@innovasoft.es.\n" +
        "Dirección: Calle Mayor 15, Madrid.",
      buildSampleAiReply: (byType) => {
        const person = byType.PERSON?.[0] || "[PERSON_1]";
        const company = byType.COMPANY?.[0] || "[COMPANY_1]";
        const iban = byType.IBAN?.[0] || "[IBAN_1]";
        const email = byType.EMAIL?.[0] || "[EMAIL_1]";
        return (
          `Hola ${person},\n\n` +
          `He revisado la propuesta de ${company} (IBAN ${iban}).\n` +
          `Se envió una confirmación a ${email}.`
        );
      }
    },
    it: {
      title: "Dimostrazione interattiva dal vivo",
      subtitle: "Modifica il testo, attiva/disattiva entità o testa il ripristino della risposta IA",
      badgeEngine: "Simulatore JS nel browser • L'app Windows usa spaCy + Presidio NLP",
      step1: "1. Testo originale (Riservato)",
      step2: "2. Anonimizzato (Inviato all'IA)",
      step3a: "3. Risposta grezza dell'IA (con tag)",
      step3b: "4. Risposta ripristinata (Finale)",
      resetBtn: "Carica esempio",
      clearBtn: "Cancella",
      copyAnon: "Copia",
      copied: "Copiato!",
      vaultLabel: "Entità rilevate (clicca per attivare/disattivare):",
      noEntities: "Nessuna entità rilevata. Modifica il testo o aggiungi una parola personalizzata.",
      customPlaceholder: "Parola riservata (es. Progetto Orion)...",
      addBtn: "+ Nascondi",
      simulateAiBtn: "Simula risposta IA",
      sampleInput:
        "Buongiorno, sono Marco Rossi di AlfaTech Srl.\n" +
        "Il nostro IBAN è IT60 X054 2811 1010 0000 0123 456 e P.IVA IT12345678901.\n" +
        "Contattami al +39 340 123 4567 o a marco.rossi@alfatech.it.\n" +
        "Indirizzo: Via Roma 24, Milano.",
      buildSampleAiReply: (byType) => {
        const person = byType.PERSON?.[0] || "[PERSON_1]";
        const company = byType.COMPANY?.[0] || "[COMPANY_1]";
        const iban = byType.IBAN?.[0] || "[IBAN_1]";
        const email = byType.EMAIL?.[0] || "[EMAIL_1]";
        return (
          `Buongiorno ${person},\n\n` +
          `Ho esaminato i dati di ${company} (IBAN ${iban}).\n` +
          `Una conferma è stata inviata a ${email}.`
        );
      }
    }
  };

  const TYPE_STYLES = {
    PERSON: { badge: "bg-blue-500/15 text-blue-300 border-blue-500/30", tag: "bg-blue-900/50 text-blue-200 border-blue-700/60" },
    COMPANY: { badge: "bg-amber-500/15 text-amber-300 border-amber-500/30", tag: "bg-amber-900/50 text-amber-200 border-amber-700/60" },
    SIRET: { badge: "bg-teal-500/15 text-teal-300 border-teal-500/30", tag: "bg-teal-900/50 text-teal-200 border-teal-700/60" },
    IBAN: { badge: "bg-teal-500/15 text-teal-300 border-teal-500/30", tag: "bg-teal-900/50 text-teal-200 border-teal-700/60" },
    NIR: { badge: "bg-teal-500/15 text-teal-300 border-teal-500/30", tag: "bg-teal-900/50 text-teal-200 border-teal-700/60" },
    TVA: { badge: "bg-teal-500/15 text-teal-300 border-teal-500/30", tag: "bg-teal-900/50 text-teal-200 border-teal-700/60" },
    EMAIL: { badge: "bg-purple-500/15 text-purple-300 border-purple-500/30", tag: "bg-purple-900/50 text-purple-200 border-purple-700/60" },
    PHONE: { badge: "bg-pink-500/15 text-pink-300 border-pink-500/30", tag: "bg-pink-900/50 text-pink-200 border-pink-700/60" },
    ADDRESS: { badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30", tag: "bg-emerald-900/50 text-emerald-200 border-emerald-700/60" },
    CUSTOM: { badge: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30", tag: "bg-cyan-900/50 text-cyan-200 border-cyan-700/60" }
  };

  const STOP_CAP_WORDS = new Set([
    "Bonjour", "Salut", "Merci", "Cordialement", "Notre", "Votre", "Mon", "Ma", "Mes",
    "Vous", "Nous", "Ils", "Elles", "Adresse", "Projet", "Contactez", "Objet", "Suite",
    "Hello", "Dear", "Please", "Thanks", "Best", "Regards", "Our", "Your", "Office",
    "Secret", "Company", "Project", "Hallo", "Sehr", "Bitte", "Danke", "Unsere",
    "Adresse", "Erreichbar", "Hola", "Estimado", "Gracias", "Nuestro", "Dirección",
    "Ciao", "Buongiorno", "Gentile", "Grazie", "Nostro", "Indirizzo", "Contattami",
    "ChatGPT", "Claude", "Gemini", "SIRET", "SIREN", "IBAN", "GDPR", "RGPD", "DSGVO",
    "London", "Paris", "Berlin", "Madrid", "Milano", "Rome", "Lyon", "Marseille"
  ]);

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function detectEntities(text, customEntities) {
    const spans = [];

    const addMatches = (regex, type, priority, transform) => {
      let m;
      while ((m = regex.exec(text)) !== null) {
        let val = transform ? transform(m) : m[0];
        if (!val) continue;
        const start = m.index + m[0].indexOf(val);
        const end = start + val.length;
        spans.push({ start, end, text: val, type, priority });
      }
    };

    // Custom entities have highest priority
    customEntities.forEach((ce) => {
      if (!ce.text.trim()) return;
      const re = new RegExp(escapeRegex(ce.text.trim()), "gi");
      addMatches(re, ce.type || "CUSTOM", 100);
    });

    // Structured patterns
    addMatches(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "EMAIL", 95);
    addMatches(/\b[A-Z]{2}\d{2}(?:\s?[A-Z0-9]{4}){2,7}(?:\s?[A-Z0-9]{1,4})?\b/g, "IBAN", 92, (m) => {
      const compact = m[0].replace(/\s+/g, "");
      return compact.length >= 15 ? m[0] : null;
    });
    addMatches(/\b(?:FR|DE|GB|ES|IT|NL|BE)\s?[0-9A-Z]{2}\s?[0-9]{7,11}\b/gi, "TVA", 90);
    addMatches(/\b\d{3}[\s.]?\d{3}[\s.]?\d{3}[\s.]?\d{5}\b/g, "SIRET", 89);
    addMatches(/\b[12]\s?\d{2}\s?(?:0[1-9]|1[0-2]|2[0-9])\s?(?:0[1-9]|[1-8]\d|9[0-9]|2[ABab])\s?\d{3}\s?\d{3}(?:\s?\d{2})?\b/g, "NIR", 88);
    addMatches(/(?:(?:\+|00)\d{1,3}[\s.-]?|\b0[1-9][\s.-]?)(?:\(0\)\s?)?(?:\d[\s.-]?){7,11}\d\b/g, "PHONE", 85);

    // Street addresses & postal code cities
    addMatches(/\b\d{1,4}(?:[,\s]+(?:bis|ter))?[\s,]+(?:rue|avenue|av\.|boulevard|bd|bvd|chemin|allée|impasse|route|place|quai|street|st|road|rd|drive|dr|way|strasse|straße|calle|via)\s+[A-Za-zÀ-ÿ0-9\s'-]{3,35}(?=[\n.,;]|$)/gi, "ADDRESS", 82);
    addMatches(/\b\d{1,5}\s+[A-ZÀ-Ÿ][a-zA-ZÀ-ÿ0-9'-]+(?:\s+[A-ZÀ-Ÿ][a-zA-ZÀ-ÿ0-9'-]+){0,2}\s+(?:Street|St\.?|Avenue|Ave\.?|Road|Rd\.?|Boulevard|Blvd\.?|Drive|Dr\.?|Lane|Ln\.?|Way|Terrace)\b/g, "ADDRESS", 82);
    addMatches(/\b(?:Calle|Via|Viale|Corso|Piazza)\s+[A-ZÀ-Ÿa-zà-ÿ0-9\s'-]{2,30}\s+\d{1,4}[a-z]?\b/gi, "ADDRESS", 82);
    addMatches(/\b[A-ZÀ-Ÿ][a-zà-ÿ'-]+(?:strasse|straße|platz|weg|allee)\s+\d{1,4}[a-z]?\b/gi, "ADDRESS", 82);
    addMatches(/\b(?:0[1-9]|[1-8]\d|9[0-8])\d{3}\s+[A-ZÀ-Ÿ][a-zà-ÿA-ZÀ-Ÿ\s'-]{2,25}\b/g, "ADDRESS", 80);

    // Companies with common suffixes
    addMatches(/\b(?:[A-ZÀ-Ÿ][A-Za-zÀ-ÿ0-9&'-]*\s+){1,3}(?:SASU|SAS|SARL|EURL|SA|SNC|SCI|Ltd|LLC|Inc\.?|Corp\.?\s*Ltd|Corp\.?|PLC|GmbH|AG|KG|S\.?L\.?|S\.?r\.?l\.?|SpA)\b/g, "COMPANY", 84);

    // Person names with honorifics or two capitalized words
    addMatches(/\b(?:Monsieur|Madame|Mademoiselle|M\.|Mme|Mr\.?|Mrs\.?|Ms\.?|Dr\.?|Prof\.?|Herr|Frau|Sr\.?|Sra\.?|Sig\.?)\s+([A-ZÀ-Ÿ][a-zà-ÿ'-]+(?:\s+[A-ZÀ-Ÿ][a-zà-ÿ'-]+){0,2})\b/g, "PERSON", 78, (m) => m[1]);
    addMatches(/\b[A-ZÀ-Ÿ][a-zà-ÿ'-]{1,20}\s+[A-ZÀ-Ÿ][a-zà-ÿ'-]{1,20}\b/g, "PERSON", 70, (m) => {
      const parts = m[0].split(/\s+/);
      if (parts.some((p) => STOP_CAP_WORDS.has(p))) return null;
      return m[0];
    });

    // Resolve overlaps: higher priority, then longer match
    spans.sort((a, b) => b.priority - a.priority || (b.end - b.start) - (a.end - a.start));
    const accepted = [];
    for (const sp of spans) {
      const overlaps = accepted.some((acc) => !(sp.end <= acc.start || sp.start >= acc.end));
      if (!overlaps) accepted.push(sp);
    }
    accepted.sort((a, b) => a.start - b.start);

    // Deduplicate by lowercase text and assign placeholders
    const counters = {};
    const byKey = new Map();
    const list = [];
    for (const sp of accepted) {
      const key = sp.text.toLowerCase();
      if (!byKey.has(key)) {
        counters[sp.type] = (counters[sp.type] || 0) + 1;
        const placeholder = `[${sp.type}_${counters[sp.type]}]`;
        const item = {
          id: `${sp.type}_${counters[sp.type]}_${key}`,
          text: sp.text,
          type: sp.type,
          placeholder,
          isCustom: sp.priority === 100
        };
        byKey.set(key, item);
        list.push(item);
      }
    }
    return list;
  }

  function applyAnonymization(text, entities, disabledIds) {
    const active = entities
      .filter((e) => !disabledIds.has(e.id))
      .sort((a, b) => b.text.length - a.text.length);

    if (active.length === 0) return escapeHtml(text).replace(/\n/g, "<br>");

    // Tokenize with single-pass combined regex to avoid double replacement
    const pattern = active.map((e) => escapeRegex(e.text)).join("|");
    const re = new RegExp(`(${pattern})`, "gi");
    const lookup = new Map(active.map((e) => [e.text.toLowerCase(), e]));

    let result = "";
    let lastIndex = 0;
    let m;
    while ((m = re.exec(text)) !== null) {
      result += escapeHtml(text.slice(lastIndex, m.index));
      const ent = lookup.get(m[0].toLowerCase());
      if (ent) {
        const cls = (TYPE_STYLES[ent.type] || TYPE_STYLES.CUSTOM).tag;
        result += `<span class="${cls} border px-1 py-0.5 rounded font-bold">${escapeHtml(ent.placeholder)}</span>`;
      } else {
        result += escapeHtml(m[0]);
      }
      lastIndex = m.index + m[0].length;
    }
    result += escapeHtml(text.slice(lastIndex));
    return result.replace(/\n/g, "<br>");
  }

  function getPlainAnonymized(text, entities, disabledIds) {
    const active = entities
      .filter((e) => !disabledIds.has(e.id))
      .sort((a, b) => b.text.length - a.text.length);
    if (active.length === 0) return text;
    const pattern = active.map((e) => escapeRegex(e.text)).join("|");
    const re = new RegExp(`(${pattern})`, "gi");
    const lookup = new Map(active.map((e) => [e.text.toLowerCase(), e]));
    return text.replace(re, (match) => lookup.get(match.toLowerCase())?.placeholder || match);
  }

  function applyDeanonymization(aiText, entities, disabledIds) {
    const active = entities.filter((e) => !disabledIds.has(e.id));
    if (active.length === 0) return escapeHtml(aiText).replace(/\n/g, "<br>");

    const sorted = [...active].sort((a, b) => b.placeholder.length - a.placeholder.length);
    const pattern = sorted.map((e) => escapeRegex(e.placeholder)).join("|");
    const re = new RegExp(`(${pattern})`, "g");
    const lookup = new Map(sorted.map((e) => [e.placeholder, e]));

    let result = "";
    let lastIndex = 0;
    let m;
    while ((m = re.exec(aiText)) !== null) {
      result += escapeHtml(aiText.slice(lastIndex, m.index));
      const ent = lookup.get(m[0]);
      if (ent) {
        result += `<span class="text-white font-semibold underline decoration-cyan-400 decoration-2 underline-offset-2 bg-cyan-500/15 px-1 rounded">${escapeHtml(ent.text)}</span>`;
      } else {
        result += escapeHtml(m[0]);
      }
      lastIndex = m.index + m[0].length;
    }
    result += escapeHtml(aiText.slice(lastIndex));
    return result.replace(/\n/g, "<br>");
  }

  function initDemo() {
    const container = document.getElementById("privacyshield-demo");
    if (!container) return;

    const lang = container.getAttribute("data-lang") || "en";
    const t = I18N[lang] || I18N.en;

    let customEntities = [];
    const disabledIds = new Set();
    let aiEditedManually = false;

    container.innerHTML = `
      <div class="p-5 sm:p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-2xl space-y-5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-wand-magic-sparkles text-cyan-400"></i>
            <div>
              <h2 class="font-bold text-white text-base leading-tight">${escapeHtml(t.title)}</h2>
              <p class="text-xs text-slate-400">${escapeHtml(t.subtitle)}</p>
            </div>
          </div>
          <span class="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-slate-950 border border-slate-800 text-slate-400 mono self-start sm:self-auto">
            <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            ${escapeHtml(t.badgeEngine)}
          </span>
        </div>

        <!-- Step 1 & 2 -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <!-- Step 1 -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-cyan-400">1</span>
                ${escapeHtml(t.step1)}
              </div>
              <div class="flex items-center gap-2">
                <button type="button" id="ps-reset-btn" class="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer">${escapeHtml(t.resetBtn)}</button>
                <button type="button" id="ps-clear-btn" class="text-[11px] px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition cursor-pointer">${escapeHtml(t.clearBtn)}</button>
              </div>
            </div>
            <textarea id="ps-input" rows="5" spellcheck="false"
              class="w-full p-3.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-cyan-500 focus:outline-none text-xs mono text-slate-200 leading-relaxed resize-y"></textarea>
          </div>

          <!-- Step 2 -->
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-emerald-950 flex items-center justify-center text-[10px] text-emerald-400">2</span>
                ${escapeHtml(t.step2)}
              </div>
              <button type="button" id="ps-copy-anon" class="text-[11px] px-2.5 py-0.5 rounded bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-800/60 text-emerald-300 transition cursor-pointer flex items-center gap-1">
                <i class="fa-regular fa-copy"></i> <span>${escapeHtml(t.copyAnon)}</span>
              </button>
            </div>
            <div id="ps-anon-output"
              class="p-3.5 rounded-xl bg-slate-950 border border-emerald-900/50 text-xs mono text-emerald-200/90 min-h-[126px] max-h-44 overflow-y-auto leading-relaxed"></div>
          </div>
        </div>

        <!-- Entity Vault & Custom Add -->
        <div class="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span class="text-xs font-medium text-slate-300">${escapeHtml(t.vaultLabel)}</span>
            <form id="ps-custom-form" class="flex items-center gap-2">
              <input id="ps-custom-input" type="text" placeholder="${escapeHtml(t.customPlaceholder)}"
                class="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 focus:border-cyan-500 focus:outline-none text-xs text-slate-200 w-48 sm:w-56" />
              <button type="submit"
                class="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold transition cursor-pointer whitespace-nowrap">${escapeHtml(t.addBtn)}</button>
            </form>
          </div>
          <div id="ps-vault" class="flex flex-wrap gap-2"></div>
        </div>

        <!-- Step 3: AI Reply & Restoration -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-purple-950 flex items-center justify-center text-[10px] text-purple-300">3</span>
                ${escapeHtml(t.step3a)}
              </div>
              <button type="button" id="ps-sim-ai" class="text-[11px] px-2.5 py-0.5 rounded bg-purple-950/70 hover:bg-purple-900 border border-purple-800/60 text-purple-300 transition cursor-pointer">
                <i class="fa-solid fa-robot mr-1"></i>${escapeHtml(t.simulateAiBtn)}
              </button>
            </div>
            <textarea id="ps-ai-input" rows="4" spellcheck="false"
              class="w-full p-3.5 rounded-xl bg-slate-950 border border-purple-900/50 focus:border-purple-500 focus:outline-none text-xs mono text-purple-200/90 leading-relaxed resize-y"></textarea>
          </div>

          <div class="space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
                <span class="w-5 h-5 rounded-full bg-cyan-950 flex items-center justify-center text-[10px] text-cyan-400">4</span>
                ${escapeHtml(t.step3b)}
              </div>
            </div>
            <div id="ps-restored-output"
              class="p-3.5 rounded-xl bg-slate-950 border border-cyan-900/50 text-xs mono text-cyan-100 min-h-[106px] max-h-40 overflow-y-auto leading-relaxed"></div>
          </div>
        </div>
      </div>
    `;

    const inputEl = container.querySelector("#ps-input");
    const anonOutputEl = container.querySelector("#ps-anon-output");
    const vaultEl = container.querySelector("#ps-vault");
    const aiInputEl = container.querySelector("#ps-ai-input");
    const restoredOutputEl = container.querySelector("#ps-restored-output");
    const customForm = container.querySelector("#ps-custom-form");
    const customInput = container.querySelector("#ps-custom-input");
    const resetBtn = container.querySelector("#ps-reset-btn");
    const clearBtn = container.querySelector("#ps-clear-btn");
    const simAiBtn = container.querySelector("#ps-sim-ai");
    const copyAnonBtn = container.querySelector("#ps-copy-anon");

    function buildByType(entities) {
      const byType = {};
      entities
        .filter((e) => !disabledIds.has(e.id))
        .forEach((e) => {
          if (!byType[e.type]) byType[e.type] = [];
          byType[e.type].push(e.placeholder);
        });
      return byType;
    }

    function render(forceAiSync = false) {
      const text = inputEl.value;
      const entities = detectEntities(text, customEntities);

      anonOutputEl.innerHTML = applyAnonymization(text, entities, disabledIds);

      if (!aiEditedManually || forceAiSync) {
        aiInputEl.value = t.buildSampleAiReply(buildByType(entities));
      }
      restoredOutputEl.innerHTML = applyDeanonymization(aiInputEl.value, entities, disabledIds);

      if (entities.length === 0) {
        vaultEl.innerHTML = `<span class="text-xs text-slate-500 italic">${escapeHtml(t.noEntities)}</span>`;
      } else {
        vaultEl.innerHTML = "";
        entities.forEach((ent) => {
          const isDisabled = disabledIds.has(ent.id);
          const style = (TYPE_STYLES[ent.type] || TYPE_STYLES.CUSTOM).badge;
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] mono transition cursor-pointer ${
            isDisabled
              ? "bg-slate-900 border-slate-800 text-slate-500 line-through opacity-60"
              : style
          }`;
          btn.innerHTML = `<span>${escapeHtml(ent.text)}</span><span class="opacity-60">→</span><span class="font-bold">${escapeHtml(ent.placeholder)}</span>`;
          btn.addEventListener("click", () => {
            if (disabledIds.has(ent.id)) disabledIds.delete(ent.id);
            else disabledIds.add(ent.id);
            render(false);
          });
          vaultEl.appendChild(btn);
        });
      }
    }

    inputEl.value = t.sampleInput;
    customEntities = (lang === "fr" || lang === "en") ? [{ text: "Orion", type: "CUSTOM" }] : [];
    render(true);

    inputEl.addEventListener("input", () => render(false));
    aiInputEl.addEventListener("input", () => {
      aiEditedManually = true;
      const entities = detectEntities(inputEl.value, customEntities);
      restoredOutputEl.innerHTML = applyDeanonymization(aiInputEl.value, entities, disabledIds);
    });

    customForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = customInput.value.trim();
      if (!val) return;
      if (!inputEl.value.toLowerCase().includes(val.toLowerCase())) {
        inputEl.value = inputEl.value.trim() ? `${inputEl.value.trim()}\n${val}` : val;
      }
      if (!customEntities.some((c) => c.text.toLowerCase() === val.toLowerCase())) {
        customEntities.push({ text: val, type: "CUSTOM" });
      }
      customInput.value = "";
      render(false);
    });

    resetBtn.addEventListener("click", () => {
      disabledIds.clear();
      customEntities = (lang === "fr" || lang === "en") ? [{ text: "Orion", type: "CUSTOM" }] : [];
      inputEl.value = t.sampleInput;
      aiEditedManually = false;
      render(true);
    });

    clearBtn.addEventListener("click", () => {
      disabledIds.clear();
      customEntities = [];
      inputEl.value = "";
      aiEditedManually = true;
      aiInputEl.value = "";
      render(false);
    });

    simAiBtn.addEventListener("click", () => {
      aiEditedManually = false;
      render(true);
    });

    copyAnonBtn.addEventListener("click", async () => {
      const entities = detectEntities(inputEl.value, customEntities);
      const plain = getPlainAnonymized(inputEl.value, entities, disabledIds);
      try {
        await navigator.clipboard.writeText(plain);
        const span = copyAnonBtn.querySelector("span");
        const prev = span.textContent;
        span.textContent = t.copied;
        setTimeout(() => { span.textContent = prev; }, 1500);
      } catch (e) {}
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDemo);
  } else {
    initDemo();
  }
})();
