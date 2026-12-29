/* Aviso de cookies do site da Carla Bonesi.
   Hoje o site não usa cookies de medição nem de anúncio.
   Ele só guarda a escolha da pessoa no navegador (chave "cb-cookies"), que é o necessário.
   Aceitar, Recusar e Configurar têm o mesmo destaque. O aviso não bloqueia a leitura. */
(function () {
  var CHAVE = 'cb-cookies';
  var VERSAO = 1;
  var script = document.currentScript;
  var politica = new URL('../politica-de-cookies/', script ? script.src : location.href).href;
  var memoria = null; // usado só se o navegador não deixar guardar a escolha

  function ler() {
    try { var v = JSON.parse(localStorage.getItem(CHAVE)); if (v && v.versao === VERSAO) return v; } catch (e) {}
    return memoria;
  }
  function gravar(escolha) {
    escolha.versao = VERSAO;
    escolha.data = new Date().toISOString();
    memoria = escolha;
    try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) {}
    aplicar(escolha);
  }

  /* Só entra aqui o que a pessoa aceitou.
     MEDIÇÃO (ex.: Google Analytics): ainda NÃO instalada. O domínio ainda não está no ar.
     Quando for instalar, carregar o código aqui dentro de "if (escolha.medicao)", nunca antes do aceite.
     ANÚNCIOS: idem, dentro de "if (escolha.anuncios)". Não há nenhum código de anúncio no site.
     Ao instalar qualquer um deles: aumentar VERSAO (para pedir a escolha de novo) e atualizar a Política de Cookies. */
  function aplicar(escolha) {
    document.dispatchEvent(new CustomEvent('cb-consentimento', { detail: escolha }));
  }

  var css = '' +
    '.cb-aviso{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;max-width:760px;margin-inline:auto;' +
    'background:#F8F5EF;color:#4a4038;border:1px solid #231c1726;border-radius:20px;box-shadow:0 18px 50px #231c1733;' +
    'padding:16px 18px;font:400 14px/1.5 Montserrat,"Helvetica Neue",Arial,sans-serif}' +
    '.cb-aviso p{margin:0;max-width:none}' +
    '.cb-aviso a{color:#231C17;text-underline-offset:4px;text-decoration-color:#B89668}' +
    '.cb-op{margin:12px 0 0;padding:0;border:0;display:grid;gap:8px}' +
    '.cb-aviso[hidden],.cb-op[hidden]{display:none}' +
    '.cb-op label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}' +
    '.cb-op input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:#3E4B32}' +
    '.cb-bts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}' +
    '.cb-bts button{min-height:44px;padding:8px 10px;border-radius:99px;border:1px solid #3E4B32;background:#3E4B32;color:#F8F5EF;' +
    'font:500 15px/1.2 Montserrat,"Helvetica Neue",Arial,sans-serif;cursor:pointer}' +
    '.cb-bts button:hover{background:#2E3925}' +
    '.cb-aviso :focus-visible{outline:2px solid #3E4B32;outline-offset:3px}' +
    '@media(max-width:380px){.cb-aviso{left:8px;right:8px;bottom:8px;padding:14px}.cb-bts{gap:6px}.cb-bts button{padding:8px 4px;font-size:14px}}' +
    '@media(min-width:700px){.cb-aviso{padding:18px 22px;font-size:15px}.cb-bts{max-width:480px}}' +
    '@media print{.cb-aviso{display:none}}';

  var caixa = null;

  function montar() {
    if (caixa) return caixa;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    caixa = document.createElement('div');
    caixa.className = 'cb-aviso';
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Aviso de cookies');
    caixa.innerHTML =
      '<p>Este site guarda só a sua escolha sobre cookies. Cookies de medição ou de anúncio só entram com o seu aceite. Hoje o site não usa nenhum dos dois. <a href="' + politica + '">Política de Cookies</a></p>' +
      '<fieldset class="cb-op" hidden><legend style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">Escolha os cookies</legend>' +
      '<label><input type="checkbox" checked disabled> <span><b>Necessários:</b> guardam esta escolha. Sempre ativos.</span></label>' +
      '<label><input type="checkbox" name="medicao"> <span><b>Medição:</b> contar visitas. Hoje o site não usa.</span></label>' +
      '<label><input type="checkbox" name="anuncios"> <span><b>Anúncios:</b> medir campanhas. Hoje o site não usa.</span></label>' +
      '</fieldset>' +
      '<div class="cb-bts"><button type="button" data-acao="aceitar">Aceitar</button><button type="button" data-acao="recusar">Recusar</button><button type="button" data-acao="configurar">Configurar</button></div>';
    caixa.addEventListener('click', function (ev) {
      var bt = ev.target.closest('button[data-acao]');
      if (!bt) return;
      var acao = bt.getAttribute('data-acao');
      var op = caixa.querySelector('.cb-op');
      if (acao === 'aceitar') { gravar({ medicao: true, anuncios: true }); fechar(); }
      else if (acao === 'recusar') { gravar({ medicao: false, anuncios: false }); fechar(); }
      else if (acao === 'configurar') { op.hidden = false; bt.textContent = 'Salvar'; bt.setAttribute('data-acao', 'salvar'); folga(); }
      else if (acao === 'salvar') {
        gravar({ medicao: op.querySelector('[name=medicao]').checked, anuncios: op.querySelector('[name=anuncios]').checked });
        fechar();
      }
    });
    document.body.appendChild(caixa);
    return caixa;
  }

  // Deixa espaço no fim da página enquanto o aviso aparece, para nada ficar escondido atrás dele.
  function folga() { document.body.style.paddingBottom = caixa && !caixa.hidden ? (caixa.offsetHeight + 24) + 'px' : ''; }
  function fechar() { caixa.hidden = true; folga(); }

  function abrir(comOpcoes) {
    montar();
    var atual = ler() || { medicao: false, anuncios: false };
    var op = caixa.querySelector('.cb-op');
    op.querySelector('[name=medicao]').checked = !!atual.medicao;
    op.querySelector('[name=anuncios]').checked = !!atual.anuncios;
    var bt = caixa.querySelector('[data-acao=configurar],[data-acao=salvar]');
    op.hidden = !comOpcoes;
    bt.textContent = comOpcoes ? 'Salvar' : 'Configurar';
    bt.setAttribute('data-acao', comOpcoes ? 'salvar' : 'configurar');
    caixa.hidden = false;
    folga();
  }

  window.addEventListener('resize', function () { if (caixa) folga(); });
  document.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-cookies-abrir]')) { ev.preventDefault(); abrir(true); }
  });

  var escolha = ler();
  if (escolha) aplicar(escolha); else abrir(false);
})();
