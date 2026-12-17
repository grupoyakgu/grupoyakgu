function checkScroll() {
  if (window.scrollY > 0) {
  document.body.classList.add('scrolled');
  } else {
  document.body.classList.remove('scrolled');
  }
}

// Detectar scroll al cargar la página
window.addEventListener('load', checkScroll);

// Detectar scroll mientras se hace scroll
window.addEventListener('scroll', checkScroll);