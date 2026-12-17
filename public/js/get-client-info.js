function getClientInfo() {
  const language = navigator.language || navigator.userLanguage;

  const navegadorInputs = Array.from(document.getElementsByClassName('input-navegador'));
  const dispositivoInputs = Array.from(document.getElementsByClassName('input-dispositivo'));
  const soInputs = Array.from(document.getElementsByClassName('input-so'));
  const idiomaInputs = Array.from(document.getElementsByClassName('input-idioma'));

  let browser = "Desconocido";
  let device = "Desktop";
  let platform = navigator.platform || "unknown";

  if (navigator.userAgentData) {
    // Navegadores modernos (Chrome, Edge)
    const brands = navigator.userAgentData.brands;
    const mobile = navigator.userAgentData.mobile;

    device = mobile ? "Mobile" : "Desktop";

    for (const brand of brands) {
      if (/chrome/i.test(brand.brand)) {
        browser = "Google Chrome";
        break;
      }
      if (/edge/i.test(brand.brand)) {
        browser = "Microsoft Edge";
        break;
      }
      if (/opera/i.test(brand.brand)) {
        browser = "Opera";
        break;
      }
    }
  } else {
    // Fallback para navegadores antiguos
    const userAgent = navigator.userAgent.toLowerCase();

    if (/android/.test(userAgent)) device = "Android";
    else if (/iphone|ipad|ipod/.test(userAgent)) device = "iOS";
    else if (/mac/.test(platform)) device = "Mac";
    else if (/win/.test(platform)) device = "Windows";
    else if (/linux/.test(platform)) device = "Linux";

    if (/chrome/.test(userAgent) && !/edge|opr/.test(userAgent)) browser = "Google Chrome";
    else if (/firefox/.test(userAgent)) browser = "Mozilla Firefox";
    else if (/safari/.test(userAgent) && !/chrome/.test(userAgent)) browser = "Safari";
    else if (/opr/.test(userAgent) || /opera/.test(userAgent)) browser = "Opera";
    else if (/edg/.test(userAgent)) browser = "Microsoft Edge";
    else if (/msie|trident/.test(userAgent)) browser = "Internet Explorer";
  }

  navegadorInputs.forEach(input => input.value = browser);
  dispositivoInputs.forEach(input => input.value = device);
  soInputs.forEach(input => input.value = platform);
  idiomaInputs.forEach(input => input.value = language);
}

getClientInfo();
