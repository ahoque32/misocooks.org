// Static recipes for the landing page. Opening a sample never calls the app or AI.
const picks = [
  {
    title: "Creamy tomato pasta", photo: "tomato-pasta", time: "20 min",
    alt: "Rigatoni in a tomato cream sauce with basil",
    ingredients: [
      "6 oz (170 g) rigatoni", "1 tbsp olive oil and 2 garlic cloves, minced",
      "1 cup crushed tomatoes", "¼ cup heavy cream", "Salt, pepper, grated Parmesan and basil"
    ],
    steps: [
      "Boil the pasta in salted water according to the package. Save half a cup of pasta water, then drain.",
      "While the pasta cooks, warm the oil in a skillet over medium heat. Stir in the garlic for 30 seconds. Add the tomatoes and simmer until slightly thickened, about 8 minutes.",
      "Turn the heat to low and stir in the cream. Toss in the pasta, adding a splash of pasta water if needed. Season to taste and finish with Parmesan and basil."
    ]
  },
  {
    title: "Black bean tacos", photo: "tacos", time: "15 min",
    alt: "Black bean tacos with avocado, pickled onions and lime",
    ingredients: [
      "1 can (15 oz) black beans, drained and rinsed", "1 tsp olive oil, ½ tsp ground cumin and a pinch of salt",
      "6 small corn tortillas", "1 avocado, sliced, and 1 lime, cut into wedges", "Pickled red onions, crumbled cheese and cilantro, to taste"
    ],
    steps: [
      "Heat the olive oil in a skillet over medium heat. Add the beans, cumin, salt and 3 tablespoons of water. Simmer for 5 minutes, mashing some beans to thicken the filling.",
      "Warm the tortillas in a dry skillet for about 30 seconds per side. Wrap them in a clean towel as you go.",
      "Spoon the beans into the tortillas. Top with avocado, onions, cheese and cilantro. Squeeze lime over each taco."
    ]
  },
  {
    title: "Chickpea coconut curry", photo: "chickpea-curry", time: "25 min",
    alt: "Coconut chickpea curry with spinach and rice",
    ingredients: [
      "1 tbsp oil and ½ onion, diced", "2 garlic cloves, minced, and 2 tsp curry powder",
      "1 can (15 oz) chickpeas, drained and rinsed", "½ cup crushed tomatoes and 1 cup coconut milk",
      "2 handfuls baby spinach and salt to taste", "2 cups hot cooked rice and fresh cilantro"
    ],
    steps: [
      "Warm the oil in a saucepan over medium heat. Soften the onion for 5 minutes, then stir in the garlic and curry powder for 30 seconds.",
      "Add the tomatoes, chickpeas and coconut milk. Simmer uncovered for 12 to 15 minutes, stirring occasionally, until the sauce coats the chickpeas.",
      "Fold in the spinach until wilted. Taste for salt and spoon over the rice. Finish with cilantro."
    ]
  }
];

// Localized text shares the same photographs and cooking times.
const localizedPicks = {
  es: [
    {
      title: "Pasta cremosa con tomate",
      alt: "Rigatoni con salsa cremosa de tomate y albahaca",
      ingredients: [
        "170 g de rigatoni", "1 cucharada de aceite de oliva y 2 dientes de ajo picados",
        "1 taza de tomate triturado", "¼ de taza de crema de leche", "Sal, pimienta, parmesano rallado y albahaca"
      ],
      steps: [
        "Cuece la pasta en agua con sal según las instrucciones del paquete. Reserva media taza del agua de cocción y escurre la pasta.",
        "Mientras tanto, calienta el aceite en una sartén a fuego medio. Sofríe el ajo durante 30 segundos. Añade el tomate y deja que espese un poco a fuego lento, unos 8 minutos.",
        "Baja el fuego e incorpora la crema. Mezcla la pasta con la salsa y añade un poco del agua de cocción si hace falta. Salpimienta y termina con parmesano y albahaca."
      ]
    },
    {
      title: "Tacos de frijoles negros",
      alt: "Tacos de frijoles negros con aguacate, cebolla encurtida y lima",
      ingredients: [
        "1 lata (425 g) de frijoles negros, escurridos y enjuagados", "1 cucharadita de aceite de oliva, ½ cucharadita de comino molido y una pizca de sal",
        "6 tortillas de maíz pequeñas", "1 aguacate en rodajas y 1 lima en gajos", "Cebolla morada encurtida, queso desmenuzado y cilantro al gusto"
      ],
      steps: [
        "Calienta el aceite a fuego medio en una sartén. Añade los frijoles, el comino, la sal y 3 cucharadas de agua. Cocina a fuego lento 5 minutos y aplasta unos frijoles para espesar el relleno.",
        "Calienta las tortillas en una sartén seca unos 30 segundos por lado. Envuélvelas en un paño limpio para que se mantengan calientes.",
        "Reparte los frijoles entre las tortillas. Añade el aguacate, la cebolla, el queso y el cilantro. Exprime un poco de lima sobre cada taco."
      ]
    },
    {
      title: "Curry de garbanzos y coco",
      alt: "Curry de garbanzos y coco con espinacas y arroz",
      ingredients: [
        "1 cucharada de aceite y ½ cebolla en dados", "2 dientes de ajo picados y 2 cucharaditas de curry en polvo",
        "1 lata (425 g) de garbanzos, escurridos y enjuagados", "½ taza de tomate triturado y 1 taza de leche de coco",
        "2 puñados de espinacas tiernas y sal al gusto", "2 tazas de arroz cocido caliente y cilantro fresco"
      ],
      steps: [
        "Calienta el aceite en una olla a fuego medio. Cocina la cebolla 5 minutos hasta que esté tierna. Añade el ajo y el curry y remueve durante 30 segundos.",
        "Incorpora los garbanzos, el tomate y la leche de coco. Cocina a fuego lento sin tapar de 12 a 15 minutos, hasta que la salsa cubra los garbanzos.",
        "Incorpora las espinacas y cocina hasta que se ablanden. Ajusta la sal y sirve sobre el arroz. Termina con cilantro fresco."
      ]
    }
  ],
  fr: [
    {
      title: "Pâtes à la crème de tomate",
      alt: "Rigatoni à la sauce tomate crémeuse et au basilic",
      ingredients: [
        "170 g de rigatoni", "1 c. à soupe d’huile d’olive et 2 gousses d’ail hachées",
        "1 tasse de tomates concassées", "¼ de tasse de crème entière", "Sel, poivre, parmesan râpé et basilic"
      ],
      steps: [
        "Fais cuire les pâtes dans de l’eau bouillante salée selon les indications du paquet. Réserve une demi-tasse d’eau de cuisson puis égoutte les pâtes.",
        "Pendant ce temps, fais chauffer l’huile dans une poêle à feu moyen. Fais revenir l’ail 30 secondes. Ajoute les tomates et laisse mijoter environ 8 minutes pour épaissir la sauce.",
        "Baisse le feu et incorpore la crème. Ajoute les pâtes et mélange avec un peu d’eau de cuisson si nécessaire. Assaisonne et parsème de parmesan et de basilic."
      ]
    },
    {
      title: "Tacos aux haricots noirs",
      alt: "Tacos aux haricots noirs, à l’avocat, aux oignons marinés et au citron vert",
      ingredients: [
        "1 boîte (425 g) de haricots noirs rincés et égouttés", "1 c. à café d’huile d’olive, ½ c. à café de cumin moulu et une pincée de sel",
        "6 petites tortillas de maïs", "1 avocat en tranches et 1 citron vert en quartiers", "Oignons rouges marinés, fromage émietté et coriandre à volonté"
      ],
      steps: [
        "Fais chauffer l’huile dans une poêle à feu moyen. Ajoute les haricots, le cumin, le sel et 3 c. à soupe d’eau. Laisse mijoter 5 minutes en écrasant quelques haricots pour épaissir la garniture.",
        "Réchauffe les tortillas à sec dans une poêle environ 30 secondes de chaque côté. Garde-les au chaud dans un torchon propre.",
        "Répartis les haricots sur les tortillas. Garnis d’avocat, d’oignon, de fromage et de coriandre. Presse un peu de citron vert sur chaque taco."
      ]
    },
    {
      title: "Curry de pois chiches au coco",
      alt: "Curry de pois chiches au lait de coco avec épinards et riz",
      ingredients: [
        "1 c. à soupe d’huile et ½ oignon en dés", "2 gousses d’ail hachées et 2 c. à café de curry en poudre",
        "1 boîte (425 g) de pois chiches rincés et égouttés", "½ tasse de tomates concassées et 1 tasse de lait de coco",
        "2 poignées de pousses d’épinards et du sel", "2 tasses de riz cuit chaud et de la coriandre fraîche"
      ],
      steps: [
        "Fais chauffer l’huile dans une casserole à feu moyen. Fais fondre l’oignon 5 minutes. Ajoute l’ail et le curry et remue 30 secondes.",
        "Ajoute les pois chiches, les tomates et le lait de coco. Laisse mijoter à découvert 12 à 15 minutes jusqu’à ce que la sauce enrobe les pois chiches.",
        "Incorpore les épinards et laisse-les fondre. Sale à ton goût, sers sur le riz et parsème de coriandre fraîche."
      ]
    }
  ]
};

const element = id => document.getElementById(id);
const dialog = document.querySelector("dialog");
const photo = element("meal");
let current = 0;

function selectedRecipe() {
  return { ...picks[current], ...localizedPicks[document.documentElement.lang]?.[current] };
}

function change(offset) {
  current = (current + offset + picks.length) % picks.length;
  const pick = selectedRecipe();
  photo.src = "assets/" + pick.photo + ".jpg";
  photo.alt = pick.alt;
  element("dish").textContent = pick.title;
  element("duration").textContent = pick.time;
  document.querySelectorAll(".dots i").forEach((dot,i) => dot.classList.toggle("selected", i === current));
}

function fillList(id, items) {
  element(id).replaceChildren(...items.map(text => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}

element("recipe").addEventListener("click", () => {
  const pick = selectedRecipe();
  element("recipe-title").textContent = pick.title;
  element("servings").textContent = pick.time + " · " + document.querySelector('[data-text="serves"]').textContent;
  fillList("ingredients", pick.ingredients);
  fillList("steps", pick.steps);
  dialog.showModal();
  dialog.scrollTop = 0;
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
element("next").addEventListener("click", () => change(1));
element("back").addEventListener("click", () => change(-1));
document.querySelector(".phone").addEventListener("keydown", event => {
  if (event.key === "ArrowRight") change(1);
  if (event.key === "ArrowLeft") change(-1);
});
let start;
photo.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
photo.addEventListener("touchend", event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(34, Math.abs(dy) * 1.5)) change(dx < 0 ? 1 : -1);
  start = null;
}, {passive:true});
photo.addEventListener("touchcancel", () => { start = null; });
document.addEventListener("languagechange", () => change(0));
change(0);
document.querySelectorAll(".phone [hidden]").forEach(el => el.hidden = false);
