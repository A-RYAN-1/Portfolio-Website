"use strict";

// element toggle function
const elementToggleFunc = function (elem) {
  elem.classList.toggle("active");
};

// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () {
  elementToggleFunc(sidebar);
});

// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
};

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {
  testimonialsItem[i].addEventListener("click", function () {
    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector(
      "[data-testimonials-title]",
    ).innerHTML;
    modalText.innerHTML = this.querySelector(
      "[data-testimonials-text]",
    ).innerHTML;

    testimonialsModalFunc();
  });
}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);

// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () {
  elementToggleFunc(this);
});

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {
    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    restartPages();
    elementToggleFunc(select);
    filterFunc(selectedValue);
  });
}

// filter variables
// only the Projects tab filters; the Open Source cards are always shown
// (read on every filter, because site-highlights.js replaces the cards once the builds summary arrives)
const projectCards = () => document.querySelectorAll('[data-page="projects"] [data-filter-item]');

const searchInput = document.querySelector("[data-project-search]");
const searchStatus = document.querySelector("[data-project-status]");
let currentCategory = "all";

const projectPager = document.querySelector("[data-project-pager]");
const pageFromAddress = () => siteHighlights.pageFromSearch(location.search, "projects");
let projectPage = pageFromAddress();
const projectHref = (n) =>
  location.pathname + siteHighlights.searchWithPage(location.search, "projects", n) + tabHash.buildHash("projects", currentCategory);

const applyFilters = function () {
  const filterItems = projectCards();
  const matched = [];
  for (let i = 0; i < filterItems.length; i++) {
    const card = {
      category: filterItems[i].dataset.category,
      text: filterItems[i].textContent + " " + (filterItems[i].querySelector("img")?.alt || ""),
    };
    const visible = projectFilter.cardMatches(card, currentCategory, searchInput.value);
    filterItems[i].classList.remove("active");
    if (visible) matched.push(filterItems[i]);
  }
  // no cards yet means the builds summary has not arrived: keep the page asked for and say nothing
  if (!filterItems.length) return;
  const pages = siteHighlights.pageCount(matched.length);
  projectPage = siteHighlights.clampPage(projectPage, pages);
  siteHighlights.pageSlice(matched, projectPage).forEach((card) => card.classList.add("active"));
  siteHighlights.drawPager(projectPager, projectPage, pages, projectHref);
  searchStatus.textContent = projectFilter.resultLabel(matched.length);
};

// a new search or filter starts at page 1
const restartPages = function () {
  projectPage = 1;
  if (pageFromAddress() > 1) history.replaceState(null, "", projectHref(1));
};

projectPager.addEventListener("click", function (e) {
  const a = e.target.closest("a[data-page]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
  e.preventDefault();
  e.stopPropagation();
  projectPage = Number(a.dataset.page);
  history.pushState(null, "", projectHref(projectPage));
  applyFilters();
  document.querySelector('[data-page="projects"] .project-list').scrollIntoView({ block: "start", behavior: "smooth" });
});
window.addEventListener("popstate", function () {
  projectPage = pageFromAddress();
  applyFilters();
});

document.addEventListener("projects:rendered", applyFilters);

const filterFunc = function (selectedValue) {
  currentCategory = selectedValue;
  applyFilters();
};

searchInput.addEventListener("input", function () {
  restartPages();
  applyFilters();
});

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {
  filterBtn[i].addEventListener("click", function (e) {
    // openFromHash clicks these too; only a visitor's click goes back to page 1
    if (e.isTrusted) restartPages();
    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;
  });
}

// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("article[data-page]");

// show one tab: the page and its nav link are matched by name, not by position
const showTab = function (name) {
  for (let i = 0; i < pages.length; i++) {
    pages[i].classList.toggle("active", pages[i].dataset.page === name);
  }
  for (let i = 0; i < navigationLinks.length; i++) {
    navigationLinks[i].classList.toggle("active", navigationLinks[i].dataset.navLink === name);
  }
  window.scrollTo(0, 0);
};

// the Projects filter button for a category, to click it as a visitor would
const filterButtonFor = function (category) {
  for (let i = 0; i < filterBtn.length; i++) {
    if (filterBtn[i].innerText.toLowerCase() === category) return filterBtn[i];
  }
  return filterBtn[0];
};

// deep links: the address holds the tab (#resume) and the Projects filter (#projects-web-development)
const openFromHash = function () {
  const target = tabHash.parseHash(location.hash);
  showTab(target.tab);
  filterButtonFor(target.category).click();
};

const currentTab = function () {
  return document.querySelector("article[data-page].active").dataset.page;
};

// a tab click adds a history entry so back and forward switch tabs
for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {
    const name = this.dataset.navLink;
    showTab(name);
    const hash = tabHash.buildHash(name, currentCategory);
    if (hash !== location.hash) history.pushState(null, "", hash);
  });
}

// a filter click rewrites the address in place
for (let i = 0; i < filterBtn.length; i++) {
  filterBtn[i].addEventListener("click", function () {
    history.replaceState(null, "", tabHash.buildHash(currentTab(), currentCategory));
  });
}
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {
    history.replaceState(null, "", tabHash.buildHash(currentTab(), currentCategory));
  });
}

window.addEventListener("hashchange", openFromHash);
window.addEventListener("popstate", openFromHash);
if (location.hash) openFromHash();

/**
 * BACK TO TOP BUTTON
 * Show/hide button and scroll to top functionality
 */
const backToTopBtn = document.createElement("button");
backToTopBtn.className = "back-to-top";
backToTopBtn.innerHTML = "↑";
backToTopBtn.title = "Back to top";
document.body.appendChild(backToTopBtn);

window.addEventListener("scroll", function () {
  if (window.pageYOffset > 300) {
    backToTopBtn.classList.add("show");
  } else {
    backToTopBtn.classList.remove("show");
  }
});

backToTopBtn.addEventListener("click", function () {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
});
