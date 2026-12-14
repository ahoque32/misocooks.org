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

const element = id => document.getElementById(id);
const dialog = document.querySelector("dialog");
const photo = element("meal");
let current = 0;

function change(offset) {
  current = (current + offset + picks.length) % picks.length;
  const pick = picks[current];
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
  const pick = picks[current];
  element("recipe-title").textContent = pick.title;
  element("servings").textContent = pick.time + " · 2 servings";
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
document.querySelectorAll(".phone [hidden]").forEach(el => el.hidden = false);
