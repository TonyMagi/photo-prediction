// Moteur commun des pages du spectateur : lit l'état sur le serveur et montre la photographie
// dans l'élément #prediction (caché tant que rien n'est révélé). Aucun message n'est jamais affiché.
(function () {
  // Le temps du chronomètre truqué est écrit dans le texte des histoires (balises data-temps-*).
  (function () {
    var ms = window.TEMPS_CHRONO_MS || 0, cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000);
    function d2(n) { return (n < 10 ? '0' : '') + n; }
    var digital = d2(m) + ':' + d2(s) + '.' + d2(cs);
    var texte = (m ? m + ' min ' : '') + s + ' secondes et ' + d2(cs) + ' centièmes';
    // « 12h07 » : les secondes deviennent les heures, les centièmes les minutes (12,07 s -> 12h07).
    var heure = s + 'h' + d2(cs);
    Array.prototype.forEach.call(document.querySelectorAll('[data-heure]'), function (e) { e.textContent = heure; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-temps-digital]'), function (e) { e.textContent = digital; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-temps-texte]'), function (e) { e.textContent = texte; });
  })();

  Array.prototype.forEach.call(document.querySelectorAll('[data-casino]'), function (e) { if (window.CASINO_NOM) e.textContent = window.CASINO_NOM; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-manoir]'), function (e) { if (window.MANOIR_NOM) e.textContent = window.MANOIR_NOM; });

  var jeton = location.hash.slice(1);        // le jeton reste dans le navigateur, hors journaux du site
  var API = window.API_URL;
  var debug = location.search.indexOf('debug') >= 0;

  // Mode diagnostic : ouvrir la page avec ?debug (ex. .../casino/?debug#jeton) affiche un bandeau d'état.
  var bandeau = null;
  function dbg(texte) {
    if (!debug) return;
    if (!bandeau) {
      bandeau = document.createElement('div');
      bandeau.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99;background:#000d;color:#9f9;font:12px monospace;padding:6px 8px;white-space:pre-wrap';
      document.body.appendChild(bandeau);
    }
    bandeau.textContent = texte;
  }
  var journal = [];
  function note(t) { var h = new Date(); t = ('0' + h.getHours()).slice(-2) + ':' + ('0' + h.getMinutes()).slice(-2) + ':' + ('0' + h.getSeconds()).slice(-2) + ' ' + t; journal.push(t); dbg(journal.slice(-6).join('\n')); }

  function jsonp(url) {
    return new Promise(function (resolve, reject) {
      var nom = 'cb' + Math.random().toString(36).slice(2);
      var s = document.createElement('script');
      var minuteur = setTimeout(function () { nettoyer(); reject(new Error('délai')); }, 15000);
      function nettoyer() { clearTimeout(minuteur); delete window[nom]; s.remove(); }
      window[nom] = function (d) { nettoyer(); resolve(d); };
      s.onerror = function () { nettoyer(); reject(new Error('réseau')); };
      s.src = url + '&callback=' + nom;
      document.head.appendChild(s);
    });
  }

  async function lire() {
    if (!API || API.indexOf('http') !== 0 || API.indexOf('COLLER_ICI') >= 0 || API.indexOf('COLLE_ICI') >= 0) {
      note('ERREUR : adresse du serveur non réglée (fichier adresse.js manquant ou non rempli)');
      throw new Error('adresse');
    }
    if (window.__pre) {
      var avance = window.__pre; window.__pre = null;
      var d0 = await avance;
      if (d0) { note('réponse (départ anticipé) : ' + d0.state); return d0; }
    }
    var url = API + '?action=get&token=' + encodeURIComponent(jeton) + '&_=' + Date.now() + (debug ? '&debug=1' : '');
    var t0 = performance.now(), methode = 'fetch', donnees;
    try { donnees = await (await fetch(url)).json(); }
    catch (e) { methode = 'jsonp'; donnees = await jsonp(url); }
    if (debug) {
      var z = document.getElementById('debug');
      if (z) z.textContent = methode + ' · ' + Math.round(performance.now() - t0) + ' ms';
    }
    note('réponse (' + methode + ') : ' + (donnees && donnees.state) + (donnees && donnees.diag ? ' — ' + donnees.diag : '') + (donnees && donnees.limite ? ' — limite de lectures atteinte' : ''));
    return donnees;
  }

  function afficher(d) {
    var img = document.getElementById('image');
    img.src = 'data:' + d.mime + ';base64,' + d.data;
    img.onclick = function () { img.classList.toggle('grande'); };
    var fig = document.getElementById('prediction');
    fig.classList.add('visible');
  }

  async function boucle() {
    if (!jeton) { note('ERREUR : pas de jeton dans le lien (la partie après #)'); return; }
    note('jeton : ' + jeton.length + ' caractères · serveur : ' + (API || '(vide)').slice(0, 45) + '…');
    try {
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(jeton)).then(function (b) {
        var h = Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
        note('empreinte du jeton : ' + h.slice(0, 6));
      });
    } catch (e) {}
    try {
      var d = await lire();
      if (d && d.state === 'revealed') { termine = true; afficher(d); return; }
    } catch (e) { note('erreur : ' + e.message); }
    // Rythme adaptatif : rapide au début, plus calme si l'attente dure.
    var attendu = Date.now() - debutAttente;
    clearTimeout(minuterie);
    minuterie = setTimeout(boucle, attendu < 180000 ? 4000 : attendu < 600000 ? 8000 : 15000);
  }
  var debutAttente = Date.now(), minuterie = null, termine = false;
  // Un navigateur de téléphone gèle les minuteurs d'une page en arrière-plan ou écran éteint :
  // dès que la page redevient visible, on interroge tout de suite le serveur.
  function reveil() { if (!document.hidden && !termine) { clearTimeout(minuterie); boucle(); } }
  document.addEventListener('visibilitychange', reveil);
  window.addEventListener('focus', reveil);
  window.addEventListener('pageshow', reveil);
  boucle();
})();
