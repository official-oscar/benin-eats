let favorites = JSON.parse(localStorage.getItem("beninEats_favorites") || "[]");
function toggleFav(id, name, thumb, btn) {
  const i = favorites.findIndex(f => f.idMeal === id);
  if (i >= 0) { favorites.splice(i, 1); if (btn) btn.textContent = "🤍"; }
  else { favorites.push({ idMeal: id, strMeal: name, strMealThumb: thumb }); if (btn) btn.textContent = "❤️"; }
  localStorage.setItem("beninEats_favorites", JSON.stringify(favorites));
}
function renderFavorites() {
  const grid = document.getElementById("favGrid");
  grid.innerHTML = favorites.length ? "" : `<p class="muted">No favorites yet. Tap 🤍 on any recipe.</p>`;
  renderCards(favorites, "favGrid");
}