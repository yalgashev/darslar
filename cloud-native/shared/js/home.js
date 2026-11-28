(() => {
  "use strict";
  const query = document.getElementById("search");
  const status = document.getElementById("matches");
  const groups = document.querySelectorAll(".group");
  const variants = {"ö": "o", "ğ": "g", "ş": "sh", "ç": "ch"};

  function normalize(text) {
    return text.toLowerCase().normalize("NFC")
      .replace(/[ʻʼ‘’']/g, "")
      .replace(/[öğşç]/g, letter => variants[letter]);
  }

  const items = Array.from(document.querySelectorAll(".group .card"), card => ({
    card, text: normalize(card.textContent)
  }));

  function filterCards() {
    const term = normalize(query.value.trim());
    let count = 0;
    for (const item of items) {
      item.card.hidden = !item.text.includes(term);
      if (!item.card.hidden) count++;
    }
    for (const group of groups) group.hidden = !group.querySelector(".card:not([hidden])");
    status.textContent = count + " ta mavzu";
  }

  query.addEventListener("input", filterCards);
  window.addEventListener("pageshow", filterCards);
  filterCards();
})();
