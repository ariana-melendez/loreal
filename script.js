const prizeMap = {
  luminosidad: {
    title: "Kit Luminosidad",
    text: "Incluye serum radiante, crema ligera y mascarilla revitalizante para un acabado glow.",
  },
  hidratacion: {
    title: "Kit Hidratacion",
    text: "Incluye gel limpiador, crema profunda y bruma facial para una rutina fresca diaria.",
  },
  noche: {
    title: "Kit Noche",
    text: "Incluye contorno de ojos, ampollas de descanso y balsamo reparador para la noche.",
  },
  makeup: {
    title: "Kit Makeup",
    text: "Incluye labial satinado, mascara de pestanas, base ligera y espejo compacto.",
  },
};

const stats = document.querySelectorAll("[data-stat-target]");
const productCards = document.querySelectorAll(".product-card");
const spinnerItems = document.querySelectorAll("#spinnerTrack span");
const raffleForm = document.getElementById("raffleForm");
const resultCard = document.getElementById("resultCard");
const feedList = document.getElementById("feedList");
const previewButton = document.getElementById("previewButton");
const productGrid = document.getElementById("productGrid");
const drawButton = document.getElementById("drawButton");

let isDrawing = false;

function animateStats() {
  stats.forEach((item) => {
    const target = Number(item.dataset.statTarget);
    let current = 0;
    const step = Math.max(1, Math.ceil(target / 45));

    const tick = () => {
      current = Math.min(target, current + step);
      item.textContent = current.toLocaleString("es-PE");

      if (current < target) {
        window.requestAnimationFrame(tick);
      }
    };

    tick();
  });
}

function setActiveCard(theme) {
  productCards.forEach((card) => {
    const shouldHighlight = card.dataset.theme === theme;
    card.classList.toggle("is-active", shouldHighlight);
  });
}

function addFeedEntry(name, title) {
  const entry = document.createElement("article");
  entry.className = "reveal";
  entry.innerHTML = `<strong>${name}</strong><span>obtuvo ${title}</span>`;

  feedList.prepend(entry);

  while (feedList.children.length > 4) {
    feedList.removeChild(feedList.lastElementChild);
  }
}

function weightedDraw(goal) {
  const themes = Object.keys(prizeMap);
  const pool = [goal, goal, ...themes];
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
}

function updateResult(name, theme) {
  const prize = prizeMap[theme];
  resultCard.classList.remove("reveal");
  void resultCard.offsetWidth;
  resultCard.classList.add("reveal");
  resultCard.innerHTML = `
    <p class="result-kicker">Participacion confirmada</p>
    <h3>${name}, te toco el ${prize.title}</h3>
    <p class="result-text">${prize.text}</p>
  `;

  setActiveCard(theme);
  addFeedEntry(name, prize.title);
}

function runSpinner(theme) {
  return new Promise((resolve) => {
    let cycles = 0;
    const totalCycles = 11;
    const keys = Object.keys(prizeMap);

    spinnerItems.forEach((item) => {
      item.classList.remove("is-selected", "is-spinning");
    });

    const interval = window.setInterval(() => {
      const activeIndex = cycles % spinnerItems.length;

      spinnerItems.forEach((item, index) => {
        item.classList.toggle("is-spinning", index === activeIndex);
      });

      cycles += 1;

      if (cycles > totalCycles) {
        window.clearInterval(interval);
        const finalIndex = keys.indexOf(theme);

        spinnerItems.forEach((item, index) => {
          item.classList.remove("is-spinning");
          item.classList.toggle("is-selected", index === finalIndex);
        });

        resolve();
      }
    }, 120);
  });
}

function focusShowcase() {
  productGrid.scrollIntoView({ behavior: "smooth", block: "center" });
  productCards.forEach((card, index) => {
    window.setTimeout(() => {
      card.classList.remove("reveal");
      void card.offsetWidth;
      card.classList.add("reveal");
    }, index * 100);
  });
}

previewButton.addEventListener("click", focusShowcase);

raffleForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isDrawing) {
    return;
  }

  const formData = new FormData(raffleForm);
  const name = String(formData.get("name") || "").trim();
  const goal = String(formData.get("goal") || "");

  if (!name || !goal) {
    raffleForm.reportValidity();
    return;
  }

  isDrawing = true;
  drawButton.disabled = true;
  drawButton.textContent = "Sorteando...";

  const resultTheme = weightedDraw(goal);
  await runSpinner(resultTheme);
  updateResult(name, resultTheme);

  drawButton.disabled = false;
  drawButton.textContent = "Volver a probar";
  isDrawing = false;
});

animateStats();
