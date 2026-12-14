// Règles de l'énigme — fonctions pures, utilisables par game.js et tests.html.

const ISOTOPES = {
  H3: 1, C14: 6, F18: 9, P32: 15, K40: 19, Co60: 27, Kr85: 36, Sr90: 38,
  Tc99: 43, I131: 53, Xe133: 54, Cs137: 55, Ir192: 77, Po210: 84, Rn222: 86,
  Ra226: 88, Th232: 90, U235: 92, U238: 92, Pu239: 94, Am241: 95,
};

const RADIATIONS = ["alpha", "beta", "gamma", "neutron", "proton", "positron", "electron", "muon", "rayonx"];

const YEAR_MIN = 1950;
const YEAR_MAX = 2009;
const DIGIT_SUM = 42;

// Notation chimique exacte (sensible à la casse), plus longues d'abord.
const ISOTOPE_RE = new RegExp(
  Object.keys(ISOTOPES).sort((a, b) => b.length - a.length).join("|"),
  "g"
);

function normalize(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function findIsotopes(pw) {
  return pw.match(ISOTOPE_RE) || [];
}

function chosenIsotope(pw) {
  const found = findIsotopes(pw);
  return found.length === 1 ? found[0] : null;
}

// Première fenêtre de 4 chiffres consécutifs formant une année valide.
function findYear(pw) {
  for (let i = 0; i + 4 <= pw.length; i++) {
    const chunk = pw.slice(i, i + 4);
    if (/^\d{4}$/.test(chunk)) {
      const n = Number(chunk);
      if (n >= YEAR_MIN && n <= YEAR_MAX) return chunk;
    }
  }
  return null;
}

function digitSum(pw) {
  return (pw.match(/\d/g) || []).reduce((s, d) => s + Number(d), 0);
}

function length(pw) {
  return [...pw].length;
}

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

const RULES = [
  { id: 1, text: "Ton mot de passe doit contenir au moins 8 caractères.",
    check: pw => length(pw) >= 8 },
  { id: 2, text: "Ton mot de passe doit contenir au moins une majuscule.",
    check: pw => /\p{Lu}/u.test(pw) },
  { id: 3, text: "Ton mot de passe doit contenir au moins un chiffre.",
    check: pw => /\d/.test(pw) },
  { id: 4, text: "Ton mot de passe doit contenir au moins un caractère spécial.",
    check: pw => /[^\p{L}\p{N}\s]/u.test(pw) },
  { id: 5, text: `Ton mot de passe doit contenir ton année de naissance.`,
    check: pw => findYear(pw) !== null },
  { id: 6, text: "Ton mot de passe doit contenir le nom d'un rayonnement.",
    check: pw => RADIATIONS.some(r => normalize(pw).includes(r)) },
  { id: 7, text: "Ton mot de passe doit contenir un isotope radioactif, en notation chimique. Un seul !",
    hint: true,
    check: pw => chosenIsotope(pw) !== null },
  { id: 8, text: `La somme des chiffres de ton mot de passe doit être égale à ${DIGIT_SUM}.`,
    check: pw => digitSum(pw) === DIGIT_SUM },
  { id: 9, text: "Ton mot de passe doit contenir le numéro atomique de ton isotope.",
    check: pw => {
      const iso = chosenIsotope(pw);
      return iso !== null && pw.replace(iso, "").includes(String(ISOTOPES[iso]));
    } },
  { id: 10, text: "La longueur de ton mot de passe doit être un nombre premier.",
    check: pw => isPrime(length(pw)) },
  { id: 11, text: "Ton mot de passe ne doit pas contenir 2 caractères identiques à la suite.",
    check: pw => !hasDoubleChar(pw) },
];

// Deux caractères identiques consécutifs (sensible à la casse : "aA" est autorisé).
function hasDoubleChar(pw) {
  const chars = [...pw];
  return chars.some((c, i) => i > 0 && c === chars[i - 1]);
}

// Réponse finale : année de naissance + isotope + longueur (nombre premier).
function finalAnswer(pw) {
  return `${findYear(pw)}-${chosenIsotope(pw)}-${length(pw)}`;
}
