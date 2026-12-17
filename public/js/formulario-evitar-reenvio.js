document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.form').forEach(function(form) {
        form.addEventListener('submit', function() {
          var boton = form.querySelector('.submit-btn');
            boton.disabled = true;
            setTimeout(() => {
                boton.disabled = false;
            }, 10000);
        })
    })
})