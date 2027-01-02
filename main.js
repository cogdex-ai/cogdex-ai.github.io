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

// A large play button until the demo starts; without JavaScript the video keeps its own controls.
for (const box of document.querySelectorAll(".demo-video")) {
  const video = box.querySelector("video"), button = box.querySelector("button");
  video.controls = false;
  button.hidden = false;
  button.addEventListener("click", () => {
    button.hidden = true;
    video.controls = true;
    video.focus();
    video.play().catch(() => {});
  });
}
