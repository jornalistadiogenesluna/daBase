/* ==========================================================================
   daBase. — Interatividade (Navegação, Filtros do Portfólio, Fichas e Contato)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initPortfolioFilters();
  initServiceButtons();
  initBudgetTable();
  initModals();
  initContactForm();
});

/* --------------------------------------------------------------------------
   1. Navegação & Menu Mobile
   -------------------------------------------------------------------------- */
function initNavigation() {
  const navbar = document.getElementById('navbar');
  const toggle = document.getElementById('nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  if (toggle && mobileMenu) {
    toggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* --------------------------------------------------------------------------
   2. Filtros do Portfólio
   -------------------------------------------------------------------------- */
function initPortfolioFilters() {
  const pills = document.querySelectorAll('.filter-pill');
  const cards = document.querySelectorAll('.spotlight-case, .case-card');
  if (!pills.length) return;

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const filter = pill.dataset.filter;

      pills.forEach((p) => p.classList.toggle('active', p === pill));

      cards.forEach((card) => {
        const cats = (card.dataset.category || '').split(' ');
        const match = filter === 'all' || cats.includes(filter);
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

/* --------------------------------------------------------------------------
   3. Botões dos Serviços -> Pré-seleção no Formulário de Contato
   -------------------------------------------------------------------------- */
function selectServiceAndScroll(serviceName) {
  const selectEl = document.getElementById('c-service');
  if (selectEl && serviceName) {
    const match = Array.from(selectEl.options).find((o) => o.value === serviceName);
    if (match) selectEl.value = serviceName;
  }
  document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
  setTimeout(() => document.getElementById('c-name')?.focus(), 500);
}

function initServiceButtons() {
  document.querySelectorAll('[data-select-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectServiceAndScroll(btn.dataset.selectService);
    });
  });
}

/* --------------------------------------------------------------------------
   3B. Tabela Interativa de Orçamento
   -------------------------------------------------------------------------- */
function initBudgetTable() {
  const rows = document.querySelectorAll('.budget-table tbody tr[data-budget-id]');
  const titleEl = document.getElementById('budget-summary-title');
  const descEl = document.getElementById('budget-summary-desc');
  const hoursEl = document.getElementById('budget-hours-label');
  const totalEl = document.getElementById('budget-total-val');
  const applyBtn = document.getElementById('budget-apply-btn');

  if (!rows.length) return;

  const selected = new Map();

  function formatBRL(val) {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function updateSummary() {
    let pontual = 0;
    let mensal = 0;
    let pontualH = 0;
    let mensalH = 0;
    const names = [];

    selected.forEach((item) => {
      names.push(item.name);
      if (item.billing === 'pontual') {
        pontual += item.price;
        pontualH += item.hours;
      } else {
        mensal += item.price;
        mensalH += item.hours;
      }
    });

    if (selected.size === 0) {
      titleEl.textContent = 'Monte sua estimativa de orçamento';
      descEl.textContent = 'Selecione os serviços desejados na tabela acima para calcular o valor de referência e a carga horária estimada.';
      hoursEl.textContent = 'Estimativa selecionada';
      totalEl.textContent = 'R$ 0,00';
      return;
    }

    titleEl.textContent = `${selected.size} ${selected.size === 1 ? 'serviço selecionado' : 'serviços selecionados'}`;
    descEl.textContent = names.join(' + ');

    const hourParts = [];
    if (pontualH > 0) hourParts.push(`${pontualH}h pontuais`);
    if (mensalH > 0) hourParts.push(`${mensalH}h/mês`);
    hoursEl.textContent = `Carga estimada: ${hourParts.join(' + ')}`;

    const priceParts = [];
    if (pontual > 0) priceParts.push(formatBRL(pontual));
    if (mensal > 0) priceParts.push(`${formatBRL(mensal)}/mês`);
    totalEl.textContent = priceParts.join(' + ');
  }

  rows.forEach((row) => {
    const btn = row.querySelector('.budget-select-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const id = row.dataset.budgetId;
      if (selected.has(id)) {
        selected.delete(id);
        row.classList.remove('row-selected');
        btn.textContent = '+ Selecionar';
        btn.setAttribute('aria-pressed', 'false');
      } else {
        selected.set(id, {
          name: row.dataset.name,
          price: Number(row.dataset.price || 0),
          hours: Number(row.dataset.hours || 0),
          billing: row.dataset.billing
        });
        row.classList.add('row-selected');
        btn.textContent = '✓ Selecionado';
        btn.setAttribute('aria-pressed', 'true');
      }
      updateSummary();
    });
  });

  if (applyBtn) {
    applyBtn.addEventListener('click', () => {
      const msgEl = document.getElementById('c-message');
      if (msgEl && selected.size > 0) {
        const lines = Array.from(selected.values()).map((i) =>
          `- ${i.name} (${formatBRL(i.price)}${i.billing === 'mensal' ? '/mês' : ''} · ${i.hours}h)`
        );
        msgEl.value = `Gostaria de solicitar orçamento para os seguintes serviços:\n${lines.join('\n')}\n\nEstimativa de referência: ${totalEl.textContent} (${hoursEl.textContent}).`;
      }
      document.getElementById('contato')?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => document.getElementById('c-name')?.focus(), 500);
    });
  }
}

/* --------------------------------------------------------------------------
   4. Modais — Fichas Técnicas dos Projetos do Portfólio
   -------------------------------------------------------------------------- */
const MODAL_CONTENT = {
  'case-escolas-rurais': {
    title: 'Ficha Técnica · Atlas Analítico das Escolas Rurais no Brasil (2016–2025)',
    html: `
      <h4>Escopo &amp; Resultado Editorial</h4>
      <p>Painel interativo e Web App estático mapeando <strong>50.960 escolas rurais únicas inativas</strong> em <strong>4.124 municípios brasileiros</strong> ao longo de uma década (2016–2025).</p>
      <h4>Estrutura Cartográfica e Base de Dados</h4>
      <p>Construído sobre banco SQLite imutável (<em>FONT_OF_TRUTH</em>), com auditoria de integridade SHA-256 e cartografia vetorial interativa em 3 níveis (Brasil → Estados → Municípios) cobrindo os <strong>5.570 polígonos da malha do IBGE</strong> sem dependência de servidores pagos.</p>
      <h4>Fontes &amp; Acesso</h4>
      <p><strong>Fontes:</strong> Microdados do Censo Escolar / INEP (2016–2025) e Malha Territorial IBGE.<br>
      <strong>No ar:</strong> <a href="https://jornalistadiogenesluna.github.io/escolas_rurais_brasil/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/escolas_rurais_brasil/</a></p>
      <div class="modal-cta-row">
        <a href="https://jornalistadiogenesluna.github.io/escolas_rurais_brasil/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Acessar Atlas ao vivo ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Painéis Interativos e WebGIS com Dados Públicos">Conversar sobre projeto semelhante</button>
      </div>
    `
  },
  'case-nordeste-solar': {
    title: 'Ficha Técnica · Monocultura Solar no Nordeste',
    html: `
      <h4>Cartografia e Sensoriamento Remoto</h4>
      <p>Identificação dos empreendimentos fotovoltaicos centralizados em operação no Nordeste via <strong>SIGA/ANEEL</strong>, vetorização manual dos polígonos no QGIS sobre imagens <strong>Sentinel-2 (2025)</strong> e satélites de referência.</p>
      <h4>Cruzamentos Territoriais</h4>
      <p>Cálculo em hectares e sobreposição espacial com <strong>Alertas MapBiomas (2026)</strong>, limites municipais do IBGE, assentamentos rurais, unidades de conservação e autos/embargos ambientais.</p>
      <h4>Produtos Publicados</h4>
      <p>
        <strong>Especial:</strong> <a href="https://monoculturasolar.com.br/" target="_blank" rel="noopener noreferrer">monoculturasolar.com.br</a><br>
        <strong>WebMap interativo:</strong> <a href="https://jornalistadiogenesluna.github.io/monoculturasolar/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/monoculturasolar/</a><br>
        <strong>Desmatamento e Usinas:</strong> <a href="https://jornalistadiogenesluna.github.io/desmatamentoporenergia/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/desmatamentoporenergia/</a><br>
        <strong>Mapa Usinas UFV:</strong> <a href="https://jornalistadiogenesluna.github.io/mapausinasufv/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/mapausinasufv/</a>
      </p>
      <div class="modal-cta-row">
        <a href="https://monoculturasolar.com.br/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Acessar especial ↗</a>
        <a href="https://jornalistadiogenesluna.github.io/monoculturasolar/" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">WebMap ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Mapas Jornalísticos, Dados Geográficos e Georreferenciamento">Projeto semelhante</button>
      </div>
    `
  },
  'case-doe-pi': {
    title: 'Ficha Técnica · Big Techs na Educação do Piauí (Agência Pública)',
    html: `
      <h4>Publicação &amp; Apuração</h4>
      <p>Apuração quantitativa e raspagem automatizada do <strong>Diário Oficial do Estado do Piauí (DOE-PI)</strong> para a reportagem publicada na <strong>Agência Pública</strong> (set/2026), investigando contratos de IA, nuvem e licenças educacionais firmados pela SEDUC-PI e ETIPI (2018–2026).</p>
      <h4>Entregáveis</h4>
      <p>Scraper automatizado em Python, fluxo contábil e bases relacionais auditáveis cruzadas por fornecedor e objeto (Google Workspace, Google Cloud, Gemini, Microsoft e Power BI), com rastreabilidade direta até cada edição do Diário Oficial.</p>
      <h4>Reportagem Publicada</h4>
      <p><a href="https://apublica.org/2026/09/usem-muito-gemini-educacao-vira-porta-de-entrada-das-big-techs-no-piaui/" target="_blank" rel="noopener noreferrer">Agência Pública — "Usem muito Gemini": educação vira porta de entrada das big techs no Piauí</a></p>
      <div class="modal-cta-row">
        <a href="https://apublica.org/2026/09/usem-muito-gemini-educacao-vira-porta-de-entrada-das-big-techs-no-piaui/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Ler na Agência Pública ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Apuração para Reportagens Especiais e Dossiês de Dados">Projeto semelhante</button>
      </div>
    `
  },
  'case-cariri-dados': {
    title: 'Ficha Técnica · Mapeamento da Educação Rural no Cariri (2016–2025)',
    html: `
      <h4>Escopo &amp; Recorte Territorial</h4>
      <p>Mapeamento longitudinal e painel interativo sobre a <strong>educação rural na região do Cariri cearense</strong> no período de <strong>2016 a 2025</strong>, consolidando indicadores de escolas rurais, matrículas, docentes e situação de funcionamento por município.</p>
      <h4>Fontes Públicas</h4>
      <p>Microdados oficiais do Censo Escolar (INEP, 2016–2025) integrados à malha territorial municipal do IBGE.</p>
      <h4>Acesso ao Painel</h4>
      <p><a href="https://jornalistadiogenesluna.github.io/censo_escolas_cariri/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/censo_escolas_cariri/</a></p>
      <div class="modal-cta-row">
        <a href="https://jornalistadiogenesluna.github.io/censo_escolas_cariri/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Acessar painel ao vivo ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Painéis Interativos e WebGIS com Dados Públicos">Projeto semelhante</button>
      </div>
    `
  },
  'case-chapada-araripe': {
    title: 'Ficha Técnica · Web Story — Desmatamento na Chapada do Araripe',
    html: `
      <h4>Narrativa Visual &amp; Geojornalismo</h4>
      <p>Especial interativo em formato <strong>Web Story</strong> sobre dados de desmatamento na <strong>Chapada do Araripe</strong> (Cariri cearense), desenhado para leitura ágil e imersiva em celulares e navegadores.</p>
      <h4>Publicação ao Vivo</h4>
      <p><a href="https://jornalistadiogenesluna.github.io/chapadadesmatada/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/chapadadesmatada/</a></p>
      <div class="modal-cta-row">
        <a href="https://jornalistadiogenesluna.github.io/chapadadesmatada/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Abrir Web Story ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Mapas Jornalísticos, Dados Geográficos e Georreferenciamento">Projeto semelhante</button>
      </div>
    `
  },
  'case-maranhao-educacao': {
    title: 'Ficha Técnica · Escola Irregular e Supersalários no Maranhão (Agência Pública)',
    html: `
      <h4>Publicação &amp; Apuração</h4>
      <p>Reportagem investigativa publicada na <strong>Agência Pública</strong> (ago/2024) cruzando registros educacionais, folhas salariais de portais de transparência municipais e dados do FUNDEB para expor denúncias de escola irregular e supersalários no interior do Maranhão.</p>
      <h4>Reportagem Publicada</h4>
      <p><a href="https://apublica.org/2024/08/no-interior-do-maranhao-denuncia-de-escola-irregular-e-supersalarios-na-educacao/" target="_blank" rel="noopener noreferrer">Agência Pública — No interior do Maranhão, denúncia de escola irregular e supersalários na educação</a></p>
      <div class="modal-cta-row">
        <a href="https://apublica.org/2024/08/no-interior-do-maranhao-denuncia-de-escola-irregular-e-supersalarios-na-educacao/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Ler na Agência Pública ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Apuração para Reportagens Especiais e Dossiês de Dados">Projeto semelhante</button>
      </div>
    `
  },
  'case-verificadabase': {
    title: 'Ficha Técnica · Verifica daBase (checaDaBase) — Checagem em Bancos Oficiais',
    html: `
      <h4>Arquitetura Editorial</h4>
      <p>Aplicação de checagem jornalística criada sob o princípio de <strong>Falsificabilidade por Registro Primário do Estado</strong>: consulta exclusivamente APIs e bancos públicos oficiais brasileiros, com supervisão humana alinhada ao Código de Ética da FENAJ e trilha de auditoria rastreável.</p>
      <h4>Bases Oficiais Conectadas</h4>
      <p>Banco Central (SGS), IBGE/SIDRA, Portal da Transparência (CGU), Tesouro Nacional (Siconfi), PNCP, Câmara e Senado, Ipeadata, TSE, Querido Diário e microdados INEP/DataSUS.</p>
      <h4>Acesso ao Aplicativo</h4>
      <p><a href="https://jornalistadiogenesluna.github.io/verificadordabase/" target="_blank" rel="noopener noreferrer">jornalistadiogenesluna.github.io/verificadordabase/</a></p>
      <div class="modal-cta-row">
        <a href="https://jornalistadiogenesluna.github.io/verificadordabase/" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">Acessar Verifica daBase ↗</a>
        <button type="button" class="btn btn-ghost btn-sm" data-request-similar="Soluções em IA Generativa para o Cotidiano do Jornalismo">Conversar sobre solução de IA</button>
      </div>
    `
  }
};

function initModals() {
  const dialog = document.getElementById('info-modal');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');

  if (!dialog) return;

  function openModal(key) {
    const data = MODAL_CONTENT[key];
    if (!data) return;
    titleEl.textContent = data.title;
    bodyEl.innerHTML = data.html;
    dialog.showModal();

    const reqBtn = bodyEl.querySelector('[data-request-similar]');
    if (reqBtn) {
      reqBtn.addEventListener('click', () => {
        const service = reqBtn.dataset.requestSimilar;
        dialog.close('request-similar');
        selectServiceAndScroll(service);
      });
    }
  }

  document.querySelectorAll('[data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn.dataset.openModal));
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  // Fallback de light-dismiss para navegadores sem suporte a <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    });
  }
}

/* --------------------------------------------------------------------------
   5. Formulário de Contato (Validação pós-interação + sincronização ARIA)
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const copyBtn = document.getElementById('copy-brief-btn');
  const result = document.getElementById('brief-result');

  if (!form) return;

  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.append(announcer);
  let announceTimer;

  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const syncAria = (el, announce = false, forceShow = false) => {
    if (!el.matches?.('input, textarea')) return;
    const isInvalid = forceShow
      ? !el.validity.valid
      : (supportsUserInvalid ? el.matches(':user-invalid') : el.classList.contains('user-invalid-fallback'));

    if (!supportsUserInvalid && forceShow) {
      el.classList.toggle('user-invalid-fallback', isInvalid);
      el.classList.toggle('user-valid-fallback', !isInvalid);
    }

    if (isInvalid) {
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
      if (announce && !announced.has(el)) {
        const errNode = document.getElementById(el.dataset.error);
        if (errNode) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
          announceTimer = setTimeout(() => { announcer.textContent = errNode.textContent.trim(); }, 400);
        }
        announced.add(el);
      }
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
    }
  };

  form.addEventListener('blur', (e) => syncAria(e.target, true, !supportsUserInvalid), true);
  form.addEventListener('input', (e) => {
    if (flagged.has(e.target) || e.target.getAttribute('aria-invalid') === 'true') {
      syncAria(e.target, false, !supportsUserInvalid);
    }
  });

  function buildMessage() {
    const name = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const org = document.getElementById('c-org').value.trim() || '(não informado)';
    const service = document.getElementById('c-service').value;
    const message = document.getElementById('c-message').value.trim();

    return [
      'CONTATO DE PROJETO — daBase.',
      '-----------------------------------------',
      `Nome: ${name || '(não informado)'}`,
      `E-mail: ${email || '(não informado)'}`,
      `Veículo / Atuação: ${org}`,
      `Demanda: ${service}`,
      '',
      'Detalhes do projeto:',
      message || '(não informado)'
    ].join('\n');
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input[required], textarea[required]')];
    let firstInvalid = null;

    fields.forEach((field) => {
      if (!field.validity.valid) {
        if (!firstInvalid) firstInvalid = field;
        announced.add(field);
        field.classList.add('user-invalid-fallback');
        syncAria(field, false, true);
      } else {
        field.classList.remove('user-invalid-fallback');
        syncAria(field, false, false);
      }
    });

    if (firstInvalid) {
      result.style.background = 'rgba(190, 18, 60, 0.22)';
      result.style.borderColor = 'rgba(253, 164, 175, 0.45)';
      result.textContent = 'Revise os campos obrigatórios destacados antes de enviar.';
      result.classList.add('show');
      firstInvalid.focus();
      return;
    }

    const name = document.getElementById('c-name').value.trim();
    const body = buildMessage();
    const subject = encodeURIComponent(`[daBase.] Projeto — ${name}`);
    const mailto = `mailto:contato@dabase.com.br?subject=${subject}&body=${encodeURIComponent(body)}`;

    result.style.background = 'rgba(94, 234, 212, 0.12)';
    result.style.borderColor = 'rgba(94, 234, 212, 0.35)';
    result.innerHTML = `Mensagem pronta para <strong>contato@dabase.com.br</strong>. <a href="${mailto}" style="color:#5EEAD4;text-decoration:underline;font-weight:600;">Clique aqui se o e-mail não abrir automaticamente</a>.`;
    result.classList.add('show');
    window.location.href = mailto;
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      navigator.clipboard?.writeText(buildMessage()).then(() => {
        result.style.background = 'rgba(94, 234, 212, 0.12)';
        result.style.borderColor = 'rgba(94, 234, 212, 0.35)';
        result.textContent = 'Mensagem copiada! Cole diretamente no seu e-mail ou WhatsApp.';
        result.classList.add('show');
      });
    });
  }
}
