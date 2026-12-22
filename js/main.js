/* ==========================================================
   TITAN GROUP TECH - Comportamento do site
   Sem dependências externas, sem rastreamento, sem backend.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Configuração (altere aqui telefone/e-mail do formulário) ---------- */
  var CONFIG = {
    email: 'comercial@titangrouptech.com.br',
    whatsapp: '5511976239215',
    form: {
      // 'mailto'  = abre o aplicativo de e-mail do visitante (versão atual, estática)
      // 'backend' = futuro: enviar para um servidor ou serviço de formulários
      mode: 'mailto',
      endpoint: null // exemplo futuro: 'https://seu-servico.exemplo/enviar'
    },
    maxMailtoLength: 1900 // limite seguro de tamanho para links mailto
  };

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Ano automático no rodapé ---------- */
  var ano = $('#ano');
  if (ano) { ano.textContent = String(new Date().getFullYear()); }

  /* ---------- Menu responsivo ---------- */
  var toggle = $('.nav-toggle');
  var menu = $('#menu');

  function setMenu(open, focusToggle) {
    if (!toggle || !menu) { return; }
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    if (!open && focusToggle) { toggle.focus(); }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menu.classList.contains('is-open'));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) { setMenu(false, true); }
    });
    document.addEventListener('click', function (e) {
      if (menu.classList.contains('is-open') && !e.target.closest('.site-header')) { setMenu(false); }
    });
    var desktop = window.matchMedia('(min-width: 901px)');
    var onDesktop = function (e) { if (e.matches) { setMenu(false); } };
    if (desktop.addEventListener) { desktop.addEventListener('change', onDesktop); }
    else if (desktop.addListener) { desktop.addListener(onDesktop); }
  }

  /* ---------- Cabeçalho com sombra e botão "voltar ao topo" ---------- */
  var header = $('.site-header');
  var toTop = $('.to-top');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (header) { header.classList.toggle('is-scrolled', y > 8); }
    if (toTop) { toTop.classList.toggle('is-visible', y > 600); }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? 'auto' : 'smooth' });
      var brand = $('.brand');
      if (brand) { brand.focus({ preventScroll: true }); }
    });
  }

  /* ---------- Indicador de navegação (seção atual) ---------- */
  var navLinks = $$('.nav-list a');
  var byId = {};
  navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  function setActive(id) {
    navLinks.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (byId[id]) { byId[id].setAttribute('aria-current', 'location'); }
  }

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { setActive(entry.target.id); }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    Object.keys(byId).forEach(function (id) {
      var sec = document.getElementById(id);
      if (sec) { sectionObserver.observe(sec); }
    });
  }

  /* ---------- Animações discretas de entrada ---------- */
  var revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Formulário de contato (versão estática: mailto) ---------- */
  var form = $('#form-contato');
  var status = $('#form-status');
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    nome: function (v) {
      return v.trim().length >= 2 ? '' : 'Informe seu nome.';
    },
    email: function (v) {
      v = v.trim();
      if (!v) { return 'Informe seu e-mail.'; }
      return EMAIL_RE.test(v) ? '' : 'Informe um e-mail válido, como nome@empresa.com.br.';
    },
    telefone: function (v) {
      v = v.trim();
      if (!v) { return ''; } // campo opcional
      var digits = v.replace(/\D/g, '');
      var okChars = /^[\d\s()+\-.]+$/.test(v);
      return (okChars && digits.length >= 10 && digits.length <= 13)
        ? '' : 'Informe um telefone válido com DDD, por exemplo (11) 90000-0000.';
    },
    servico: function (v) {
      return v ? '' : 'Selecione o serviço de interesse.';
    },
    mensagem: function (v) {
      return v.trim().length >= 10 ? '' : 'Escreva uma mensagem com pelo menos 10 caracteres.';
    }
  };

  function fieldParts(name) {
    return { el: $('#' + name), err: $('#erro-' + name) };
  }

  function setError(name, message) {
    var p = fieldParts(name);
    if (!p.el) { return; }
    if (p.err) { p.err.textContent = message; }
    if (message) { p.el.setAttribute('aria-invalid', 'true'); }
    else { p.el.removeAttribute('aria-invalid'); }
  }

  function validateField(name) {
    var p = fieldParts(name);
    var message = rules[name](p.el.value);
    setError(name, message);
    return message === '';
  }

  function setStatus(message, kind) {
    if (!status) { return; }
    status.textContent = message;
    status.className = 'form-status' + (kind ? ' is-' + kind : '');
  }

  function readData() {
    var get = function (id) { return ($('#' + id).value || '').trim(); };
    return {
      nome: get('nome'), empresa: get('empresa'), email: get('email'),
      telefone: get('telefone'), servico: get('servico'), mensagem: get('mensagem')
    };
  }

  function buildMailto(d) {
    var nl = '\r\n';
    var subject = 'Orçamento pelo site - ' + d.servico;
    var body = [
      'Olá! Conheci a TITAN GROUP TECH pelo site e gostaria de solicitar um orçamento.',
      '',
      'Nome: ' + d.nome,
      'Empresa: ' + (d.empresa || 'Não informada'),
      'E-mail: ' + d.email,
      'Telefone: ' + (d.telefone || 'Não informado'),
      'Serviço de interesse: ' + d.servico,
      '',
      'Mensagem:',
      d.mensagem
    ].join(nl);
    return 'mailto:' + CONFIG.email +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
  }

  // Abre o aplicativo de e-mail do visitante clicando em um link temporário
  function openMailClient(url) {
    var a = document.createElement('a');
    a.href = url;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  var submitHandlers = {
    // Versão atual: nada é enviado a servidor algum
    mailto: function (data) {
      var url = buildMailto(data);
      if (url.length > CONFIG.maxMailtoLength) {
        setStatus('Sua mensagem ficou longa demais para o e-mail automático. Resuma o texto ou fale pelo WhatsApp.', 'error');
        setError('mensagem', 'Reduza o tamanho da mensagem.');
        $('#mensagem').focus();
        return;
      }
      openMailClient(url);
      setStatus('Abrindo o seu aplicativo de e-mail… Confirme o envio por lá. Se nada abrir, escreva para ' +
        CONFIG.email + ' ou fale pelo WhatsApp.', 'ok');
    },
    // Futuro: ative com CONFIG.form.mode = 'backend' e preencha CONFIG.form.endpoint
    backend: function (data) {
      if (!CONFIG.form.endpoint) {
        setStatus('O envio pelo servidor ainda não foi configurado.', 'error');
        return;
      }
      setStatus('Enviando…', '');
      window.fetch(CONFIG.form.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) {
        if (!r.ok) { throw new Error('HTTP ' + r.status); }
        setStatus('Mensagem enviada com sucesso. Obrigado pelo contato!', 'ok');
        form.reset();
      }).catch(function () {
        setStatus('Não foi possível enviar agora. Tente novamente ou fale pelo WhatsApp.', 'error');
      });
    }
  };

  if (form) {
    Object.keys(rules).forEach(function (name) {
      var p = fieldParts(name);
      if (!p.el) { return; }
      p.el.addEventListener('blur', function () {
        if (p.el.value !== '' || p.el.hasAttribute('required')) { validateField(name); }
      });
      p.el.addEventListener('input', function () {
        if (p.el.getAttribute('aria-invalid') === 'true') { validateField(name); }
      });
      p.el.addEventListener('change', function () {
        if (p.el.getAttribute('aria-invalid') === 'true') { validateField(name); }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setStatus('', '');

      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        if (!validateField(name) && !firstInvalid) { firstInvalid = name; }
      });

      if (firstInvalid) {
        setStatus('Corrija os campos destacados e tente novamente.', 'error');
        fieldParts(firstInvalid).el.focus();
        return;
      }
      (submitHandlers[CONFIG.form.mode] || submitHandlers.mailto)(readData());
    });
  }

  /* ---------- TITAN EXPRESS: pedido de ajuda pelo WhatsApp ---------- */
  var exForm = $('#form-express');
  if (exForm) {
    var exBtn = $('#ex-enviar');
    var exStatus = $('#ex-status');
    var exProblema = $('#ex-problema');
    var exNome = $('#ex-nome');
    var exLocal = $('#ex-local');
    var exHorario = $('#ex-horario');

    var exTipo = function () {
      var r = $('input[name="ex-tipo"]:checked', exForm);
      return r ? r.value : 'Não sei qual preciso';
    };
    var exMensagem = function () {
      var t = exTipo();
      return [
        'Olá! Preciso de suporte técnico pela TITAN EXPRESS.',
        '',
        'Meu problema é:',
        exProblema.value || 'Não informado',
        '',
        'Tipo de atendimento:',
        t === 'Não sei qual preciso' ? 'Não sei qual preciso (gostaria de orientação)' : t,
        '',
        'Minha localização:',
        exLocal.value.trim() || 'Não informada',
        '',
        'Meu nome: ' + (exNome.value.trim() || 'Não informado'),
        'Melhor horário: ' + (exHorario.value.trim() || 'Não informado'),
        '',
        'Gostaria de verificar a disponibilidade e receber um orçamento.'
      ].join('\n');
    };
    var exAtualiza = function () {
      exBtn.setAttribute('href', 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(exMensagem()));
    };
    var exErro = function (id, msg, el) {
      var e = $('#erro-' + id);
      if (e) { e.textContent = msg; }
      if (msg) { el.setAttribute('aria-invalid', 'true'); } else { el.removeAttribute('aria-invalid'); }
    };

    ['input', 'change'].forEach(function (ev) { exForm.addEventListener(ev, exAtualiza); });
    exAtualiza();

    $$('.ex-pick').forEach(function (b) {
      b.addEventListener('click', function () {
        exProblema.value = b.getAttribute('data-problema');
        if (b.getAttribute('data-tipo') === 'presencial') { $('#ex-tipo-presencial').checked = true; }
        exErro('ex-problema', '', exProblema);
        exAtualiza();
        var alvo = $('#express-solicitar');
        if (alvo) { alvo.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' }); }
        window.setTimeout(function () { exNome.focus({ preventScroll: true }); }, prefersReducedMotion.matches ? 0 : 450);
      });
    });

    exBtn.addEventListener('click', function (e) {
      var ok = true;
      var primeiro = null;
      exErro('ex-problema', '', exProblema); exErro('ex-nome', '', exNome); exErro('ex-local', '', exLocal);
      if (!exProblema.value) { exErro('ex-problema', 'Selecione o problema.', exProblema); ok = false; primeiro = primeiro || exProblema; }
      if (exNome.value.trim().length < 2) { exErro('ex-nome', 'Informe seu nome.', exNome); ok = false; primeiro = primeiro || exNome; }
      if (exTipo() === 'Presencial' && !exLocal.value.trim()) { exErro('ex-local', 'Para atendimento presencial, informe a cidade ou o bairro.', exLocal); ok = false; primeiro = primeiro || exLocal; }
      if (!ok) {
        e.preventDefault();
        exStatus.textContent = 'Corrija os campos destacados e tente novamente.';
        exStatus.className = 'form-status is-error';
        if (primeiro) { primeiro.focus(); }
        return;
      }
      exAtualiza();
      exStatus.textContent = 'Abrindo o WhatsApp com a sua mensagem. Envie por lá para falarmos sobre diagnóstico, orçamento e disponibilidade.';
      exStatus.className = 'form-status is-ok';
    });
  }
})();
