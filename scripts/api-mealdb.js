// API 1: TheMealDB - FREE, no key
const MEALDB = "https://www.themealdb.com/api/json/v1/1/";

async function loadMeals(url, label) {
  const statusEl = document.getElementById("status");
  const resultsEl = document.getElementById("results");
  statusEl.textContent = "Loading...";
  resultsEl.innerHTML = "";
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network error");
    const data = await res.json(); // JSON parsing
    if (!data.meals) { statusEl.textContent = "No results found. Try rice, chicken, or yam."; return; }
    statusEl.textContent = label || `${data.meals.length} recipes found`;
    renderCards(data.meals, "results");
  } catch (e) {
    statusEl.textContent = "Error loading recipes. Check your internet and try again.";
  }
}
async function getMealById(id) {
  const res = await fetch(`${MEALDB}lookup.php?i=${id}`);
  const data = await res.json();
  return data.meals[0];
}
// JSON: loop strIngredient1..20, filter empty, pair with measure
function parseIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const mea = meal[`strMeasure${i}`];
    if (ing && ing.trim()) list.push({ name: ing.trim(), measure: (mea || "").trim() });
  }
  return list;
}