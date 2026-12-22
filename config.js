// À REMPLACER : adresse de l'application web Apps Script (se termine par /exec).
// Ce fichier est partagé par toutes les pages : on ne la change qu'ici.
window.API_URL = 'https://script.google.com/macros/s/AKfycbyGckJdlxC3Do08PmJgeejc-DI732Yb2BgSn1lNL1Q9l5IS0jk1C3jifCWZXTpw6d5bZg/exec';

// Temps du chronomètre truqué, en millisecondes. Il doit être IDENTIQUE à celui réglé dans l'application
// (Configuration > Chronomètre truqué, qui affiche la valeur à recopier). 12070 = 12 secondes et 7 centièmes.
window.TEMPS_CHRONO_MS = 12070;

// Nom du casino forcé (page « casino »). Doit être IDENTIQUE au nom de l'élément attendu dans l'application
// (Codes > Casinos). Premier casino de la liste par défaut.
window.CASINO_NOM = 'Casino du Lac';

// Nom du manoir forcé (page « meurtre »). Doit être IDENTIQUE au manoir forcé dans l'application
// (Codes > Manoirs). Par défaut le n° 12 de la liste.
window.MANOIR_NOM = 'Manoir de Kerazan';
