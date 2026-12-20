 
document.addEventListener("DOMContentLoaded", function () {

  "use strict";

  const startBtn = document.getElementById("startBtn");

  const welcomePage = document.getElementById("welcomePage");
  const dashboardPage = document.getElementById("dashboardPage");

  const featureCards = document.querySelectorAll(".feature-card[data-page]");
  const backButtons = document.querySelectorAll("[data-back]");

  // All application pages
  const pageIds = [
    "welcomePage",
    "dashboardPage",
    "booksPage",
    "examsPage",
    "resultsPage",
    "profilePage"
  ];

  function showPage(pageId) {

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) {
      console.error("Kolobo: Page not found:", pageId);
      return;
    }

    pageIds.forEach(function (id) {
      const page = document.getElementById(id);

      if (page) {
        page.hidden = true;
      }
    });

    selectedPage.hidden = false;

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  }

  // Start application
  if (startBtn && welcomePage && dashboardPage) {
    startBtn.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  }

  // Open feature pages
  featureCards.forEach(function (card) {

    card.addEventListener("click", function () {

      const pageId = card.getAttribute("data-page");

      if (pageId) {
        showPage(pageId);
      }

    });

  });

  // Back buttons
  backButtons.forEach(function (button) {

    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });

  });

  console.log("Kolobo Education Hub is ready!");

});
