/* MathFacile Collège — app.js v9 */
(function () {
  'use strict';

  var view = document.getElementById('view');
  var actScreen = document.getElementById('activation');
  var appScreen = document.getElementById('app');
  var deferredPrompt = null;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var numIn = function (s) { var m = String(s).match(/-?\d+(?:[.,]\d+)?/); return m ? Number(m[0].replace(',', '.')) : NaN; };

  var CLASS_LABELS = {
    '1ere': '1ère', 'tleab': 'Terminale A · B', 'tlecd': 'Terminale C · D', 'tleef': 'Terminale E · F',
    'tec-elec': 'Électricité', 'tec-meca': 'Mécanique', 'tec-btp': 'Bâtiment (BTP)',
    'tec-froid': 'Froid & Climatisation', 'tec-soudure': 'Soudure', 'tec-couture': 'Couture', 'tec-compta': 'Comptabilité'
  };
  function classeLabel(c) { return CLASS_LABELS[c] || c; }
  function chapitreLabel(classe, chap) {
    var def = ENGINE[classe + '|' + chap];
    return def ? def.titre : chap;
  }

  /* ---------- Progression ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function progress() {
    try { return JSON.parse(lsGet('mf_progress') || '{}'); }
    catch (e) { return {}; }
  }
  function bumpProgress(key, ok) {
    var p = progress();
    if (!p[key]) p[key] = { ok: 0, fail: 0, last: 0 };
    p[key][ok ? 'ok' : 'fail']++;
    p[key].last = Date.now();
    lsSet('mf_progress', JSON.stringify(p));
  }

  /* ---------- Installation PWA ---------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
  });

  window.installNow = function () {
    var msg = document.getElementById('install-msg');
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function (choice) {
        if (msg) msg.textContent = choice.outcome === 'accepted' ? 'Installation lancée ✓ — regarde ton écran d\'accueil.' : 'Installation annulée.';
        deferredPrompt = null;
      });
    } else if (msg) {
      msg.textContent = /iphone|ipad|ipod/i.test(navigator.userAgent)
        ? 'Sur iPhone : bouton Partager (en bas) → « Sur l\'écran d\'accueil » → Ajouter. C\'est la seule méthode autorisée par Apple.'
        : 'Le navigateur n\'a pas encore proposé l\'installation. Ouvrez le menu du navigateur (⋮) → « Installer l\'application ».';
    }
  };

  /* ---------- Activation ---------- */
  window.doActivate = function () {
    try {
      var name = document.getElementById('act-name').value.trim();
      var key = document.getElementById('act-key').value.trim().toUpperCase();
      var err = document.getElementById('act-error');
      if (!name || !key) { err.textContent = 'Remplis ton nom et ta clé.'; return; }
      var r = LICENSE.activate(name, key);
      if (r !== true) { err.textContent = 'Nom ou clé incorrect. La clé doit correspondre exactement à ton nom.'; return; }
      err.textContent = '';
      enterApp();
    } catch (e) {
      document.getElementById('act-error').textContent = 'Erreur technique : ' + e.message;
    }
  };

  function enterApp() {
    actScreen.hidden = true;
    appScreen.hidden = false;
    document.getElementById('whoami').textContent = '— ' + LICENSE.current().name;
    route();
  }

  function logout() {
    if (!confirm('Désactiver cette copie ? Tu pourras la réactiver avec la même clé sur un autre appareil.')) return;
    LICENSE.deactivate();
    location.reload();
  }
  window.logout = logout;

  /* ---------- Accueil ---------- */
  function vueHome() {
    var h = '<h2>Choisis ta classe ou ta filière</h2>';
    Object.keys(CLASSES).forEach(function (c) {
      var chs = CLASSES[c];
      var p = progress();
      var okTotal = 0;
      chs.forEach(function (ch) { if (p[c + '|' + ch]) okTotal += p[c + '|' + ch].ok; });
      h += '<div class="classe"><div class="classe-head">' + esc(classeLabel(c))
        + (okTotal ? '<span class="badge ok">' + okTotal + ' ✓</span>' : '')
        + '</div><div class="chapters">';
      chs.forEach(function (ch) {
        var pr = p[c + '|' + ch];
        var badge = pr && pr.ok > 0 ? '<span class="badge ok">' + pr.ok + ' ✓</span>' : '';
        h += '<a class="chapter" href="#/' + c + '/' + ch + '"><span>' + esc(chapitreLabel(c, ch)) + '</span>' + badge + '</a>';
      });
      h += '</div></div>';
    });
    view.innerHTML = h;
  }

  /* ---------- Exercice ---------- */
  function vueExo(classe, chap) {
    var def = ENGINE[classe + '|' + chap];
    if (!def) { view.innerHTML = '<p>Chapitre inconnu.</p>'; return; }
    var data;
    try { data = exo(classe + '|' + chap); }
    catch (e) { view.innerHTML = '<p>Erreur : ' + esc(e.message) + '</p>'; return; }
    window._mfCurrentQ = data.q;
    var geoChaps = ['geometrie', 'angles', 'pythagore', 'thales', 'trigonometrie'];
    var figBtn = geoChaps.indexOf(chap) >= 0 ? '<button class="btn btn-ghost" onclick="genFigure()">📐 Figure (IA)</button>' : '';
    view.innerHTML =
      '<a class="back" href="#/">&larr; Retour</a>' +
      '<h2>' + esc(def.titre) + '</h2>' +
      '<div class="exo-card">' +
      '<div class="exo-q">' + data.q + '</div>' +
      '<div class="exo-actions">' +
      '<input id="rep" placeholder="Ta réponse" autocomplete="off">' +
      '<button class="btn btn-primary" onclick="checkRep()">Vérifier</button>' +
      '<button class="btn btn-ghost" onclick="showSteps()">Voir la démarche</button>' +
      figBtn +
      '</div>' +
      '<p id="verdict"></p>' +
      '<div id="fig-box"></div>' +
      '<div id="steps"></div>' +
      '<button class="btn btn-ghost" onclick="newExo(\'' + classe + '\',\'' + chap + '\')">Autre exercice</button>' +
      '</div>';

    var step = 0;
    window.showSteps = function () {
      if (step === 0) document.getElementById('steps').innerHTML = '<h3>Démarche</h3>';
      if (step < data.steps.length) {
        var d = document.createElement('div');
        d.className = 'step';
        d.innerHTML = '<b>Étape ' + (step + 1) + '</b>' + data.steps[step];
        document.getElementById('steps').appendChild(d);
        step++;
      } else {
        var f = document.createElement('div');
        f.className = 'step final';
        f.innerHTML = '<b>Résultat :</b> ' + data.answer;
        document.getElementById('steps').appendChild(f);
      }
    };
    window.checkRep = function () {
      var ok = data.check(document.getElementById('rep').value);
      bumpProgress(classe + '|' + chap, ok);
      var v = document.getElementById('verdict');
      v.textContent = ok ? 'Bravo, c\'est correct !' : 'Ce n\'est pas ça — regarde la démarche.';
      v.className = ok ? 'verdict ok' : 'verdict ko';
      if (!ok) showSteps();
    };
    window.newExo = function () { vueExo(classe, chap); };
  }

  /* ---------- Progression (tableau de bord) ---------- */
  function vueProgress() {
    var p = progress();
    var keys = Object.keys(p);
    var totOk = 0, totFail = 0;
    keys.forEach(function (k) { totOk += p[k].ok; totFail += p[k].fail; });
    var h = '<h2>Ma progression</h2>';
    if (!keys.length) { h += '<p>Aucun exercice encore résolu. Commence par les exercices !</p>'; view.innerHTML = h; return; }
    var prec = totOk + totFail ? Math.round(totOk / (totOk + totFail) * 100) : 0;

    var lastK = null, lastT = 0;
    keys.forEach(function (k) { if (p[k].last && p[k].last > lastT) { lastT = p[k].last; lastK = k; } });

    h += '<div class="stat-row">'
      + '<div class="stat"><b>' + totOk + '</b><span>exercices réussis</span></div>'
      + '<div class="stat"><b>' + prec + ' %</b><span>de réussite</span></div>'
      + (lastK ? '<a class="stat resume" href="#/' + lastK.replace('|', '/') + '"><b>Reprendre ▸</b><span>' + esc(chapitreLabel(lastK.split('|')[0], lastK.split('|')[1])) + '</span></a>' : '')
      + '</div>';

    Object.keys(CLASSES).forEach(function (c) {
      var chs = CLASSES[c], act = 0, okc = 0;
      chs.forEach(function (ch) { var pr = p[c + '|' + ch]; if (pr && (pr.ok || pr.fail)) { act++; okc += pr.ok; } });
      if (!act) return;
      var pct = Math.round(act / chs.length * 100);
      h += '<div class="classe"><div class="classe-head">' + esc(classeLabel(c)) + '<span class="badge">' + act + '/' + chs.length + ' chapitres · ' + okc + ' ✓</span></div>'
        + '<div class="pbar"><div class="pfill" style="width:' + pct + '%"></div></div>'
        + '<div class="chapters" style="margin-top:10px">';
      chs.forEach(function (ch) {
        var pr = p[c + '|' + ch];
        if (!pr || (!pr.ok && !pr.fail)) return;
        var pctCh = Math.round(pr.ok / (pr.ok + pr.fail) * 100);
        h += '<a class="chapter" href="#/' + c + '/' + ch + '"><span>' + esc(chapitreLabel(c, ch)) + '</span><span class="badge ' + (pctCh >= 70 ? 'ok' : '') + '">' + pr.ok + '✓ ' + pr.fail + '✗ · ' + pctCh + '%</span></a>';
      });
      h += '</div></div>';
    });
    view.innerHTML = h;
  }

  /* ---------- Scanner ---------- */
  function vueScanner() {
    view.innerHTML = '<h2>Mode Épreuve Pro</h2>' +
      '<div class="exo-card">' +
      '<p class="muted">Photographie une <b>épreuve d\'examen complète</b> — toutes matières (maths, physique, français, anglais, philosophie…), une page à la fois. Chaque page corrigée s\'ajoute au même document ; bouton « 🗑 Nouvelle épreuve » pour recommencer. Le moteur local répond instantanément, puis les <b>agents IA</b> corrigent tout, question par question, avec vérification.</p>' +
      '<div class="exo-actions">' +
      '<label class="btn btn-primary scan-btn">📷 Prendre une photo<input id="photo" type="file" accept="image/*" capture="environment" hidden onchange="handlePhoto(this)"></label>' +
      '<label class="btn btn-ghost scan-btn">Galerie<input id="photo2" type="file" accept="image/*" hidden onchange="handlePhoto(this)"></label>' +
      '</div>' +
      '<p id="scan-status" class="muted"></p>' +
      '<img id="scan-preview" hidden>' +
      '<div id="scan-results"></div>' +
      '<div id="ai-status" class="agents"></div>' +
      '<div id="ai-results"></div>' +
      '<details id="ai-setup" class="ai-setup">' +
      '<summary>🤖 Configuration des agents IA (une seule fois)</summary>' +
      '<p class="muted">Les agents IA lisent et corrigent <b>n\'importe quel exercice, même rédigé</b>. Clé gratuite : <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com → Get API key</a></p>' +
      '<select id="ai-provider"><option value="gemini">Google Gemini — clé gratuite (recommandé)</option><option value="claude">Claude (Anthropic) — clé payante</option><option value="mistral">Mistral — clé payante</option></select>' +
      '<input id="ai-key" placeholder="Colle ta clé API ici" autocomplete="off">' +
      '<button class="btn btn-ghost" onclick="saveAiKey()">Enregistrer la clé</button>' +
      '<p id="ai-key-status" class="muted"></p>' +
      '</details>' +
      '</div>';
    var prov = lsGet('mf_ai_provider');
    if (prov) document.getElementById('ai-provider').value = prov;
    if (lsGet('mf_ai_key')) {
      document.getElementById('ai-key-status').textContent = 'Clé enregistrée ✓ — les agents IA sont prêts.';
    }
  }

  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = res;
      s.onerror = function () { rej(new Error('Impossible de charger le module de lecture (internet requis).')); };
      document.head.appendChild(s);
    });
  }

  window.saveAiKey = function () {
    var k = document.getElementById('ai-key').value.trim();
    var st = document.getElementById('ai-key-status');
    if (!k) { st.textContent = 'Colle d\'abord ta clé.'; return; }
    lsSet('mf_ai_key', k);
    lsSet('mf_ai_provider', document.getElementById('ai-provider').value);
    document.getElementById('ai-key').value = '';
    st.textContent = 'Clé enregistrée ✓ — les agents IA sont prêts.';
  };

  var AI_PROMPT = 'Tu es un correcteur d\'examens professionnel (Bénin et Afrique francophone : BEPC, BAC, CEP, concours, écoles techniques — toutes matières : mathématiques, physique-chimie, SVT, français, anglais, histoire-géographie, philosophie, informatique, comptabilité, mécanique, électricité...). Voici la photo d\'une page d\'épreuve d\'examen ou d\'exercices. Résous TOUT, de A à Z, question par question. Réponds UNIQUEMENT avec un JSON valide, sans aucun texte autour, au format exact :\n{"matiere":"matière détectée","niveau":"niveau détecté","exercices":[{"titre":"Exercice 1","questions":[{"enonce":"question complète reformulée","etapes":["étape 1","étape 2"],"reponse":"réponse finale avec unité","verification":"calcul ou argument de contrôle"}]}]}\nPour les questions de rédaction (français, anglais, philosophie, dissertation...), donne un corrigé modèle complet et bien rédigé dans "reponse" et mets les points clés dans "etapes". Si une partie de la photo est illisible, mets "enonce":"(illisible)" et continue. Français simple, rigoureux, niveau de l\'épreuve.';

  function aiStatus(txt) {
    var box = document.getElementById('ai-status');
    if (box) box.innerHTML = '<div class="agent-line">🤖 ' + esc(txt) + '</div>';
  }

  function parseJsonLoose(txt) {
    var t = String(txt).replace(/```json|```/g, '').trim();
    var i = t.indexOf('{'), j = t.lastIndexOf('}');
    if (i < 0 || j < 0) return null;
    try { return JSON.parse(t.slice(i, j + 1)); } catch (e) { return null; }
  }

  var mfExam = { pages: [], matiere: null, niveau: null };

  window.newExam = function () {
    mfExam.pages = [];
    mfExam.matiere = null;
    mfExam.niveau = null;
    ['ai-results', 'scan-results', 'ai-status'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '';
    });
    var st = document.getElementById('scan-status');
    if (st) st.textContent = 'Nouvelle épreuve — prends la 1ʳᵉ page en photo.';
    window._mfPhoto = null;
  };

  function renderAiExercises(data, box) {
    var j = data && data.exercices ? data : { exercices: data };
    if (j.matiere) mfExam.matiere = j.matiere;
    if (j.niveau) mfExam.niveau = j.niveau;
    mfExam.pages.push({ exercices: j.exercices || [] });
    renderExamDocument(box);
  }

  function renderExamDocument(box) {
    var name = (window.LICENSE && LICENSE.current() && LICENSE.current().name) || 'élève';
    var html = '<div class="exam-head"><div><b>📄 Épreuve corrigée</b> — ' + esc(mfExam.matiere || 'matière détectée')
      + (mfExam.niveau ? ' · ' + esc(mfExam.niveau) : '') + ' · ' + mfExam.pages.length + ' page(s)</div>'
      + '<button class="btn btn-ghost" onclick="newExam()">🗑 Nouvelle épreuve</button></div>';
    mfExam.pages.forEach(function (page, pi) {
      html += '<div class="exam-page"><div class="exam-page-title">Page ' + (pi + 1) + '</div>';
      (page.exercices || []).forEach(function (ex, ei) {
        html += '<div class="step ai-card"><b>' + esc(ex.titre || ('Exercice ' + (ei + 1))) + '</b>';
        var qs = (ex.questions && ex.questions.length) ? ex.questions
          : [{ enonce: ex.enonce, etapes: ex.etapes, reponse: ex.reponse, verification: ex.verification }];
        qs.forEach(function (q, qi) {
          var local = SOLVER.solve(q.enonce || '');
          var verified = '';
          if (local.length && q.reponse) {
            var a1 = numIn(local[0].answer), a2 = numIn(q.reponse);
            verified = (!isNaN(a1) && !isNaN(a2)) ? (Math.abs(a1 - a2) < 0.01 ? '<span class="badge ok">✓ vérifié par le moteur local</span>' : '<span class="badge ko">⚠ moteur local : ' + esc(local[0].answer) + ' — à vérifier</span>') : '';
          }
          var sub = ex.questions && ex.questions.length;
          if (sub) html += '<div class="exam-q"><b>Question ' + (qi + 1) + '. ' + esc(q.enonce || '') + '</b>';
          (q.etapes || []).forEach(function (s, i2) { html += '<div><b>' + (i2 + 1) + '.</b> ' + esc(s) + '</div>'; });
          html += '<div class="scan-answer">Réponse : ' + esc(q.reponse || '') + ' ' + verified + '</div>';
          if (q.verification) html += '<div class="ai-verify">✔ ' + esc(q.verification) + '</div>';
          if (sub) html += '</div>';
        });
        html += '<div class="watermark">🔒 Correction personnelle de ' + esc(name) + ' — MathFacile Pro</div></div>';
      });
      html += '</div>';
    });
    box.innerHTML = html;
  }

  function geminiTextModels(key) {
    return fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key))
      .then(function (r) { return r.json(); })
      .then(function (out) {
        var names = (out.models || [])
          .filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; })
          .map(function (m) { return String(m.name || '').replace('models/', ''); })
          .filter(function (n) { return n && !/embedding|aqa|imagen|veo|tts|image|native|thinking/i.test(n); });
        var flash = names.filter(function (n) { return /flash/i.test(n); });
        var rest = names.filter(function (n) { return flash.indexOf(n) < 0; });
        var list = flash.concat(rest).slice(0, 6);
        return list.length ? list : ['gemini-2.5-flash', 'gemini-2.0-flash'];
      })
      .catch(function () { return ['gemini-2.5-flash', 'gemini-2.0-flash']; });
  }

  function geminiImageModel(key) {
    return fetch('https://generativelanguage.googleapis.com/v1beta/models?key=' + encodeURIComponent(key))
      .then(function (r) { return r.json(); })
      .then(function (out) {
        var names = (out.models || [])
          .filter(function (m) { return (m.supportedGenerationMethods || []).indexOf('generateContent') >= 0; })
          .map(function (m) { return String(m.name || '').replace('models/', ''); })
          .filter(function (n) { return /image/i.test(n); });
        return names[0] || 'gemini-2.5-flash-image';
      })
      .catch(function () { return 'gemini-2.5-flash-image'; });
  }

  function callGeminiJson(dataUrl, key) {
    return geminiTextModels(key).then(function (models) {
      var i = 0;
      function attempt() {
        if (i >= models.length) throw new Error('aucun modèle Gemini accessible avec cette clé — vérifie la clé ou réessaie plus tard.');
        var m = models[i++];
        return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent?key=' + encodeURIComponent(key), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: AI_PROMPT }, { inline_data: { mime_type: dataUrl.slice(5, dataUrl.indexOf(';')), data: dataUrl.slice(dataUrl.indexOf(',') + 1) } }] }]
          })
        }).then(function (r) { return r.json(); }).then(function (out) {
          if (out.error && /no longer available|not found|not supported|does not exist/i.test(out.error.message || '')) return attempt();
          if (out.error) throw new Error(out.error.message || 'erreur Gemini');
          var parts = out && out.candidates && out.candidates[0] && out.candidates[0].content && out.candidates[0].content.parts;
          var txt = parts ? parts.map(function (p) { return p.text || ''; }).join('') : '';
          var j = parseJsonLoose(txt);
          if (!j || !j.exercices) throw new Error('réponse IA inexploitable — réessaie (quota gratuit peut-être atteint).');
          return j;
        });
      }
      return attempt();
    });
  }

  function claudeModels() {
    return ['claude-sonnet-4-5', 'claude-sonnet-4-20250514', 'claude-3-7-sonnet-latest', 'claude-3-5-sonnet-latest'];
  }

  function callClaudeJson(dataUrl, key) {
    var mime = dataUrl.slice(5, dataUrl.indexOf(';'));
    var b64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
    var models = claudeModels(), i = 0;
    function attempt() {
      if (i >= models.length) throw new Error('aucun modèle Claude accessible avec cette clé.');
      var m = models[i++];
      return fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': key,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({
          model: m,
          max_tokens: 2000,
          messages: [{ role: 'user', content: [
            { type: 'text', text: AI_PROMPT },
            { type: 'image', source: { type: 'base64', media_type: mime, data: b64 } }
          ] }]
        })
      }).then(function (r) { return r.json(); }).then(function (out) {
        if (out.error) {
          if (/not found|invalid model|does not exist/i.test(out.error.message || '')) return attempt();
          throw new Error(out.error.message || 'erreur Claude');
        }
        var txt = out && out.content ? out.content.map(function (p) { return p.text || ''; }).join('') : '';
        var j = parseJsonLoose(txt);
        if (!j || !j.exercices) throw new Error('réponse IA inexploitable — réessaie.');
        return j;
      });
    }
    return attempt();
  }

  function callMistralJson(dataUrl, key) {
    return fetch('https://api.mistral.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + key },
      body: JSON.stringify({
        model: 'pixtral-12b-2409', max_tokens: 2000,
        messages: [{ role: 'user', content: [{ type: 'text', text: AI_PROMPT }, { type: 'image_url', image_url: dataUrl }] }]
      })
    }).then(function (r) { return r.json(); }).then(function (out) {
      if (out.error || out.message) throw new Error((out.message || (out.error && out.error.message)) || 'erreur Mistral');
      var txt = out && out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content;
      var j = parseJsonLoose(txt);
      if (!j || !j.exercices) throw new Error('réponse IA inexploitable — réessaie.');
      return j;
    });
  }

  window.handlePhoto = function (input) {
    var file = input.files && input.files[0];
    if (!file) return;
    var status = document.getElementById('scan-status');
    var preview = document.getElementById('scan-preview');
    var results = document.getElementById('scan-results');
    var aiBox = document.getElementById('ai-results');
    document.getElementById('ai-status').innerHTML = '';
    window._mfPhoto = file;
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;

    /* 1. moteur local, instantané */
    status.textContent = 'Analyse locale instantanée…';
    loadTesseract().then(function () {
      return window.Tesseract.recognize(file, 'fra');
    }).then(function (out) {
      var found = SOLVER.solve(out.data.text || '');
      if (found.length) {
        status.textContent = found.length + ' résultat' + (found.length > 1 ? 's' : '') + ' du moteur local :';
        results.innerHTML = '<h3 class="scan-section">Résultat immédiat (moteur local)</h3>' + found.map(function (r) {
          return '<div class="step"><b>« ' + esc(r.input) + ' »</b>'
            + r.steps.map(function (s) { return '<div>' + esc(s) + '</div>'; }).join('')
            + '<div class="scan-answer">Réponse : ' + esc(r.answer) + '</div></div>';
        }).join('');
      } else {
        results.innerHTML = '<p class="muted">Le moteur local n\'a pas reconnu de calcul simple sur cette photo — les agents IA prennent le relais ci-dessous.</p>';
        status.textContent = '';
      }
      /* 2. agents IA automatiquement si clé configurée */
      if (lsGet('mf_ai_key') && navigator.onLine) {
        aiStatus('Agent 1/3 — lecture de l\'image…');
        var reader = new FileReader();
        reader.onload = function () {
          var dataUrl = reader.result;
          aiStatus('Agent 2/3 — résolution exercice par exercice…');
          var provider = lsGet('mf_ai_provider') || 'gemini';
          var call = provider === 'mistral' ? callMistralJson(dataUrl, lsGet('mf_ai_key'))
            : provider === 'claude' ? callClaudeJson(dataUrl, lsGet('mf_ai_key'))
            : callGeminiJson(dataUrl, lsGet('mf_ai_key'));
          Promise.resolve(call).then(function (data) {
            aiStatus('Agent 3/3 — vérification des réponses…');
            renderAiExercises(data, aiBox);
            document.getElementById('ai-status').innerHTML = '<div class="agent-line ok">✓ Page corrigée et ajoutée à l\'épreuve — ' + mfExam.pages.length + ' page(s) au total</div>';
          }).catch(function (e) {
            document.getElementById('ai-status').innerHTML = '<div class="agent-line ko">Erreur IA : ' + esc(e.message) + ' — réessaie, les pages déjà corrigées sont conservées.</div>';
          });
        };
        reader.readAsDataURL(file);
      }
    }).catch(function (e) {
      status.textContent = e.message;
    });
  };

  /* ---------- Figures IA ---------- */
  window.genFigure = function () {
    var key = lsGet('mf_ai_key');
    var provider = lsGet('mf_ai_provider') || 'gemini';
    var box = document.getElementById('fig-box');
    if (!key) { box.innerHTML = '<p class="muted">Configure ta clé IA dans l\'onglet Scanner (🤖 Configuration).</p>'; return; }
    if (provider !== 'gemini') { box.innerHTML = '<p class="muted">La génération de figures nécessite une clé Google Gemini.</p>'; return; }
    if (!navigator.onLine) { box.innerHTML = '<p class="muted">Internet requis pour générer une figure.</p>'; return; }
    box.innerHTML = '<p class="muted">Dessin de la figure…</p>';
    var q = String(window._mfCurrentQ || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    geminiImageModel(key).then(function (model) {
      return fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'Génère une image : une figure géométrique de niveau collège, propre et lisible, traits noirs sur fond blanc, sommets étiquetés, proportions approximativement respectées. Aucune explication, aucun titre, aucun texte autre que les étiquettes des points et les longueurs données. Énoncé : ' + q }] }],
          generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
        })
      }).then(function (r) { return r.json(); });
    }).then(function (out) {
      if (out.error) throw new Error(out.error.message || 'erreur Gemini');
      var parts = out && out.candidates && out.candidates[0] && out.candidates[0].content && out.candidates[0].content.parts;
      var img = null;
      if (parts) parts.forEach(function (p) {
        var d = p.inlineData || p.inline_data;
        if (d && d.data) img = 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data;
      });
      if (!img) throw new Error('pas de figure générée — réessaie.');
      box.innerHTML = '<h3 class="scan-section">Figure de l\'exercice</h3><img class="fig-img" src="' + img + '" alt="Figure">';
    }).catch(function (e) {
      box.innerHTML = '<p class="muted">Erreur figure : ' + esc(e.message) + '</p>';
    });
  };

  /* ---------- Installation ---------- */
  function vueInstall() {
    var standalone = window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches || navigator.standalone);
    var isFile = location.protocol === 'file:';
    var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var h = '<h2>Installer l\'application</h2>';
    if (standalone) {
      h += '<div class="inst-card ok-card"><h3>✓ Application déjà installée</h3><p>Tu utilises MathFacile comme une vraie application. Tout fonctionne hors-ligne.</p></div>';
    } else if (isFile) {
      h += '<div class="inst-card ko-card"><h3>Pour installer l\'application</h3><p>L\'app est actuellement ouverte comme un simple fichier. Pour l\'installer vraiment (icône sur l\'écran d\'accueil, mode hors-ligne), elle doit être ouverte depuis <b>son adresse internet</b>. Demandez le lien d\'installation à votre installateur.</p></div>';
    } else {
      h += '<div class="inst-card ok-card"><h3>Installation en 1 clic</h3>' +
        '<button class="btn btn-primary" onclick="installNow()">📥 Installer maintenant</button>' +
        '<p id="install-msg" class="muted" style="margin-top:10px"></p>' +
        (isIOS ? '<p class="muted">iPhone : si le bouton ne fait rien, utilise le bouton Partager → « Sur l\'écran d\'accueil » (méthode Apple obligatoire).</p>' : '') +
        '</div>';
    }
    h += '<p class="muted">Une fois installée : icône sur l\'écran d\'accueil, ouverture plein écran, et tous les exercices fonctionnent sans internet.</p>' +
      '<button class="btn btn-ghost" onclick="logout()">Désactiver cette copie</button>';
    view.innerHTML = h;
  }

  /* ---------- Routeur ---------- */
  function route() {
    var hash = location.hash || '#/';
    document.querySelectorAll('.tabs a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === hash);
    });
    var parts = hash.slice(2).split('/').filter(Boolean);
    if (parts.length === 0) vueHome();
    else if (parts[0] === 'progression') vueProgress();
    else if (parts[0] === 'scanner') vueScanner();
    else if (parts[0] === 'installer') vueInstall();
    else if (parts.length === 2) vueExo(parts[0], parts[1]);
    else vueHome();
  }
  window.addEventListener('hashchange', function () { if (!appScreen.hidden) route(); });

  /* ---------- Démarrage ---------- */
  if (LICENSE.current()) enterApp();
  else actScreen.hidden = false;

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { });
  }
})();
