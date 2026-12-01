"use strict";

(() => {
  const slides = Array.from(document.querySelectorAll(".review-slide"));
  const notes = Array.from(document.querySelectorAll(".speaker-notes"));
  const controls = document.querySelector(".presenter-controls");
  const startButton = document.getElementById("start-presentation");
  const endButton = document.getElementById("end-presentation");
  const previousButton = document.getElementById("previous-slide");
  const nextButton = document.getElementById("next-slide");
  const selector = document.getElementById("slide-select");
  const printButton = document.getElementById("print-slides");
  let current = 0;
  let presenting = false;
  let openBeforePrint = null;

  function linkedIndex() {
    return slides.findIndex(slide => "#" + slide.id === location.hash);
  }

  function showSlide(index, updateUrl) {
    if (index < 0 || index >= slides.length) return;
    current = index;
    slides.forEach((slide, position) => { slide.hidden = position !== current; });
    previousButton.disabled = current === 0;
    nextButton.disabled = current === slides.length - 1;
    selector.value = String(current + 1);
    if (updateUrl && linkedIndex() !== current) {
      history.replaceState(history.state, "", "#" + slides[current].id);
    }
    slides[current].querySelector("h2").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function endPresentation() {
    presenting = false;
    controls.hidden = true;
    document.body.classList.remove("is-presenting");
    slides.forEach(slide => { slide.hidden = false; });
    slides[current].querySelector("h2").focus({ preventScroll: true });
    slides[current].scrollIntoView({ block: "start" });
  }

  startButton.addEventListener("click", () => {
    presenting = true;
    controls.hidden = false;
    document.body.classList.add("is-presenting");
    showSlide(Math.max(0, linkedIndex()), true);
  });
  endButton.addEventListener("click", endPresentation);
  previousButton.addEventListener("click", () => showSlide(current - 1, true));
  nextButton.addEventListener("click", () => showSlide(current + 1, true));
  selector.addEventListener("change", () => showSlide(Number(selector.value) - 1, true));
  window.addEventListener("hashchange", () => {
    if (!presenting) return;
    const index = linkedIndex();
    if (index < 0) endPresentation();
    else showSlide(index, false);
  });
  document.addEventListener("keydown", event => {
    if (!presenting || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      endPresentation();
      return;
    }
    if (event.target.closest("select, input, textarea, [contenteditable=true]")) return;
    const targets = {
      ArrowRight: current + 1,
      PageDown: current + 1,
      ArrowLeft: current - 1,
      PageUp: current - 1,
      Home: 0,
      End: slides.length - 1
    };
    if (Object.prototype.hasOwnProperty.call(targets, event.key)) {
      event.preventDefault();
      showSlide(targets[event.key], true);
    }
  });

  window.addEventListener("beforeprint", () => {
    if (openBeforePrint) return;
    openBeforePrint = notes.map(note => note.open);
    notes.forEach(note => { note.open = true; });
    slides.forEach(slide => { slide.hidden = false; });
  });
  window.addEventListener("afterprint", () => {
    if (!openBeforePrint) return;
    notes.forEach((note, index) => { note.open = openBeforePrint[index]; });
    openBeforePrint = null;
    if (presenting) showSlide(current, false);
  });
  printButton.addEventListener("click", async () => {
    const figures = Array.from(document.querySelectorAll(".review-deck img"));
    figures.forEach(image => { image.loading = "eager"; });
    await Promise.allSettled(figures.map(image => image.decode()));
    window.print();
  });
  document.querySelector(".review-actions").hidden = false;
})();
