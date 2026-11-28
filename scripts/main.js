// Events: DOMContentLoaded, click, input, keydown, change, onload
let recent = JSON.parse(localStorage.getItem("beninEats_recentSearches") || "[]");
let spotsData = [];

document.addEventListener("DOMContentLoaded", () => {
  // Navigation - event delegation
  document.querySelectorAll("[data-page]").forEach(btn => btn.addEventListener("click", () => showPage(btn.dataset.page, btn)));
  document.getElementById("searchBtn").addEventListener("click", searchMeals);
  document.getElementById("searchInput").addEventListener("keydown", e => { if (e.key === "Enter") searchMeals(); });
  document.getElementById("randomBtn").addEventListener("click", randomMeal);
  document.getElementById("clearPlannerBtn").addEventListener("click", clearPlanner);
  document.getElementById("addCustomBtn").addEventListener("click", addCustom);
  document.getElementById("printBtn").addEventListener("click", () => window.print());
  document.getElementById("clearCheckedBtn").addEventListener("click", clearChecked);
  document.querySelectorAll("[data-spot]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-spot]").forEach(x => x.classList.remove("active")); b.classList.add("active"); renderSpots(b.dataset.spot);
  }));
  buildChips(); updateRecent(); loadSpots();
  loadMeals("https://www.themealdb.com/api/json/v1/1/search.php?s=chicken", "Popular: Chicken");
});

function showPage(id, btn) {
  ["home","detail","planner","shopping","spots","favorites"].forEach(p => document.getElementById("page-" + p).classList.add("hidden"));
  document.getElementById("page-" + id).classList.remove("hidden");
  if (btn && btn.closest("nav")) { document.querySelectorAll("nav button").forEach(b => b.classList.remove("active")); btn.classList.add("active"); }
  if (id === "planner") renderPlanner();
  if (id === "shopping") renderShopping();
  if (id === "spots") renderSpots("All");
  if (id === "favorites") renderFavorites();
  window.scrollTo(0, 0);
}
function buildChips() {
  const cats = ["Beef","Chicken","Vegetarian","Seafood","Dessert","Pasta","Vegan","Breakfast"];
  document.getElementById("chips").innerHTML = cats.map(c => `<button class="chip" data-cat="${c}">${c}</button>`).join("");
  document.querySelectorAll("[data-cat]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-cat]").forEach(x => x.classList.remove("active")); b.classList.add("active");
    loadMeals(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${b.dataset.cat}`, `Category: ${b.dataset.cat}`);
  }));
}
function searchMeals() {
  const q = document.getElementById("searchInput").value.trim(); if (!q) return;
  recent = [q, ...recent.filter(x => x !== q)].slice(0, 5);
  localStorage.setItem("beninEats_recentSearches", JSON.stringify(recent));
  updateRecent();
  loadMeals(`https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(q)}`, `Results for "${q}"`);
}
function updateRecent() { document.getElementById("recentList").textContent = recent.length ? recent.join(", ") : "none yet"; }
async function randomMeal() {
  const res = await fetch("https://www.themealdb.com/api/json/v1/1/random.php");
  const data = await res.json(); openDetail(data.meals[0].idMeal);
}
function renderCards(meals, targetId) {
  document.getElementById(targetId).innerHTML = meals.map(m => {
    const fav = favorites.some(f => f.idMeal === m.idMeal) ? "❤️" : "🤍";
    const safeName = m.strMeal.replace(/'/g, "");
    return `<div class="card"><img src="${m.strMealThumb}" alt="${m.strMeal}" data-detail="${m.idMeal}">
    <div class="card-body"><button class="heart" data-fav="${m.idMeal}" data-name="${safeName}" data-thumb="${m.strMealThumb}">${fav}</button>
    <b data-detail="${m.idMeal}">${m.strMeal}</b><br><span class="badge">${m.strCategory || "Recipe"}</span><span class="badge2">${m.strArea || "World"}</span></div></div>`;
  }).join("");
  // Events on dynamically created cards
  document.querySelectorAll(`#${targetId} [data-detail]`).forEach(el => el.addEventListener("click", () => openDetail(el.dataset.detail)));
  document.querySelectorAll(`#${targetId} [data-fav]`).forEach(el => el.addEventListener("click", (e) => { e.stopPropagation(); toggleFav(el.dataset.fav, el.dataset.name, el.dataset.thumb, el); }));
}
async function openDetail(id) {
  showPage("detail");
  document.getElementById("detail").innerHTML = "Loading recipe...";
  const m = await getMealById(id);
  const ingredients = parseIngredients(m);
  window.currentMeal = m;
  document.getElementById("detail").innerHTML = `
    <div class="flex"><img src="${m.strMealThumb}" alt="${m.strMeal}"><div><h2>${m.strMeal}</h2>
    <span class="badge">${m.strCategory}</span><span class="badge2">${m.strArea}</span>
    <p><button class="btn" id="saveFavBtn">❤️ Save Favorite</button> <button class="btn2" id="addPlanBtn">📅 Add to Plan</button></p>
    <p><a href="${m.strYoutube || "#"}" target="_blank">▶ Watch on YouTube</a></p></div></div>
    <div class="tabs"><button class="active" data-tab="ing">Ingredients</button><button data-tab="ins">Instructions</button><button data-tab="nut">Nutrition</button></div>
    <div id="tab-ing" class="panel"><h3>Ingredients (${ingredients.length})</h3>
    ${ingredients.map(x => `<label style="display:block;padding:6px 0"><input type="checkbox"> ${x.measure} ${x.name} <button data-sub="${x.name}">Find Substitute</button></label>`).join("")}
    <div id="subResult"></div></div>
    <div id="tab-ins" class="panel hidden"><h3>Instructions</h3><p style="white-space:pre-line;line-height:1.7">${m.strInstructions}</p></div>
    <div id="tab-nut" class="panel hidden"><div id="nutBox">Loading...</div></div>`;
  document.getElementById("saveFavBtn").addEventListener("click", (e) => toggleFav(m.idMeal, m.strMeal, m.strMealThumb, e.target));
  document.getElementById("addPlanBtn").addEventListener("click", addToPlanPrompt);
  document.querySelectorAll("[data-tab]").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("[data-tab]").forEach(x => x.classList.remove("active")); b.classList.add("active");
    ["ing","ins","nut"].forEach(t => document.getElementById("tab-" + t).classList.add("hidden"));
    document.getElementById("tab-" + b.dataset.tab).classList.remove("hidden");
    if (b.dataset.tab === "nut") loadNutrition(m.strMeal);
  }));
  document.querySelectorAll("[data-sub]").forEach(b => b.addEventListener("click", () => findSubstitute(b.dataset.sub)));
}
async function loadSpots() {
  try { const res = await fetch("data/benin-spots.json"); spotsData = await res.json(); }
  catch { spotsData = []; }
}
function renderSpots(filter) {
  const list = filter === "All" ? spotsData : spotsData.filter(s => s.type === filter);
  document.getElementById("spotsList").innerHTML = list.map(s => `<div class="panel spot"><b>${s.name}</b> <span class="badge">${s.type}</span><span class="badge2">${s.area}</span><p><b>What to buy:</b> ${s.whatToBuy}</p><p><b>Best days:</b> ${s.bestDays} • <b>Price:</b> ${s.priceLevel}</p><p class="muted">${s.notes}</p></div>`).join("");
}