(() => {
  const pages = ["index", "enter", "enter2", "enter3", "enter4", "enter5"];
  const currentPage = document.body.dataset.petalPage;
  const storageKey = "midnightRoseHunt";
  const hunt = document.createElement("aside");
  hunt.className = "petal-hunt";
  hunt.setAttribute("aria-label", "Rose petal hunt progress");
  hunt.innerHTML = '<p class="petal-hunt-count" id="petalHuntCount" role="status" aria-live="polite"></p><p class="petal-hunt-message" id="petalHuntMessage"></p>';
  document.body.append(hunt);

  const count = document.getElementById("petalHuntCount");
  const message = document.getElementById("petalHuntMessage");
  const target = document.createElement("button");
  target.className = "petal-hunt-target";
  target.type = "button";
  target.setAttribute("aria-label", "Catch this page's rose petal");
  document.body.append(target);

  if (!pages.includes(currentPage)) {
    message.textContent = "This page is not part of the rose hunt.";
    target.hidden = true;
    console.error(`Unknown rose hunt page: ${currentPage}`);
    return;
  }

  function readCaughtPages() {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return [];

    const caughtPages = JSON.parse(saved);
    if (!Array.isArray(caughtPages) || !caughtPages.every(page => pages.includes(page))) {
      throw new Error("Saved rose hunt progress is invalid.");
    }
    return [...new Set(caughtPages)];
  }

  let caughtPages;
  try {
    caughtPages = readCaughtPages();
  } catch (error) {
    console.error("Could not load rose hunt progress.", error);
    message.textContent = "The rose hunt could not load its saved progress.";
    target.hidden = true;
    return;
  }

  function showFinalRose() {
    const main = document.querySelector("main");
    const rewards = document.getElementById("rewards");
    if (!main || !rewards) return;

    document.getElementById("loveMessage").textContent = "You found every petal. Here's your rose.";
    rewards.hidden = false;
    main.classList.add("complete");
  }

  function renderProgress() {
    count.textContent = `Petals found: ${caughtPages.length} / ${pages.length}`;
    if (caughtPages.length === pages.length) {
      target.hidden = true;
      if (currentPage === "enter5") {
        message.textContent = "Your rose is complete.";
        showFinalRose();
      } else {
        message.textContent = "All petals found! Visit the final page for your rose.";
      }
      return;
    }

    if (caughtPages.includes(currentPage)) {
      target.hidden = true;
      message.textContent = `This page's petal is safe. Find the others: ${caughtPages.length} of ${pages.length}.`;
      return;
    }

    target.hidden = false;
    message.textContent = "Catch the wandering petal on this page.";
  }

  function movePetal() {
    const margin = 32;
    const x = margin + Math.random() * Math.max(0, innerWidth - margin * 2);
    const y = margin + Math.random() * Math.max(0, innerHeight - margin * 2);
    target.style.left = `${x}px`;
    target.style.top = `${y}px`;
  }

  target.addEventListener("click", () => {
    if (caughtPages.includes(currentPage)) return;

    caughtPages.push(currentPage);
    try {
      localStorage.setItem(storageKey, JSON.stringify(caughtPages));
    } catch (error) {
      caughtPages.pop();
      console.error("Could not save rose hunt progress.", error);
      message.textContent = "Your petal could not be saved. Check browser storage and try again.";
      return;
    }
    renderProgress();
  });

  const replay = document.getElementById("replay");
  if (replay) {
    replay.addEventListener("click", () => {
      try {
        localStorage.removeItem(storageKey);
      } catch (error) {
        console.error("Could not reset rose hunt progress.", error);
        message.textContent = "The hunt could not be reset. Check browser storage and try again.";
        return;
      }
      window.location.reload();
    });
  }

  renderProgress();
  if (!target.hidden) {
    movePetal();
    window.setInterval(() => {
      if (!target.hidden) movePetal();
    }, 2400);
  }
})();
