
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  // =====================================
  // 1. APPLICATION PAGES
  // =====================================

  const pageIds = [
    "welcomePage",
    "dashboardPage",
    "booksPage",
    "subjectPage",
    "examsPage",
    "resultsPage",
    "profilePage",
    "authPage"
  ];

  // =====================================
  // 2. PAGE NAVIGATION FUNCTION
  // =====================================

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

  // =====================================
  // 3. GET STARTED BUTTON
  // =====================================

  const startBtn = document.getElementById("startBtn");
  const authPage = document.getElementById("authPage");

  if (startBtn) {
    startBtn.addEventListener("click", function () {
      showPage(authPage ? "authPage" : "dashboardPage");
    });
  }

// DASHBOARD NAVIGATION - FIXED
document.addEventListener("click", function (event) {
  const card = event.target.closest(".feature-card[data-page]");

  if (!card) return;

  const pageId = card.getAttribute("data-page");

  if (pageId) {
    showPage(pageId);
  }
});
  
  // =====================================
  // 6. BACK TO BOOKS
  // =====================================

  const backToBooks = document.getElementById("backToBooks");

  if (backToBooks) {
    backToBooks.addEventListener("click", function () {
      showPage("booksPage");
    });
  }

  // =====================================
  // 7. GENERAL BACK BUTTONS
  // =====================================

  document.querySelectorAll("[data-back]").forEach(function (button) {
    button.addEventListener("click", function () {
      showPage("dashboardPage");
    });
  });

  // =====================================
  // 8. INITIAL APPLICATION STATUS
  // =====================================

  console.log("Kolobo Education Hub is ready!");
  console.log("Books and subject navigation enabled!");

});
