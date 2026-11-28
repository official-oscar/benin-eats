// API 2: Spoonacular - FREE key, only called on demand + cached
const SPOON_KEY = "YOUR_SPOONACULAR_KEY"; // get free key at spoonacular.com/food-api
let nutritionCache = JSON.parse(localStorage.getItem("beninEats_nutritionCache") || "{}");

async function loadNutrition(mealName) {
  const box = document.getElementById("nutBox");
  if (nutritionCache[mealName]) { showNutrition(nutritionCache[mealName]); return; }
  if (SPOON_KEY === "YOUR_SPOONACULAR_KEY") {
    box.innerHTML = `<p class="muted">Add your free Spoonacular key in js/api-spoonacular.js to see live nutrition. Example: 520 kcal • High Protein</p>`;
    return;
  }
  box.textContent = "Loading nutrition...";
  try {
    const s = await fetch(`https://api.spoonacular.com/recipes/complexSearch?query=${encodeURIComponent(mealName)}&number=1&apiKey=${SPOON_KEY}`);
    const sd = await s.json();
    const id = sd.results?.[0]?.id;
    if (!id) throw new Error("not found");
    const n = await fetch(`https://api.spoonacular.com/recipes/${id}/nutritionWidget.json?apiKey=${SPOON_KEY}`);
    const nd = await n.json();
    nutritionCache[mealName] = nd;
    localStorage.setItem("beninEats_nutritionCache", JSON.stringify(nutritionCache));
    showNutrition(nd);
  } catch { box.textContent = "Nutrition not available for this recipe."; }
}
function showNutrition(nd) {
  const getN = (name) => nd.nutrients?.find(x => x.name === name)?.amount || "-";
  const cal = getN("Calories");
  const label = cal > 600 ? "High Calorie" : cal > 400 ? "Balanced" : "Low Calorie";
  document.getElementById("nutBox").innerHTML = `
    <span class="stat"><b>${cal} kcal</b>Calories</span>
    <span class="stat"><b>${getN("Protein")}g</b>Protein</span>
    <span class="stat"><b>${getN("Carbohydrates")}g</b>Carbs</span>
    <span class="stat"><b>${getN("Fat")}g</b>Fat</span>
    <p><span class="badge">${label}</span></p>`;
}
async function findSubstitute(name) {
  const el = document.getElementById("subResult");
  el.innerHTML = `Looking for substitute for <b>${name}</b>...`;
  if (SPOON_KEY === "YOUR_SPOONACULAR_KEY") {
    el.innerHTML = `<p>Example substitutes for <b>${name}</b>: dried shrimp, stock cube, or similar local spice. Add your Spoonacular key for live substitutes.</p>`;
    return;
  }
  try {
    const r = await fetch(`https://api.spoonacular.com/food/ingredients/substitutes?ingredientName=${encodeURIComponent(name)}&apiKey=${SPOON_KEY}`);
    const d = await r.json();
    el.innerHTML = `<p><b>Substitutes for ${name}:</b> ${(d.substitutes || []).slice(0, 3).join(", ") || d.message || "None found"}</p>`;
  } catch { el.innerHTML = "Could not load substitutes."; }
}