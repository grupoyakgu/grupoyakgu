// Alerta al usuaio del IE para que no lo use
var isIE = /MSIE|Trident/.test(window.navigator.userAgent);
if (isIE) {
    var warning = document.createElement('div');
    warning.style.position = 'fixed';
    warning.style.top = '0';
    warning.style.left = '0';
    warning.style.right = '0';
    warning.style.zIndex = '9999';
    warning.style.background = '#f44336';
    warning.style.color = 'white';
    warning.style.padding = '15px';
    warning.style.textAlign = 'center';
    warning.style.fontFamily = 'sans-serif';
    warning.innerHTML =
    'Tu navegador está obsoleto y puede no funcionar correctamente. Por favor, usa un navegador moderno como <strong>Chrome, Firefox, Edge o Safari</strong>.';

    document.body.appendChild(warning);
}