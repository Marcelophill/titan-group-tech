/* ==========================================================
   TITAN GROUP TECH - Comportamento do site
   Sem dependências externas. Os formulários enviam a mensagem direto ao e-mail comercial pelo serviço FormSubmit. A medição de visitas é anônima (Cloudflare Web Analytics, no HTML).
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Configuração (altere aqui telefone/e-mail do formulário) ---------- */
  var CONFIG = {
    email: 'comercial@titangrouptech.com.br',
    form: {
      // 'backend' = envia direto pelo serviço de formulários (FormSubmit) para o e-mail comercial
      // 'mailto'  = abre o aplicativo de e-mail do visitante (alternativa)
      mode: 'backend',
      endpoint: 'https://formsubmit.co/ajax/comercial@titangrouptech.com.br'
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

  /* A página atual é marcada no menu pelo próprio HTML (aria-current="page"). */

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

  /* ---------- Formulário de contato (envio direto) ---------- */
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
        setStatus('Sua mensagem ficou longa demais para o e-mail automático. Resuma o texto ou escreva direto para ' + CONFIG.email + '.', 'error');
        setError('mensagem', 'Reduza o tamanho da mensagem.');
        $('#mensagem').focus();
        return;
      }
      openMailClient(url);
      setStatus('Abrindo o seu aplicativo de e-mail… Confirme o envio por lá. Se nada abrir, escreva para ' +
        CONFIG.email + '.', 'ok');
    },
    // Envio direto pelo serviço de formulários (FormSubmit), sem abrir o aplicativo de e-mail
    backend: function (data) {
      var btn = form.querySelector('button[type="submit"]');
      setStatus('Enviando…', '');
      if (btn) { btn.disabled = true; }
      postJson({
        _subject: 'Orçamento pelo site - ' + data.servico,
        _template: 'table',
        _captcha: 'false',
        name: data.nome,
        email: data.email,
        empresa: data.empresa || 'Não informada',
        telefone: data.telefone || 'Não informado',
        servico: data.servico,
        mensagem: data.mensagem
      }).then(function () {
        setStatus('Mensagem enviada com sucesso! Responderemos pelo e-mail informado.', 'ok');
        form.reset();
      }).catch(function (err) {
        if (window.console) { console.error('Envio do formulário falhou:', err); }
        setStatus('Não foi possível enviar agora. Tente novamente ou escreva para ' + CONFIG.email + '.', 'error');
      }).then(function () {
        if (btn) { btn.disabled = false; }
      });
    }
  };

  // Envia um JSON ao serviço de formulários e confirma que ele aceitou
  function postJson(payload) {
    return window.fetch(CONFIG.form.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) { throw new Error('HTTP ' + r.status); }
      return r.json();
    }).then(function (j) {
      if (!(j && (j.success === true || j.success === 'true'))) { throw new Error('recusado'); }
      return j;
    });
  }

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
      try {
        (submitHandlers[CONFIG.form.mode] || submitHandlers.backend)(readData());
      } catch (err) {
        if (window.console) { console.error(err); }
        setStatus('Não foi possível enviar agora. Tente novamente ou escreva para ' + CONFIG.email + '.', 'error');
      }
    });
  }

  /* ---------- Pré-preenchimento vindo dos botões do site (?assunto=...) ---------- */
  /*PREFILL-START*/
  function mapAssunto(assunto, opcoes) {
    var baixo = assunto.toLowerCase();
    var texto = assunto.replace(/^Ol\u00e1!\s*/i, '').replace(/^Conheci a TITAN GROUP TECH pelo site e\s*/i, '');
    texto = texto.charAt(0).toUpperCase() + texto.slice(1);
    var achada = '';
    opcoes.forEach(function (o) {
      var t = o.toLowerCase();
      if (t && baixo.indexOf(t) !== -1 && o.length > achada.length) { achada = o; }
    });
    function porTexto(alvo) {
      for (var i = 0; i < opcoes.length; i++) {
        if (opcoes[i].toLowerCase() === alvo.toLowerCase()) { return opcoes[i]; }
      }
      return '';
    }
    if (!achada) {
      var plano = baixo.match(/plano titan (essential|business|premium)/);
      if (plano) { achada = porTexto('Suporte mensal: plano Titan ' + plano[1].charAt(0).toUpperCase() + plano[1].slice(1)); }
    }
    if (!achada && /mensal|planos de suporte/.test(baixo)) { achada = porTexto('Suporte mensal: ainda n\u00e3o sei qual plano'); }
    if (!achada && /rollout|migra/.test(baixo)) { achada = porTexto('Rollout e migra\u00e7\u00e3o de computadores corporativos'); }
    if (!achada && /service desk/.test(baixo)) { achada = porTexto('TITAN Service Desk'); }
    return { texto: texto, servico: achada };
  }
  /*PREFILL-END*/

  if (form) {
    var assunto = '';
    try { assunto = new URLSearchParams(window.location.search).get('assunto') || ''; } catch (err) { assunto = ''; }
    assunto = assunto.trim().slice(0, 300);
    if (assunto) {
      var campoServico = $('#servico');
      var opcoes = $$('option', campoServico).map(function (o) { return o.textContent.trim(); }).filter(function (t) { return t && t.indexOf('Selecione') !== 0; });
      var pre = mapAssunto(assunto, opcoes);
      $('#mensagem').value = pre.texto;
      if (pre.servico) {
        $$('option', campoServico).forEach(function (o) { if (o.textContent.trim() === pre.servico) { campoServico.value = o.value; } });
      }
    }
  }

  /* ---------- TITAN EXPRESS: pedido de ajuda (envio direto) ---------- */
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
        exLocal.value.trim().slice(0, 200) || 'Não informada',
        '',
        'Meu nome: ' + (exNome.value.trim().slice(0, 120) || 'Não informado'),
        'Melhor horário: ' + (exHorario.value.trim().slice(0, 200) || 'Não informado'),
        '',
        'Gostaria de verificar a disponibilidade e receber um orçamento.'
      ].join('\n');
    };
    var exAtualiza = function () {};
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
      e.preventDefault();
      var ok = true;
      var primeiro = null;
      exErro('ex-problema', '', exProblema); exErro('ex-nome', '', exNome); exErro('ex-local', '', exLocal);
      if (!exProblema.value) { exErro('ex-problema', 'Selecione o problema.', exProblema); ok = false; primeiro = primeiro || exProblema; }
      if (exNome.value.trim().length < 2) { exErro('ex-nome', 'Informe seu nome.', exNome); ok = false; primeiro = primeiro || exNome; }
      if (exTipo() === 'Presencial' && !exLocal.value.trim()) { exErro('ex-local', 'Para atendimento presencial, informe a cidade ou o bairro.', exLocal); ok = false; primeiro = primeiro || exLocal; }
      if (!ok) {
        exStatus.textContent = 'Corrija os campos destacados e tente novamente.';
        exStatus.className = 'form-status is-error';
        if (primeiro) { primeiro.focus(); }
        return;
      }
      exStatus.textContent = 'Enviando…';
      exStatus.className = 'form-status';
      exBtn.disabled = true;
      postJson({
        _subject: 'Suporte TITAN EXPRESS - ' + exProblema.value,
        _template: 'table',
        _captcha: 'false',
        name: exNome.value.trim().slice(0, 120),
        problema: exProblema.value,
        tipo_de_atendimento: exTipo(),
        cidade_ou_bairro: exLocal.value.trim().slice(0, 200) || 'Não informada',
        melhor_horario: exHorario.value.trim().slice(0, 200) || 'Não informado',
        mensagem: exMensagem()
      }).then(function () {
        exStatus.textContent = 'Pedido enviado com sucesso! A TITAN entrará em contato para verificar a disponibilidade.';
        exStatus.className = 'form-status is-ok';
        exForm.reset();
        exAtualiza();
      }).catch(function (err) {
        if (window.console) { console.error('Envio do pedido falhou:', err); }
        exStatus.textContent = 'Não foi possível enviar agora. Tente novamente ou escreva para ' + CONFIG.email + '.';
        exStatus.className = 'form-status is-error';
      }).then(function () {
        exBtn.disabled = false;
      });
    });
  }
})();
