// Moteur commun des pages du spectateur : lit l'état sur le serveur et montre la photographie
// dans l'élément #prediction (caché tant que rien n'est révélé). Aucun message n'est jamais affiché.
(function () {
  // Le temps du chronomètre truqué est écrit dans le texte des histoires (balises data-temps-*).
  (function () {
    var ms = window.TEMPS_CHRONO_MS || 0, cs = Math.floor(ms / 10) % 100, s = Math.floor(ms / 1000) % 60, m = Math.floor(ms / 60000);
    function d2(n) { return (n < 10 ? '0' : '') + n; }
    var digital = d2(m) + ':' + d2(s) + '.' + d2(cs);
    var texte = (m ? m + ' min ' : '') + s + ' secondes et ' + d2(cs) + ' centièmes';
    Array.prototype.forEach.call(document.querySelectorAll('[data-temps-digital]'), function (e) { e.textContent = digital; });
    Array.prototype.forEach.call(document.querySelectorAll('[data-temps-texte]'), function (e) { e.textContent = texte; });
  })();

  Array.prototype.forEach.call(document.querySelectorAll('[data-casino]'), function (e) { if (window.CASINO_NOM) e.textContent = window.CASINO_NOM; });
  Array.prototype.forEach.call(document.querySelectorAll('[data-manoir]'), function (e) { if (window.MANOIR_NOM) e.textContent = window.MANOIR_NOM; });

  var jeton = location.hash.slice(1);        // le jeton reste dans le navigateur, hors journaux du site
  var API = window.API_URL;
  var debug = location.search.indexOf('debug') >= 0;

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
    var url = API + '?action=get&token=' + encodeURIComponent(jeton) + '&_=' + Date.now();
    var t0 = performance.now(), methode = 'fetch', donnees;
    try { donnees = await (await fetch(url)).json(); }
    catch (e) { methode = 'jsonp'; donnees = await jsonp(url); }
    if (debug) {
      var z = document.getElementById('debug');
      if (z) z.textContent = methode + ' · ' + Math.round(performance.now() - t0) + ' ms';
    }
    return donnees;
  }

  function afficher(d) {
    var img = document.getElementById('image');
    img.src = 'data:' + d.mime + ';base64,' + d.data;
    img.onclick = function () { img.classList.toggle('grande'); };
    document.getElementById('prediction').classList.add('visible');
  }

  async function boucle() {
    if (!jeton) return;
    try {
      var d = await lire();
      if (d && d.state === 'revealed') { afficher(d); return; }
    } catch (e) { /* on réessaie */ }
    setTimeout(boucle, 6000);
  }
  boucle();
})();
