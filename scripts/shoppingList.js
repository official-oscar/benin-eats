let shopping = JSON.parse(localStorage.getItem("beninEats_shoppingList") || "[]");
function buildShopping() {
  let list = [];
  Object.values(planner).forEach(m => {
    parseIngredients(m).forEach(x => list.push({ name: x.name.toLowerCase(), label: `${x.measure} ${x.name}`, checked: false }));
  });
  const map = {}; list.forEach(x => { if (!map[x.name]) map[x.name] = x; });
  shopping = Object.values(map);
  localStorage.setItem("beninEats_shoppingList", JSON.stringify(shopping));
}
function renderShopping() {
  const el = document.getElementById("shoppingList");
  if (!shopping.length) { el.innerHTML = `<p class="muted">Your shopping list is empty. Add meals to your planner first.</p>`; return; }
  el.innerHTML = shopping.map((x, i) => `<label style="display:block;padding:8px 0"><input type="checkbox" ${x.checked ? "checked" : ""} onchange="toggleShop(${i},this.checked)"> <span style="${x.checked ? "text-decoration:line-through;color:#999" : ""}">${x.label}</span></label>`).join("");
}
function toggleShop(i, v) { shopping[i].checked = v; localStorage.setItem("beninEats_shoppingList", JSON.stringify(shopping)); renderShopping(); }
function addCustom() {
  const input = document.getElementById("customItem");
  const v = input.value.trim(); if (!v) return;
  shopping.push({ name: v.toLowerCase(), label: v, checked: false });
  localStorage.setItem("beninEats_shoppingList", JSON.stringify(shopping));
  input.value = ""; renderShopping();
}
function clearChecked() { shopping = shopping.filter(x => !x.checked); localStorage.setItem("beninEats_shoppingList", JSON.stringify(shopping)); renderShopping(); }