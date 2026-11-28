let planner = JSON.parse(localStorage.getItem("beninEats_planner") || "{}");
function addToPlanPrompt() {
  const dayRaw = prompt("Add to which day? Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday");
  if (!dayRaw) return;
  const d = dayRaw.trim().charAt(0).toUpperCase() + dayRaw.trim().slice(1).toLowerCase();
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  if (!days.includes(d)) { alert("Please type a valid day"); return; }
  planner[d] = window.currentMeal;
  localStorage.setItem("beninEats_planner", JSON.stringify(planner));
  buildShopping(); alert(`Added ${window.currentMeal.strMeal} to ${d}`);
}
function renderPlanner() {
  const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
  document.getElementById("plannerList").innerHTML = days.map(d => {
    const m = planner[d];
    return `<div class="day"><b style="min-width:90px">${d}</b>${m ? `<img src="${m.strMealThumb}" alt=""><span>${m.strMeal}</span><button class="btn2" onclick="removeDay('${d}')">Remove</button>` : `<span class="muted">No meal yet</span>`}</div>`;
  }).join("");
}
function removeDay(d) { delete planner[d]; localStorage.setItem("beninEats_planner", JSON.stringify(planner)); buildShopping(); renderPlanner(); }
function clearPlanner() { planner = {}; localStorage.setItem("beninEats_planner", JSON.stringify(planner)); buildShopping(); renderPlanner(); }