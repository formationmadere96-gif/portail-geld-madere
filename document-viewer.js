const files = {
  "livret-geld.pdf": "LIVRET MEMO",
  "fiche-tasss.pdf": "TASSS",
  "fiche-systeme-feu.pdf": "SYSTÈME FEU",
  "fiche-phenomenes-thermiques.pdf": "PHÉNOMÈNES THERMIQUES",
  "fiche-gto-emv.pdf": "GTO ENGAGEMENT EN MILIEU VICIÉ",
  "fiche-parc-stationnement-couvert.pdf": "PARC DE STATIONNEMENT COUVERT",
  "fiche-techniques-respiration.pdf": "TECHNIQUES DE RESPIRATION",
  "fiche-techniques-lance.pdf": "TECHNIQUES DE LANCE",
  "fiche-missions.pdf": "MISSIONS",
  "fiche-composition.pdf": "COMPOSITION",
  "fiche-soiec.pdf": "SOIEC",
  "fiche-smes.pdf": "SMES",
  "fiche-equipement-epi.pdf": "EQUIPEMENT EPI",
  "fiche-inventaire-epi.pdf": "INVENTAIRE",
  "fiche-modifications-geld.pdf": "MISE À JOUR",
  "fiche-lots-geld.pdf": "LOTS GELD",
  "fiche-ari-bi-bouteilles.pdf": "ARI BI BOUTEILLES",
  "fiche-rhinoevac.pdf": "RHINOEVAC",
  "fiche-camera-thermique.pdf": "CAMÉRA THERMIQUE",
  "fiche-camera-attaque.pdf": "CAMÉRA D'ATTAQUE",
  "fiche-halligan-tool.pdf": "HALLIGAN TOOL",
  "fiche-rideau-stop-fumees.pdf": "RIDEAU STOP FUMÉES",
  "fiche-batfan.pdf": "BATFAN",
  "fiche-spiraled.pdf": "SPIRALED",
  "fiche-cle-derivation.pdf": "CLÉ DE DÉRIVATION",
  "fiche-babouin.pdf": "BABOUIN",
  "fiche-fast-board.pdf": "FAST BOARD",
  "fiche-rit-pack.pdf": "RIT PACK",
  "fiche-securisation-point-penetration.pdf": "SÉCURISATION POINT DE PÉNÉTRATION",
  "fiche-balisage.pdf": "BALISAGE",
  "fiche-toxicite-fumees.pdf": "TOXICITÉ DES FUMÉES",
  "fiche-securisation-porte.pdf": "SÉCURISATION DE PORTE",
  "GUIDE-GELD.pdf": "GUIDE GELD",
  "GTO-Engagement-milieu-vicie.pdf": "GTO ENGAGEMENT EN MILIEU VICIÉ",
  "GTO-Sauvegarde-operationnelle.pdf": "GTO SAUVEGARDE OPÉRATIONNELLE",
  "retex-salinieres.pdf": "FEU DE PSC / SALINIERES / BORDEAUX",
  "RETEX-1.pdf": "RETEX 1",
  "RETEX-2.pdf": "RETEX 2",
  "Presentation-GELD.mp4": "PRESENTATION GELD",
  "Techniques-de-lance.mp4": "TECHNIQUES DE LANCE",
  "Rideau-stop-fumees.mp4": "RIDEAU STOP FUMÉES"
};
const name = new URLSearchParams(location.search).get("f");
const documentVersions = {
  "fiche-modifications-geld.pdf": "modifications-15d02518e0aa",
  "fiche-parc-stationnement-couvert.pdf": "psc-ac515e1019ef",
  "fiche-equipement-epi.pdf": "epi-d934e8a14a0b",
  "fiche-lots-geld.pdf": "lots-a47c29a48188",
};
const documentVersion = documentVersions[name];
const documentUrl = documentVersion ? name + "?v=" + documentVersion : name;
const progress = document.querySelector("#loading");
const status = document.querySelector("#status");
const viewer = document.querySelector("#viewer");
const library = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/";

function showError() {
  progress.hidden = true;
  viewer.setAttribute("aria-busy", "false");
  status.textContent = "Le document n’a pas pu être affiché.";
  if (Object.hasOwn(files, name)) {
    const link = document.createElement("a");
    link.href = documentUrl;
    link.textContent = "Ouvrir le fichier";
    status.append(" ", link);
  }
}

async function displayPdf() {
  viewer.setAttribute("aria-busy", "true");
  status.textContent = "Chargement du document complet…";
  const pages = document.createDocumentFragment();
  const pdfjs = await import(library + "legacy/build/pdf.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = library + "legacy/build/pdf.worker.mjs";
  const pdf = await pdfjs.getDocument({
    url: documentUrl,
    cMapUrl: library + "cmaps/",
    cMapPacked: true,
    standardFontDataUrl: library + "standard_fonts/",
    isEvalSupported: false,
  }).promise;
  if (name === "livret-geld.pdf") {
    await displayLivret(pdf);
    viewer.setAttribute("aria-busy", "false");
    status.textContent = "";
    progress.hidden = true;
    return;
  }
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const naturalWidth = page.getViewport({scale: 1}).width;
    const viewport = page.getViewport({scale: viewer.clientWidth / naturalWidth});
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width * ratio);
    canvas.height = Math.ceil(viewport.height * ratio);
    canvas.setAttribute("aria-label", `Page ${number} sur ${pdf.numPages}`);
    await page.render({
      canvasContext: canvas.getContext("2d"),
      viewport,
      transform: [ratio, 0, 0, ratio, 0, 0],
    }).promise;
    pages.append(canvas);
    status.textContent = `Chargement du document complet… ${number} / ${pdf.numPages} pages`;
  }
  viewer.replaceChildren(pages);
  viewer.setAttribute("aria-busy", "false");
  status.textContent = "";
  progress.hidden = true;
}

async function displayLivret(pdf) {
  const pageSlots = document.createDocumentFragment();
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number);
    const size = page.getViewport({scale: 1});
    const slot = document.createElement("section");
    slot.style.aspectRatio = `${size.width} / ${size.height}`;
    slot.setAttribute("aria-label", `Page ${number} sur ${pdf.numPages}`);
    pageSlots.append(slot);
  }
  viewer.replaceChildren(pageSlots);

  const pending = new WeakSet();
  async function renderPage(slot, number) {
    if (slot.firstChild || pending.has(slot)) return;
    pending.add(slot);
    try {
      const page = await pdf.getPage(number);
      const naturalWidth = page.getViewport({scale: 1}).width;
      const viewport = page.getViewport({scale: slot.clientWidth / naturalWidth});
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width * ratio);
      canvas.height = Math.ceil(viewport.height * ratio);
      await page.render({
        canvasContext: canvas.getContext("2d"),
        viewport,
        transform: [ratio, 0, 0, ratio, 0, 0],
      }).promise;
      slot.append(canvas);
    } finally {
      pending.delete(slot);
    }
  }

  await renderPage(viewer.firstElementChild, 1);
  const numbers = new Map(Array.from(viewer.children, (slot, index) => [slot, index + 1]));
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (isIntersecting) {
        renderPage(target, numbers.get(target)).then(() => {
          if (target.dataset.visible === "false") target.replaceChildren();
        }).catch(showError);
      } else {
        target.replaceChildren();
      }
      target.dataset.visible = String(isIntersecting);
    }
  }, {rootMargin: "600px 0px"});
  for (const slot of numbers.keys()) observer.observe(slot);
}

if (!Object.hasOwn(files, name)) {
  showError();
} else {
  document.title = files[name] + " · Portail GELD";
  if (name.endsWith(".mp4")) {
    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "auto";
    video.autoplay = true;
    video.addEventListener("loadedmetadata", () => { progress.hidden = true; }, {once: true});
    video.addEventListener("error", showError, {once: true});
    video.src = name;
    viewer.append(video);
    video.play().catch(error => {
      if (error.name !== "NotAllowedError") return;
      video.muted = true;
      video.play().catch(() => {});
    });
  } else {
    displayPdf().catch(showError);
  }
}

