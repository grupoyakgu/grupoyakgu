/* Contact form: sends it without leaving the page and shows a message in place of the form. */
(function () {
  var T = {
    es: {
      okTitle: '¡Mensaje enviado!',
      okText: 'Gracias por contactar con Grupo Yakgu. Hemos recibido tus datos y nos pondremos en contacto contigo muy pronto.',
      home: 'Volver al inicio',
      again: 'Enviar otro mensaje',
      errTitle: 'No se ha podido enviar',
      errText: 'Revisa tus datos o inténtalo de nuevo en unos minutos.',
      sending: 'Enviando…'
    },
    en: {
      okTitle: 'Message sent!',
      okText: 'Thank you for contacting Grupo Yakgu. We have received your details and will get back to you very soon.',
      home: 'Back to home',
      again: 'Send another message',
      errTitle: 'We could not send your message',
      errText: 'Please check your details or try again in a few minutes.',
      sending: 'Sending…'
    }
  };
  var t = T[(document.documentElement.lang || 'es').slice(0, 2)] || T.es;

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  function init(form) {
    var content = form.closest('.form-content');
    if (!content) return;
    var header = content.querySelector('.form-header');
    var panel = null;

    function clear() {
      if (panel) { panel.remove(); panel = null; }
    }
    function showForm() {
      clear();
      if (header) header.hidden = false;
      form.hidden = false;
    }
    function show(kind) {
      clear();
      var ok = kind === 'ok';
      panel = el('div', 'form-feedback form-feedback-' + (ok ? 'ok' : 'error'));
      panel.setAttribute('role', ok ? 'status' : 'alert');
      panel.tabIndex = -1;
      panel.appendChild(el('div', 'form-feedback-icon', ok
        ? '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
        : '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 7v6M12 17h.01"/></svg>'));
      panel.appendChild(el('h2', 'form-title', ok ? t.okTitle : t.errTitle));
      panel.appendChild(el('p', 'form-text', ok ? t.okText : t.errText));
      if (ok) {
        var path = location.pathname.replace(/\/$/, '');
        if (path !== '' && path !== '/home') {
          var a = el('a', 'button button-submit form-feedback-btn', t.home);
          a.href = '/';
          panel.appendChild(a);
        }
        var again = el('button', 'form-feedback-link', t.again);
        again.type = 'button';
        again.addEventListener('click', function () { form.reset(); showForm(); });
        panel.appendChild(again);
        if (header) header.hidden = true;
        form.hidden = true;
      } else {
        // keep the form (and what the visitor typed) so the visitor can retry
      }
      content.insertBefore(panel, form);
      panel.focus({ preventScroll: true });
      if (panel.scrollIntoView) panel.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      // let the other submit handlers (phone prefix, double-click guard) run first
      setTimeout(function () {
        clear();
        var btn = form.querySelector('[type="submit"]');
        var label = btn && btn.value;
        if (btn) { btn.disabled = true; btn.value = t.sending; }
        function done(kind) {
          if (btn) { btn.disabled = false; btn.value = label; }
          show(kind);
        }
        fetch(form.getAttribute('action'), {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new URLSearchParams(new FormData(form))
        }).then(function (r) { return r.json().catch(function () { return {}; }); })
          .then(function (j) { done(j && j.ok ? 'ok' : 'error'); })
          .catch(function () { done('error'); });
      }, 0);
    });

    // no-JS fallback / page reloaded after a redirect: /contacto?enviado=ok|error
    var m = /[?&]enviado=(ok|error)/.exec(location.search);
    if (m) {
      show(m[1]);
      if (history.replaceState) history.replaceState(null, '', location.pathname);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('form.formularioclase').forEach(init);
  });
})();
