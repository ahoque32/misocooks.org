// The /ai-recipe-generator/ page. build-cook.mjs calls render() with the posts and the shared
// header, footer and head, so the recipe finder picks up every new post.
// App facts here come from the store listings, the privacy policy and the app's own Plus page.
// The finder searches recipes on this site. It is not AI, and the page says so.
import { ORG, ORIGIN } from "./site.mjs";

export const PATH = "/ai-recipe-generator/";
// Change this when the copy below changes. New recipes in the finder do not count.
export const UPDATED = "2026-12-24";
const URL_ = ORIGIN + PATH;
const TITLE = "AI Recipe Generator App: Cook What You Have";
const DESCRIPTION = "Tell Miso what is in your fridge, and this AI recipe generator writes a dinner for your diet, your pans and your table. Free to start, no account needed.";
const USDA = "https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart";

// Label, then what counts as that ingredient in a recipe's ingredient list.
const FOODS = [
  ["Chicken", /chicken(?! (?:or \w+ )?(?:broth|stock|bouillon))/],
  ["Ground beef", /ground beef/],
  ["Ground turkey", /ground turkey/],
  ["Salmon", /salmon/],
  ["Eggs", /\beggs?\b(?! noodle)/],
  ["Pasta", /spaghetti|penne|rigatoni|macaroni|linguine|fettuccine|ziti|orzo|pasta(?! water)|(?<!rice )noodles/],
  ["Rice", /\brice\b(?! (?:vinegar|noodle|wine|paper))/],
  ["Potatoes", /potato(?! starch)/],
  ["Beans", /(?<!green )\bbeans\b|chickpeas/],
  ["Tomatoes", /tomato(?! paste)|marinara/],
  ["Cheese", /cheese|cheddar|mozzarella|parmesan|feta|monterey jack/],
  ["Tortillas", /tortillas?(?! chips)/],
  ["Bread", /\bbread\b|\bbuns?\b|\btoast\b/],
  ["Broccoli", /broccoli/],
  ["Bell peppers", /bell pepper/],
  ["Carrots", /carrot/],
  ["Peas", /\bpeas\b/],
];

const FAQ = [
  ["Is there a free AI recipe generator?", "Yes. Wiskr is free to start on the web, iOS and Android. Miso writes your first five recipes free, and you can cook them again whenever you like. After that, new recipes are part of Wiskr Plus, an optional subscription that also adds a picture of every step and short videos of the tricky moves."],
  ["Can AI make a recipe from the ingredients I have?", "Yes. Tell Miso what is in your fridge and cupboards, and the recipe is written around it. Mention the basics too, like oil, onions or rice, because they change what is possible."],
  ["Do I need to download an app?", "No. Wiskr runs in your browser. The iPhone and Android apps add home screen widgets for the dish you are cooking and your grocery list."],
  ["Can it follow a diet or an allergy?", "You can set your diet, allergies and foods to avoid, and new recipes follow them. AI can still make mistakes, so read every label, above all for a serious allergy."],
  ["What happens to what I type?", "Wiskr asks for your permission first. Then your request goes through our server to OpenAI, whose models write the recipe. Your first name never leaves your device, and the app has no ads."],
];

export function render({ posts, ideaId, esc, head, header, footer, track, crumbs, links }) {
  const l = links("ai-recipe-generator", "site");
  const recipes = posts.flatMap((post, p) => post.ideas.map((idea, i) => {
    const text = idea.ingredients.join("\n").toLowerCase();
    return { p, i, idea, slug: post.slug, foods: FOODS.flatMap(([, re], n) => re.test(text) ? [n] : []) };
  }));
  const used = FOODS.map(([name], n) => ({ name, n })).filter(({ n }) => recipes.some(r => r.foods.includes(n)));
  const item = r => `<li><a href="/cook/${r.slug}/#${ideaId(r.idea, r.i)}">${esc(r.idea.name)}</a><span>${r.idea.minutes} min</span></li>`;
  // Before anyone picks, and without JavaScript: the quickest dinner from each of the six newest posts.
  const starters = posts.slice(0, 6).map((_, p) => recipes.filter(r => r.p === p).sort((a, b) => a.idea.minutes - b.idea.minutes)[0]);
  const data = {
    foods: FOODS.map(([name]) => name.toLowerCase()), posts: posts.map(p => p.slug),
    recipes: recipes.map(r => [r.p, r.i, r.idea.name, r.idea.minutes, r.foods]),
  };

  const jsonld = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": `${URL_}#webpage`, url: URL_, name: TITLE, description: DESCRIPTION, inLanguage: "en", dateModified: UPDATED,
      isPartOf: { "@id": `${ORIGIN}/#website` }, about: { "@id": `${URL_}#app` }, publisher: { "@id": ORG["@id"] } },
    { "@type": "SoftwareApplication", "@id": `${URL_}#app`, name: "Wiskr: Cooking with Miso", alternateName: "Wiskr", url: `${ORIGIN}/`,
      description: "An AI recipe generator and cooking app. Miso, the chef cat, writes a recipe from the ingredients you have and cooks it with you one step at a time.",
      applicationCategory: "LifestyleApplication", operatingSystem: "Web, iOS, Android", inLanguage: "en",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, sameAs: ORG.sameAs.slice(0, 2), publisher: { "@id": ORG["@id"] } },
    ORG,
    { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: "Wiskr", publisher: { "@id": ORG["@id"] } },
    crumbs([["Wiskr", `${ORIGIN}/`], ["AI recipe generator", URL_]]),
    { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ] };

  return `${head({ title: TITLE, description: DESCRIPTION, url: URL_, type: "website", jsonld })}
<body class="mise-landing cook">
  ${header(l)}
  <main class="mise-width cook-article ai-page">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="/">Wiskr</a> › AI recipe generator</nav>
    <div class="ai-intro">
      <div>
        <h1>AI recipe generator for the food you already have</h1>
        <p>Wiskr is an AI recipe generator with a chef cat inside. Tell Miso what is in your fridge, and Miso writes a recipe for it, with amounts for the people you feed and steps for the pans you own. Then you cook it together, one step at a time.</p>
      </div>
      <img src="/assets/ideas.svg" width="460" height="400" alt="" fetchpriority="high">
    </div>
    <div class="ai-start">
      <a class="mise-cta" href="${l.app}">Get started</a>
      <p>Free to start in your browser. No account needed. Also on <a href="${l.ios}">iPhone</a> and <a href="${l.android}">Android</a>.</p>
    </div>

    <section class="finder" aria-labelledby="finder-title">
      <h2 id="finder-title">What can you make right now?</h2>
      <p>Pick what you have. This finder searches the ${recipes.length} dinner recipes already on this site, so you can cook one without opening the app.</p>
      <div class="foods" role="group" aria-label="Ingredients you have" hidden>${used.map(({ name, n }) => `<button type="button" data-food="${n}" aria-pressed="false">${esc(name)}</button>`).join("")}<button type="button" class="clear" hidden>Clear all</button></div>
      <p class="found" role="status">Six quick ones to start with:</p>
      <ul class="idea-list">${starters.map(item).join("")}</ul>
      <p>Want one recipe built around your whole list? <a href="${l.app}">Open Wiskr</a> and tell Miso what you have.</p>
    </section>

    <section>
      <h2>How Miso writes your recipe</h2>
      <ol>
        <li><strong>Say what you have, or what you want.</strong> List your ingredients, name a dish, or ask for ideas by mood, like cozy, quick or spicy.</li>
        <li><strong>Miso writes it for your kitchen.</strong> You get ingredients, amounts and steps, plus an AI-made picture of how the dish should look.</li>
        <li><strong>Cook one step at a time.</strong> Each step fills the screen, with a timer when you need one and a cue for when to move on. Out of something? Ask Miso for a swap from the step you are on.</li>
      </ol>
      <p>Set these once and every new recipe follows them:</p>
      <ul>
        <li>your cooking skill level</li>
        <li>how many people you cook for</li>
        <li>the equipment you own</li>
        <li>your diet, allergies and foods to avoid</li>
        <li>US or metric units</li>
      </ul>
    </section>

    <section>
      <h2>What is free, and what is Plus</h2>
      <table>
        <thead><tr><th scope="col">In the app</th><th scope="col">Free</th><th scope="col">Plus</th></tr></thead>
        <tbody>
${[["New recipes written from your ingredients", "First five"], ["Step-by-step cooking with timers and read-aloud", 1], ["Questions for Miso while you cook", 1], ["Cookbook and grocery list", 1], ["A picture of every step", 0], ["Short videos of the tricky moves", 0]].map(([what, free]) => `          <tr><th scope="row">${what}</th><td>${typeof free === "string" ? free : free ? "Yes" : "No"}</td><td>Yes</td></tr>`).join("\n")}
        </tbody>
      </table>
      <p>Wiskr Plus is an optional subscription. You can see current plans and prices <a href="${l.plus}">in the app</a>.</p>
    </section>

    <section>
      <h2>Recipe search, chatbot or Wiskr?</h2>
      <h3>Recipe search sites</h3>
      <p>Best when you want a dish that other people have cooked and reviewed. The recipe is fixed, so you work around whatever you are missing.</p>
      <h3>General AI chatbots</h3>
      <p>Handy for a quick idea from a typed list. You usually explain your diet, pans and serving size yourself, then scroll through one long answer with messy hands.</p>
      <h3>Wiskr</h3>
      <p>Best when dinner has to come from what is in the kitchen. Your settings are saved, and the recipe becomes a cook-along. It is still AI, so nobody has tested your exact recipe before you.</p>
    </section>

    <section>
      <h2>Can you trust an AI recipe?</h2>
      <p>Treat it like a recipe from a friend: useful, and worth a quick check. AI can get amounts, times or allergens wrong, and that includes Miso.</p>
      <ul>
        <li><strong>Read it through first.</strong> If an amount looks odd, ask Miso about it before you start.</li>
        <li><strong>Check the temperature, not just the clock.</strong> The <a href="${USDA}" target="_blank" rel="noopener">USDA chart</a> says 165°F (74°C) for all poultry, 160°F (71°C) for ground beef and pork, and 145°F (63°C) for fish.</li>
        <li><strong>Read the labels.</strong> An allergy setting shapes the recipe. It cannot check the packet in your hand.</li>
      </ul>
    </section>

    <section class="cook-cta">
      <h2>What is in your fridge?</h2>
      <p>Tell Miso, and get a recipe built for you. Free to start, in your browser.</p>
      <a class="mise-cta" href="${l.app}">Get started</a>
    </section>

    <section class="faq"><h2>Questions</h2>
${FAQ.map(([q, a]) => `      <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("\n")}
    </section>
    <section class="related"><h2>Keep reading</h2><ul><li><a href="/cook/">What to cook with the ingredients you have</a></li><li><a href="/support/">Help and support</a></li><li><a href="/privacy/">Privacy policy</a></li></ul></section>
  </main>
  ${footer(l)}
  <script type="application/json" id="finder-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
  <script>${finder}</script>
  ${track}
</body>
</html>
`;
}

// Runs in the page. Ranks by how many picked foods a recipe uses, then by how few
// other main foods it needs, then by time. Two posts can share a dish, so repeats are dropped.
// Every link to the app's start page carries the picks as &have=eggs,rice. An app version that
// does not know the setting ignores it.
const finder = `(()=>{
const {foods,posts,recipes}=JSON.parse(document.getElementById('finder-data').textContent);
const box=document.querySelector('.foods'),list=document.querySelector('.finder .idea-list'),found=document.querySelector('.found'),clear=box.querySelector('.clear');
const first=[...list.childNodes],firstText=found.textContent,picked=new Set();
const starts=document.querySelectorAll('a[href*=".renderwiseai.com/first?"]');
const and=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const id=(i,name)=>'idea-'+(i+1)+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
function show(){
  clear.hidden=!picked.size;
  starts.forEach(a=>{const u=new URL(a.href);picked.size?u.searchParams.set('have',[...picked].map(n=>foods[n]).join(',')):u.searchParams.delete('have');a.href=u});
  if(!picked.size){list.replaceChildren(...first);found.textContent=firstText;return}
  const ranked=recipes.map(r=>({r,hit:r[4].filter(n=>picked.has(n))})).filter(x=>x.hit.length)
    .sort((a,b)=>b.hit.length-a.hit.length||a.r[4].length-b.r[4].length||a.r[3]-b.r[3])
    .filter((x,i,a)=>a.findIndex(y=>y.r[2]===x.r[2])===i);
  const all=ranked.filter(x=>x.hit.length===picked.size).length,want=and([...picked].map(n=>foods[n]));
  found.textContent=all?all+(all===1?' recipe uses ':' recipes use ')+want+(all>6?'. The closest six:':':'):'No single recipe here uses '+want+' together. These come closest:';
  list.replaceChildren(...ranked.slice(0,all?Math.min(all,6):6).map(({r,hit})=>{
    const li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('span');
    a.href='/cook/'+posts[r[0]]+'/#'+id(r[1],r[2]);a.textContent=r[2];
    s.textContent=(all?'':'Uses '+and(hit.map(n=>foods[n]))+' · ')+r[3]+' min';
    li.append(a,s);return li}));
}
box.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b===clear){picked.clear();box.querySelectorAll('[aria-pressed]').forEach(x=>x.setAttribute('aria-pressed','false'));box.querySelector('button').focus()}
  else{const n=+b.dataset.food,on=!picked.has(n);on?picked.add(n):picked.delete(n);b.setAttribute('aria-pressed',String(on))}
  show()});
box.hidden=false;
})();`;
