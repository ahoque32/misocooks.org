// English is also in the markup so the site works without JavaScript.
const translations = {
  "es": {
    "language": "Idioma del sitio",
    "appLanguage": "La app y la configuración están en inglés.",
    "title": "¡Cocina fácil y diviértete con lo que ya tienes!",
    "start": "Empezar",
    "login": "Ya tengo una cuenta",
    "cuisines": "Elige una cocina para empezar",
    "prev": "Cocinas anteriores",
    "next": "Más cocinas",
    "apps": "cocina donde quieras",
    "explore": "Descubre Mise Plus",
    "plus": "Mira cómo debe quedar cada paso con las guías ilustradas.",
    "final": "a cocinar con Miso",
    "about": "Mise",
    "help": "Ayuda",
    "mobile": "Descarga la app",
    "support": "Soporte",
    "privacy": "Privacidad",
    "terms": "Condiciones",
    "how": "Cómo funciona",
    "heading0": "¿qué cenamos?",
    "text0": "Dile a Miso qué tienes a mano. Con huevos, arroz del día anterior y un puñado de guisantes puedes hacer arroz frito. Elige una de sus ideas o propón tu plato.",
    "heading1": "paso a paso",
    "text1": "Revisa los ingredientes, pon un temporizador y cocina a tu ritmo. ¿A qué temperatura debe estar la sartén? Pregúntale a Miso sin salir de la receta.",
    "heading2": "mantén tu racha",
    "text2": "Cada plato que terminas te ayuda a crear el hábito de cocinar. Fija una meta semanal, prueba una técnica nueva y aumenta tu racha con Miso.",
    "heading3": "a tu medida",
    "text3": "¿Cocinas para una persona con una sola sartén o para toda la familia? Mise adapta tus recetas a tus gustos, experiencia, utensilios y número de porciones.",
    "flag-it": "Italiana",
    "flag-mx": "Mexicana",
    "flag-jp": "Japonesa",
    "flag-in": "India",
    "flag-fr": "Francesa",
    "flag-kr": "Coreana",
    "flag-th": "Tailandesa",
    "flag-gr": "Griega",
    "flag-es": "Española",
    "flag-br": "Brasileña",
    "flag-vn": "Vietnamita",
    "flag-cn": "China",
    "flag-de": "Alemana",
    "flag-pt": "Portuguesa",
    "picks": "Ideas de Miso",
    "try": "prueba una receta",
    "intro": "¿Pasta, tacos o curry? Elige una cena para dos y cocínala aquí mismo. Cada receta lleva como máximo 25 minutos.",
    "samples": "Recetas de muestra",
    "recipe": "Ver receta",
    "prevDish": "Receta anterior",
    "nextDish": "Receta siguiente",
    "serves": "2 porciones",
    "ingredients": "Ingredientes",
    "steps": "Pasos",
    "make": "Crea tu receta en Mise",
    "close": "Cerrar receta",
    "faq": "preguntas frecuentes",
    "q1": "¿Qué diferencia hay entre Miso y Mise?",
    "a1": "Mise es la aplicación de cocina. Miso es el gatito chef que usa IA para convertir tus ingredientes e ideas en recetas.",
    "q2": "¿Puedo probar una receta aquí mismo?",
    "a2": "Sí. Desliza la foto o usa las flechas para elegir entre tres platos. Pulsa «Ver receta» para ver los ingredientes y los pasos.",
    "q3": "¿Tengo que descargar la aplicación?",
    "a3": "Puedes cocinar en tu navegador o descargar Mise para iOS o Android.",
    "q4": "¿Es gratis descargar Mise?",
    "a4": "Sí. Mise se descarga gratis y ofrece compras opcionales. Consulta los planes y precios en la aplicación.",
    "browser": "Abrir Mise",
    "skip": "Ir a las recetas",
    "first": "Inicio de Mise",
    "faqLink": "Preguntas",
    "dinners": "Recetas"
  },
  "fr": {
    "language": "Langue du site",
    "appLanguage": "La configuration et l’application sont en anglais.",
    "title": "Amuse-toi à cuisiner avec ce que tu as déjà !",
    "start": "Commencer",
    "login": "J’ai déjà un compte",
    "cuisines": "Choisis une cuisine pour commencer",
    "prev": "Cuisines précédentes",
    "next": "Autres cuisines",
    "apps": "cuisine où tu veux",
    "explore": "Découvrir Mise Plus",
    "plus": "Découvre à quoi doit ressembler chaque étape avec nos guides illustrés.",
    "final": "en cuisine avec Miso",
    "about": "Mise",
    "help": "Aide",
    "mobile": "Télécharger l’appli",
    "support": "Assistance",
    "privacy": "Confidentialité",
    "terms": "Conditions",
    "how": "Mode d’emploi",
    "heading0": "on mange quoi ?",
    "text0": "Dis à Miso ce que tu as sous la main. Quelques œufs, un reste de riz et des petits pois suffisent pour un riz sauté. Choisis une idée de Miso ou propose ton propre plat.",
    "heading1": "pas à pas",
    "text1": "Vérifie tes ingrédients, lance un minuteur et cuisine à ton rythme. Tu te demandes si la poêle est assez chaude ? Pose ta question à Miso sans quitter la recette.",
    "heading2": "garde le rythme",
    "text2": "Chaque plat terminé t’aide à prendre l’habitude de cuisiner. Fixe un objectif pour la semaine, essaie une technique et prolonge ta série avec Miso.",
    "heading3": "à ta façon",
    "text3": "Tu cuisines pour toi avec une seule poêle ou pour toute la famille ? Mise adapte tes recettes à tes goûts, à ton niveau, à ton matériel et au nombre de portions.",
    "flag-it": "Italienne",
    "flag-mx": "Mexicaine",
    "flag-jp": "Japonaise",
    "flag-in": "Indienne",
    "flag-fr": "Française",
    "flag-kr": "Coréenne",
    "flag-th": "Thaïlandaise",
    "flag-gr": "Grecque",
    "flag-es": "Espagnole",
    "flag-br": "Brésilienne",
    "flag-vn": "Vietnamienne",
    "flag-cn": "Chinoise",
    "flag-de": "Allemande",
    "flag-pt": "Portugaise",
    "picks": "Choix de Miso",
    "try": "essaie une recette",
    "intro": "Des pâtes, des tacos ou un curry ? Choisis un dîner pour deux et suis la recette ici. Chaque plat se prépare en 25 minutes ou moins.",
    "samples": "Exemples de recettes",
    "recipe": "Voir la recette",
    "prevDish": "Recette précédente",
    "nextDish": "Recette suivante",
    "serves": "2 portions",
    "ingredients": "Ingrédients",
    "steps": "Étapes",
    "make": "Crée ta recette dans Mise",
    "close": "Fermer la recette",
    "faq": "questions fréquentes",
    "q1": "Quelle est la différence entre Miso et Mise ?",
    "a1": "Mise est l’appli de cuisine. Miso est le petit chat chef qui utilise l’IA pour transformer tes ingrédients et tes idées en recettes.",
    "q2": "Je peux essayer une recette ici ?",
    "a2": "Oui. Balaye la photo ou utilise les flèches pour choisir parmi trois plats. Appuie sur « Voir la recette » pour découvrir les ingrédients et les étapes.",
    "q3": "Dois-je télécharger l’appli ?",
    "a3": "Tu peux cuisiner dans ton navigateur ou télécharger Mise pour iOS ou Android.",
    "q4": "Le téléchargement de Mise est-il gratuit ?",
    "a4": "Oui. Le téléchargement est gratuit et des achats facultatifs sont proposés dans l’appli. Tu peux y consulter les offres et les tarifs.",
    "browser": "Ouvrir Mise",
    "skip": "Aller aux recettes",
    "first": "Accueil de Mise",
    "faqLink": "FAQ",
    "dinners": "Recettes"
  }
};

const root = document.documentElement;
const header = document.querySelector('header');
const picker = header.querySelector('select');
const languageLinks = document.querySelectorAll('#language-links button');
const actions = document.querySelector('.mise-actions');
const list = document.querySelector('.cuisine-list');
const labels = document.querySelectorAll('[data-label]');
const texts = document.querySelectorAll('[data-text]');
const english = {};
texts.forEach(node => { english[node.dataset.text] = node.textContent; });
labels.forEach(node => { english[node.dataset.label] = node.getAttribute('aria-label'); });

function setLanguage(value) {
  const lang = ['es', 'fr'].includes(value) ? value : 'en';
  const copy = lang === 'en' ? english : translations[lang];
  root.lang = lang;
  picker.value = lang;
  document.getElementById('current').textContent = picker.selectedOptions[0].text;
  texts.forEach(node => { node.textContent = copy[node.dataset.text]; });
  labels.forEach(node => node.setAttribute('aria-label', copy[node.dataset.label]));
  languageLinks.forEach(button => button.setAttribute('aria-pressed', String(button.lang === lang)));
  document.querySelector('.mise-actions small').hidden = lang === 'en';
  document.dispatchEvent(new Event('languagechange'));
}

function chooseLanguage(lang) {
  setLanguage(lang);
  try { localStorage.setItem('mise:landing-language', lang); } catch { /* Storage is optional. */ }
}
picker.addEventListener('change', () => chooseLanguage(picker.value));
languageLinks.forEach(button => button.addEventListener('click', () => chooseLanguage(button.lang)));
document.getElementById('language-links').hidden = false;
try { setLanguage(localStorage.getItem('mise:landing-language')); } catch { setLanguage('en'); }

function updateHeader() {
  const pinned = actions.getBoundingClientRect().bottom < header.offsetHeight;
  header.classList.toggle('pinned', pinned);
  header.querySelector('.compact').hidden = !pinned;
  header.querySelector('.mise-language').hidden = pinned;
}
window.addEventListener('scroll', updateHeader, {passive: true});
window.addEventListener('resize', updateHeader);
window.addEventListener('pageshow', updateHeader);
updateHeader();

function scrollCuisines(direction) {
  const last = list.scrollWidth - list.clientWidth;
  const wrap = direction > 0 ? list.scrollLeft >= last - 2 : list.scrollLeft <= 2;
  const left = wrap ? (direction > 0 ? 0 : last) : list.scrollLeft + direction * list.clientWidth;
  list.scrollTo({left});
}
document.querySelectorAll('.mise-rail button').forEach((button, i) => {
  button.hidden = false;
  button.addEventListener('click', () => scrollCuisines(i === 0 ? -1 : 1));
});
