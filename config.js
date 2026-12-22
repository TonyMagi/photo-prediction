// À REMPLACER : adresse de l'application web Apps Script (se termine par /exec).
// Ce fichier est partagé par toutes les pages : on ne la change qu'ici.
window.API_URL = window.API_URL || '';   // l'adresse /exec est dans adresse.js (à créer une seule fois)

// Temps du chronomètre truqué, en millisecondes. Il doit être IDENTIQUE à celui réglé dans l'application
// (Configuration > Chronomètre truqué, qui affiche la valeur à recopier). 12070 = 12 secondes et 7 centièmes.
window.TEMPS_CHRONO_MS = 12070;

// Nom du casino forcé (page « casino »). Doit être IDENTIQUE au nom de l'élément attendu dans l'application
// (Codes > Casinos). Premier casino de la liste par défaut.
window.CASINO_NOM = 'Casino du Lac';

// Nom du manoir forcé (page « meurtre »). Doit être IDENTIQUE au manoir forcé dans l'application
// (Codes > Manoirs). Par défaut le n° 12 de la liste.
window.MANOIR_NOM = 'Manoir de Kerazan';
