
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

  // =====================================
  // 4. DASHBOARD NAVIGATION
  // =====================================

  const featureCards = document.querySelectorAll(
    ".feature-card[data-page]"
  );

  featureCards.forEach(function (card) {
    card.addEventListener("click", function () {
      const pageId = card.getAttribute("data-page");
      showPage(pageId);
    });
  });

  // =====================================
  // 5. GRADE 9 SUBJECT NAVIGATION
  // =====================================

  const subjectCards = document.querySelectorAll(
    "#booksPage .feature-card"
  );

  subjectCards.forEach(function (card) {
    card.addEventListener("click", function () {
      const subjectTitle = card.querySelector("h3");
      const titleElement = document.getElementById("subjectTitle");

      if (subjectTitle && titleElement) {
        titleElement.textContent = subjectTitle.textContent;
        showPage("subjectPage");
      }
    });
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
