// Prevents double submissions: disables the submit button for a few seconds after sending.
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.form').forEach(function (form) {
    form.addEventListener('submit', function () {
      var boton = form.querySelector('.submit-btn, [type="submit"]');
      if (!boton) return;
      boton.disabled = true;
      setTimeout(function () {
        boton.disabled = false;
      }, 10000);
    });
  });
});
