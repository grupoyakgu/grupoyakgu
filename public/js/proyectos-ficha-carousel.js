$(document).ready(function () {

  const prevAltText = document.getElementById('prevAltText').value
  const nextAltText = document.getElementById('nextAltText').value

  $('.proyectos-ficha-galeria .owl-carousel').owlCarousel({
    items: 1,
    stagePadding: 0,
    loop: true,
    // startPosition: 0,
    // URLhashListener: true,
    nav: true,
    dots: false,
    slideTransition: 'ease-in-out',
    lazyLoad: true,
    autoplay: true,
    autoplayTimeout: 5000,
    autoplayHoverPause: true,
    navSpeed: 800,
    smartSpeed: 1000,
    navText: [
      '<img src="images/svg/prev.svg" alt="' + prevAltText + '">',
      '<img src="images/svg/prev.svg" alt="' + nextAltText + '">'
    ],
    // navContainer: '#custom-nav',
    // center: true,
  });
});
