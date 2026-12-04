const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const expanded = navMenu.classList.toggle("active");
    menuToggle.classList.toggle("active", expanded);
    menuToggle.setAttribute("aria-expanded", expanded);
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navMenu.classList.remove("active");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

function openPreview(url) {
  document.getElementById("previewFrame").src = url;
  document.getElementById("previewModal").style.display = "block";
}

function closePreview() {
  document.getElementById("previewFrame").src = "about:blank";
  document.getElementById("previewModal").style.display = "none";
}
