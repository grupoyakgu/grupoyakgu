const elements = document.querySelectorAll('.animate-on-scroll');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('animated');
    }
  });
}, {
  rootMargin: '0px 0px -100px 0px',
  threshold: 0.25
});

elements.forEach(el => observer.observe(el));
