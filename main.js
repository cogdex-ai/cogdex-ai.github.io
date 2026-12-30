/* example questions on the home page */
document.getElementById("chips").addEventListener("click", function (event) {
  var b = event.target.closest("button");
  if (!b) return;
  this.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
  document.getElementById("q").textContent = b.dataset.q;
  document.getElementById("a").innerHTML = b.dataset.a;
  var s = document.getElementById("s");
  s.textContent = b.dataset.s || "From your saved details";
});
