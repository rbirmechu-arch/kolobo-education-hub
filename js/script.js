 
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  const pageIds = [
    "welcomePage",
    "dashboardPage",
    "booksPage",
    "examsPage",
    "resultsPage",
    "profilePage",
    "authPage"
  ];

  function showPage(pageId) {
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) {
      console.error("Page not found:", pageId);
      return;
    }

    pageIds.forEach(function (id) {
      const page = document.getElementById(id);
      if (page) page.hidden = true;
    });

    selectedPage.hidden = false;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Start application
  const startBtn = document.getElementById("startBtn");

  if (startBtn) {
    startBtn.addEventListener("click", function () {
      const authPage = document.getElementById("authPage");

      showPage(authPage ? "authPage" : "dashboardPage");
    });
  }

  // Dashboard navigation
  document.querySelectorAll(".feature-card[data-page]").forEach(function (card) {
    card.addEventListener("click", function () {
      showPage(card.dataset.page);
    });
  });

  // Back navigation
  document.querySelectorAll("[data-back]").forEach(function (button) {
    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  });

  console.log("Kolobo Education Hub navigation ready!");
});
