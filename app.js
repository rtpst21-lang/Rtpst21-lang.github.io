const screens = [...document.querySelectorAll(".screen")];
let previousScreen = "home";
let chapterReturnScreen = "home";

function showScreen(id) {
  screens.forEach(screen => screen.classList.toggle("active", screen.id === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderChapters() {
  const list = document.getElementById("chapter-list");
  list.innerHTML = "";
  APP_CONTENT.chapters.forEach(chapter => {
    const button = document.createElement("button");
    button.className = "chapter-row" + (chapter.unlocked ? "" : " locked");
    button.type = "button";
    button.setAttribute("aria-disabled", String(!chapter.unlocked));
    button.innerHTML = `
      <span class="chapter-number">${chapter.id}</span>
      <span class="chapter-info"><strong>Capítulo ${chapter.id} · Día ${chapter.day}</strong><small>${chapter.unlocked ? chapter.title : "Todavía no disponible"}</small></span>
      <span class="status">${chapter.unlocked ? "ABIERTO" : "🔒"}</span>`;
    button.addEventListener("click", () => {
      if (chapter.unlocked) openChapter(chapter.id, "chapters");
      else showToast("Calmaaaa, aún debes esperar amor...");
    });
    list.appendChild(button);
  });
}

function openChapter(id, returnTo = "home") {
  const chapter = APP_CONTENT.chapters.find(item => item.id === id && item.unlocked);
  if (!chapter) return;
  chapterReturnScreen = returnTo;
  document.getElementById("chapter-kicker").textContent = `DÍA ${chapter.day} · CAPÍTULO ${chapter.id}`;
  document.getElementById("chapter-title").textContent = chapter.title;
  const body = document.getElementById("chapter-body");
  body.replaceChildren();
  (chapter.body || []).forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    body.appendChild(p);
  });
  if (chapter.image) {
    const photo = document.createElement("img");
    photo.className = "chapter-photo";
    photo.src = chapter.image;
    photo.alt = "Fotografía del capítulo uno";
    body.appendChild(photo);
  }
  const chapterSignature = document.getElementById("chapter-signature");
  chapterSignature.textContent = chapter.signature || "";
  chapterSignature.className = chapter.signature && chapter.signature.includes("ELP") ? "signature-elp" : "";
  showScreen("chapter");
}

function showCodeResult(code) {
  const item = APP_CONTENT.codes[code];
  if (!item) return false;
  document.getElementById("memory-date").textContent = item.date || "";
  document.getElementById("memory-icon").textContent = item.icon || "✧";
  document.getElementById("memory-title").textContent = item.title || "Un mensaje para ti";
  const message = document.getElementById("memory-message");
  message.replaceChildren();
  (item.message || []).forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    if (item.sender === "ELP") p.classList.add("elp-message");
    if (item.sender === "SIPRENDISHKA") p.classList.add("siprendishka-message");
    message.appendChild(p);
  });
  const signature = item.sender === "ELP" ? "-ELP★" : item.sender === "SIPRENDISHKA" ? "-◇SIPRENDISHKA◇" : "";
  const signatureNode = document.getElementById("memory-signature");
  signatureNode.textContent = signature;
  signatureNode.className = item.sender === "ELP" ? "signature-elp" : item.sender === "SIPRENDISHKA" ? "signature-siprendishka" : "";
  const memoryImage = document.getElementById("memory-image");
  if (item.image) {
    memoryImage.src = item.image;
    memoryImage.hidden = false;
  } else {
    memoryImage.removeAttribute("src");
    memoryImage.hidden = true;
  }
  showScreen("code-result");
  return true;
}

document.querySelectorAll("[data-screen]").forEach(button => {
  button.addEventListener("click", () => showScreen(button.dataset.screen));
});
document.querySelectorAll("[data-go='chapter']").forEach(button => {
  button.addEventListener("click", () => openChapter(Number(button.dataset.chapter), "home"));
});
document.getElementById("chapter-back").addEventListener("click", () => showScreen(chapterReturnScreen));
document.getElementById("chapter-back-secondary").addEventListener("click", () => showScreen(chapterReturnScreen));

const toast = document.getElementById("toast");
let toastTimer;
function showToast(message, duration = 2800) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), duration);
}

document.getElementById("version-button").addEventListener("click", () => {
  const remaining = timeUntilNextChapter();
  showToast(`Ups! Sigo trabajando en esta página, pero la estaré actualizando en breve.\nFalta este tiempo para el próximo capítulo, amor: ${remaining}`, 5200);
});

// La próxima apertura de capítulo se calcula con la hora real de Guatemala.
const guatemalaClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "America/Guatemala", hour: "2-digit", minute: "2-digit",
  second: "2-digit", hourCycle: "h23"
});
function timeUntilNextChapter() {
  const parts = Object.fromEntries(guatemalaClock.formatToParts(new Date())
    .filter(part => part.type !== "literal").map(part => [part.type, Number(part.value)]));
  const nowSeconds = parts.hour * 3600 + parts.minute * 60 + parts.second;
  const remaining = 86400 - nowSeconds;
  const hours = Math.floor(remaining / 3600);
  const minutes = Math.floor((remaining % 3600) / 60);
  const seconds = remaining % 60;
  return [hours, minutes, seconds].map(value => String(value).padStart(2, "0")).join(":");
}

document.getElementById("secret-star").addEventListener("click", () => {
  showToast("ENCONTRASTE UN SECRETOO", 1800);
  setTimeout(() => showScreen("secret-letter"), 650);
});
document.getElementById("secret-back").addEventListener("click", () => {
  showScreen("home");
  showToast('Codigo: "DUPL"', 3200);
});

document.getElementById("code-form").addEventListener("submit", event => {
  event.preventDefault();
  const code = document.getElementById("code-input").value.trim().toUpperCase();
  const error = document.getElementById("code-error");
  if (!code) {
    error.textContent = "Escribe un código primero.";
    return;
  }
  if (!showCodeResult(code)) {
    error.textContent = "Ese código todavía no tiene un recuerdo asociado.";
    return;
  }
  error.textContent = "";
  document.getElementById("code-input").value = "";
});

// Botón Atrás de Android/navegador: cada pantalla secundaria vuelve a su origen.
const navigationStack = ["home"];
function navigateWithHistory(id) {
  navigationStack.push(id);
  history.pushState({ screen: id }, "");
  showScreen(id);
}
window.addEventListener("popstate", () => {
  const current = navigationStack.pop();
  const target = navigationStack[navigationStack.length - 1] || "home";
  if (current === "chapter") showScreen(chapterReturnScreen);
  else if (current === "code-result") showScreen("codes");
  else showScreen(target);
});

// Inicialización
renderChapters();
showScreen("home");
