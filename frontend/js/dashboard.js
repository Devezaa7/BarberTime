/* ========================================
   BARBERTIME DASHBOARD - JAVASCRIPT
   CRUD Completo com Manipulação DOM
   API: https://barbertime-api.onrender.com
   ======================================== */

// ==================== CONFIGURAÇÃO ====================
const API_URL = 'https://barbertime-api.onrender.com';

// Dados dos barbeiros da equipe
const NOSSOS_BARBEIROS = [
  {
    id: 1,
    nome: 'Lucas Alberto de Santana Santos',
    especialidade: 'Cortes Modernos e Degradês',
    experiencia: '8 anos de experiência',
    avaliacao: 4.9,
    foto: 'images/team/lucas.jpg',
    bio: 'Especialista em cortes modernos, degradês e barbas clássicas.'
  },
  {
    id: 2,
    nome: 'Evely Sena dos Santos',
    especialidade: 'Cortes Femininos e Escovas',
    experiencia: '10 anos de experiência',
    avaliacao: 5.0,
    foto: 'images/team/evely.jpg',
    bio: 'Especializada em cortes femininos modernos e escovas profissionais.'
  },
  {
    id: 3,
    nome: 'Guilhermy Deveza da Silva',
    especialidade: 'Cortes Tradicionais e Design Capilar',
    experiencia: '6 anos de experiência',
    avaliacao: 4.9,
    foto: 'images/team/guilhermy.jpg',
    bio: 'Expert em cortes clássicos e design capilar artístico.'
  },
  {
    id: 4,
    nome: 'Samuel da Silva Sales',
    especialidade: 'Combo Corte + Barba',
    experiencia: '7 anos de experiência',
    avaliacao: 4.8,
    foto: 'images/team/samuel.jpg',
    bio: 'Especializado em combos completos e barbas estilizadas.'
  },
  {
    id: 5,
    nome: 'Ingrid Sanuto Aguiar',
    especialidade: 'Coloração e Platinados',
    experiencia: '9 anos de experiência',
    avaliacao: 5.0,
    foto: 'images/team/ingrid.jpg',
    bio: 'Referência em coloração personalizada e platinados.'
  },
  {
    id: 6,
    nome: 'Lettícia Sabino da Conceição Eugenio',
    especialidade: 'Hidratação e Cortes Infantis',
    experiencia: '5 anos de experiência',
    avaliacao: 4.9,
    foto: 'images/team/letticia.jpg',
    bio: 'Especialista em tratamentos capilares e cortes infantis.'
  }
];

// Variáveis globais
let servicosCarregados = [];
let barbeirosCarregados = [];

// ==================== INICIALIZAÇÃO ====================

/**
 * Inicializa o dashboard quando o DOM estiver pronto
 */
document.addEventListener('DOMContentLoaded', inicializarDashboard);

function inicializarDashboard() {
  console.log('💈 BarberTime Dashboard Iniciando...');
  
  // Verificações e configurações iniciais
  verificarAutenticacao();
  exibirInformacoesUsuario();
  ajustarMenuPorTipo();
  
  // Carregar dados
  buscarAgendamentos();
  exibirEquipeBarbeiros();
  carregarServicos();
  
  // Configurar interações
  configurarNavegacao();
  configurarMenuMobile();
  configurarDataMinima();
  
  console.log('✅ Dashboard inicializado com sucesso!');
}

// ==================== AUTENTICAÇÃO ====================

/**
 * Verifica se o usuário está autenticado
 * Redireciona para login se não estiver
 */
function verificarAutenticacao() {
  const token = obterToken();
  if (!token) {
    console.warn('⚠️ Usuário não autenticado. Redirecionando...');
    window.location.href = 'index.html';
    return false;
  }
  return true;
}

/**
 * Obtém o token JWT do localStorage
 * @returns {string|null} Token JWT ou null
 */
function obterToken() {
  return localStorage.getItem('token');
}

/**
 * Obtém o tipo de usuário
 * @returns {string} Tipo do usuário (ADMIN, BARBEIRO, CLIENTE)
 */
function obterTipoUsuario() {
  return localStorage.getItem('userType') || 'CLIENTE';
}

/**
 * Realiza logout do usuário
 * Limpa dados e redireciona para login
 */
function logout() {
  if (confirm('❓ Tem certeza que deseja sair?')) {
    console.log('👋 Fazendo logout...');
    localStorage.clear();
    window.location.href = 'index.html';
  }
}

// ==================== INTERFACE DO USUÁRIO ====================

/**
 * Exibe informações do usuário logado
 */
function exibirInformacoesUsuario() {
  const nome = localStorage.getItem('userName') || 'Usuário';
  const email = localStorage.getItem('userEmail') || 'email@exemplo.com';
  const tipo = obterTipoUsuario();
  
  const elementoNome = document.getElementById('user-name');
  const elementoEmail = document.getElementById('user-email');
  
  if (elementoNome) {
    elementoNome.textContent = nome;
    
    // Adiciona badge do tipo de usuário
    const badge = criarBadgeTipo(tipo);
    if (!elementoNome.querySelector('.user-badge')) {
      elementoNome.appendChild(badge);
    }
  }
  
  if (elementoEmail) {
    elementoEmail.textContent = email;
  }
  
  console.log(`👤 Usuário: ${nome} (${tipo})`);
}

/**
 * Cria badge visual do tipo de usuário
 * @param {string} tipo - Tipo do usuário
 * @returns {HTMLElement} Elemento badge
 */
function criarBadgeTipo(tipo) {
  const badge = document.createElement('span');
  badge.className = 'user-badge';
  badge.textContent = tipo;
  badge.style.cssText = `
    background: var(--gold-primary);
    color: var(--black-primary);
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: bold;
    margin-left: 8px;
    display: inline-block;
  `;
  return badge;
}

/**
 * Ajusta visibilidade do menu por tipo de usuário
 */
function ajustarMenuPorTipo() {
  const tipo = obterTipoUsuario();
  const sidebar = document.getElementById('sidebar');
  
  if (!sidebar) return;
  
  const itensMenu = sidebar.querySelectorAll('.nav-item');
  
  itensMenu.forEach(item => {
    const secao = item.getAttribute('data-section');
    
    // Cliente: só vê agendamentos e novo agendamento
    if (tipo === 'CLIENTE') {
      if (!['appointments', 'new-appointment', 'barbers'].includes(secao)) {
        item.style.display = 'none';
      }
    }
    
    // Barbeiro: não pode criar agendamentos
    if (tipo === 'BARBEIRO') {
      if (secao === 'new-appointment') {
        item.style.display = 'none';
      }
    }
  });
  
  console.log(`🔧 Menu ajustado para: ${tipo}`);
}

// ==================== NAVEGAÇÃO ====================

/**
 * Configura sistema de navegação entre seções
 */
function configurarNavegacao() {
  const itensMenu = document.querySelectorAll('.nav-item');
  const secoes = document.querySelectorAll('.content-section');
  
  itensMenu.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Remove active de todos
      itensMenu.forEach(i => i.classList.remove('active'));
      secoes.forEach(s => s.classList.remove('active'));
      
      // Ativa o clicado
      item.classList.add('active');
      
      // Mostra seção correspondente
      const nomeSecao = item.getAttribute('data-section');
      const secaoAlvo = document.getElementById(`${nomeSecao}-section`);
      
      if (secaoAlvo) {
        secaoAlvo.classList.add('active');
      }
      
      // Fecha sidebar mobile
      const sidebar = document.getElementById('sidebar');
      if (sidebar) {
        sidebar.classList.remove('active');
      }
      
      // Atualiza aria-expanded do botão mobile
      const botaoMobile = document.getElementById('mobile-menu-btn');
      if (botaoMobile) {
        botaoMobile.setAttribute('aria-expanded', 'false');
      }
    });
  });
}

/**
 * Configura botão e comportamento do menu mobile
 */
function configurarMenuMobile() {
  const botaoMenu = document.getElementById('mobile-menu-btn');
  const sidebar = document.getElementById('sidebar');
  
  if (!botaoMenu || !sidebar) return;
  
  // Toggle ao clicar no botão
  botaoMenu.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('active');
    botaoMenu.setAttribute('aria-expanded', isOpen.toString());
  });
  
  // Fecha ao clicar fora
  document.addEventListener('click', (e) => {
    const clicouFora = !sidebar.contains(e.target) && !botaoMenu.contains(e.target);
    if (clicouFora && sidebar.classList.contains('active')) {
      sidebar.classList.remove('active');
      botaoMenu.setAttribute('aria-expanded', 'false');
    }
  });
}

/**
 * Define data mínima no input de data (não permite datas passadas)
 */
function configurarDataMinima() {
  const inputData = document.getElementById('date');
  if (inputData) {
    const hoje = new Date().toISOString().split('T')[0];
    inputData.setAttribute('min', hoje);
  }
}

// ==================== CRUD: READ (LISTAR) ====================

/**
 * Busca e exibe agendamentos do usuário
 * Faz requisição GET para /api/agendamentos
 */
async function buscarAgendamentos() {
  const token = obterToken();
  const tipo = obterTipoUsuario();
  const container = document.getElementById('appointments-grid');
  
  if (!container) return;
  
  // Exibe loading
  container.innerHTML = `
    <div class="loading" role="status" aria-live="polite">
      <i class="fas fa-spinner fa-spin" aria-hidden="true"></i> 
      Carregando agendamentos...
    </div>
  `;
  
  try {
    console.log('🔄 Buscando agendamentos...');
    
    const resposta = await fetch(`${API_URL}/api/agendamentos`, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => ({}));
      throw new Error(erro.message || erro.error || `Erro ${resposta.status}`);
    }
    
    const dados = await resposta.json();
    const agendamentos = dados.data || [];
    
    console.log(`✅ ${agendamentos.length} agendamento(s) carregado(s)`);
    
    // Se não houver agendamentos
    if (agendamentos.length === 0) {
      exibirEstadoVazio(container, tipo);
      return;
    }
    
    // Renderiza agendamentos
    container.innerHTML = '';
    container.setAttribute('role', 'list');
    
    agendamentos.forEach(agendamento => {
      const card = criarCardAgendamento(agendamento, tipo);
      container.appendChild(card);
    });
    
  } catch (erro) {
    console.error('❌ Erro ao buscar agendamentos:', erro);
    exibirErroCarregamento(container, erro.message);
  }
}

/**
 * Exibe estado vazio (sem agendamentos)
 * @param {HTMLElement} container - Container dos agendamentos
 * @param {string} tipo - Tipo do usuário
 */
function exibirEstadoVazio(container, tipo) {
  const mensagem = tipo === 'CLIENTE' 
    ? 'Você ainda não tem agendamentos. Clique em "Novo Agendamento" para agendar!'
    : 'Nenhum agendamento encontrado no momento.';
    
  container.innerHTML = `
    <div class="empty-state" role="status">
      <i class="fas fa-calendar-times" aria-hidden="true"></i>
      <h3>Nenhum agendamento</h3>
      <p>${mensagem}</p>
    </div>
  `;
}

/**
 * Exibe erro no carregamento
 * @param {HTMLElement} container - Container
 * @param {string} mensagem - Mensagem de erro
 */
function exibirErroCarregamento(container, mensagem) {
  container.innerHTML = `
    <div class="empty-state" role="alert">
      <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
      <h3>Erro ao carregar</h3>
      <p>${mensagem}</p>
      <button 
        onclick="buscarAgendamentos()" 
        class="btn-submit" 
        style="margin-top: 15px; padding: 12px 24px;"
        aria-label="Tentar carregar novamente"
      >
        <i class="fas fa-sync" aria-hidden="true"></i> 
        Tentar Novamente
      </button>
    </div>
  `;
}

/**
 * Cria card HTML de agendamento
 * @param {Object} agendamento - Dados do agendamento
 * @param {string} tipoUsuario - Tipo do usuário logado
 * @returns {HTMLElement} Card do agendamento
 */
function criarCardAgendamento(agendamento, tipoUsuario) {
  const article = document.createElement('article');
  article.className = 'appointment-card';
  article.setAttribute('role', 'listitem');
  
  const dataHora = new Date(agendamento.dataHora);
  const dataFormatada = dataHora.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  const horaFormatada = dataHora.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit'
  });
  
  // Traduz status
  const statusMap = {
    'PENDENTE': 'Pendente',
    'CONFIRMADO': 'Confirmado',
    'CANCELADO': 'Cancelado',
    'CONCLUIDO': 'Concluído'
  };
  const status = statusMap[agendamento.status] || agendamento.status;
  
  // Info adicional baseada no tipo de usuário
  let infoAdicional = '';
  if (tipoUsuario === 'BARBEIRO' && agendamento.cliente) {
    infoAdicional = `<p><i class="fas fa-user" aria-hidden="true"></i> Cliente: <strong>${agendamento.cliente.nome}</strong></p>`;
  } else if (tipoUsuario === 'CLIENTE' && agendamento.barbeiro) {
    infoAdicional = `<p><i class="fas fa-user-tie" aria-hidden="true"></i> Barbeiro: <strong>${agendamento.barbeiro.nome}</strong></p>`;
  }
  
  article.innerHTML = `
    <div class="appointment-status">${status}</div>
    <div class="appointment-info">
      <p><i class="fas fa-calendar-day" aria-hidden="true"></i> <strong>${dataFormatada}</strong></p>
      <p><i class="fas fa-clock" aria-hidden="true"></i> <strong>${horaFormatada}</strong></p>
      <p><i class="fas fa-cut" aria-hidden="true"></i> ${agendamento.servico?.nome || 'Serviço'}</p>
      ${infoAdicional}
      ${agendamento.observacao ? `<p><i class="fas fa-comment" aria-hidden="true"></i> ${agendamento.observacao}</p>` : ''}
    </div>
    <div class="appointment-actions">
      <button 
        class="btn-delete" 
        onclick="cancelarAgendamento('${agendamento.id}')"
        aria-label="Cancelar agendamento"
      >
        <i class="fas fa-trash-alt" aria-hidden="true"></i>
        Cancelar
      </button>
    </div>
  `;
  
  return article;
}

// ==================== CRUD: CREATE (CRIAR) ====================

/**
 * Cria novo agendamento
 * Faz requisição POST para /api/agendamentos
 */
async function createAppointment() {
  const token = obterToken();
  const tipo = obterTipoUsuario();
  
  // Barbeiros não podem criar agendamentos
  if (tipo === 'BARBEIRO') {
    exibirMensagemFormulario('⚠️ Barbeiros não podem criar agendamentos', 'error');
    return;
  }
  
  // Coleta dados do formulário
  const data = document.getElementById('date').value;
  const hora = document.getElementById('time').value;
  const servicoId = document.getElementById('service').value;
  const barbeiroId = document.getElementById('barber').value;
  
  // Validação
  if (!data || !hora || !servicoId || !barbeiroId) {
    exibirMensagemFormulario('⚠️ Preencha todos os campos obrigatórios', 'error');
    return;
  }
  
  // Valida formato UUID
  const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  if (!uuidRegex.test(servicoId) || !uuidRegex.test(barbeiroId)) {
    exibirMensagemFormulario('❌ IDs inválidos. Recarregue a página.', 'error');
    console.error('IDs inválidos:', { servicoId, barbeiroId });
    return;
  }
  
  // Desabilita botão durante requisição
  const botao = document.querySelector('.btn-submit');
  const textoOriginal = botao.innerHTML;
  botao.disabled = true;
  botao.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Criando...';
  
  try {
    const dataHoraISO = new Date(`${data}T${hora}:00`).toISOString();
    
    console.log('📤 Criando agendamento:', {
      dataHora: dataHoraISO,
      servicoId,
      barbeiroId
    });
    
    const resposta = await fetch(`${API_URL}/api/agendamentos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        dataHora: dataHoraISO,
        servicoId,
        barbeiroId
      })
    });
    
    const resultado = await resposta.json();
    
    if (!resposta.ok) {
      throw new Error(resultado.error || resultado.message || 'Erro ao criar agendamento');
    }
    
    console.log('✅ Agendamento criado:', resultado);
    
    // Sucesso!
    exibirMensagemFormulario('✅ Agendamento criado com sucesso!', 'success');
    
    // Limpa formulário
    document.getElementById('date').value = '';
    document.getElementById('time').value = '';
    document.getElementById('service').value = '';
    document.getElementById('barber').value = '';
    
    // Atualiza lista e volta para aba de agendamentos
    setTimeout(() => {
      buscarAgendamentos();
      const botaoAgendamentos = document.querySelector('[data-section="appointments"]');
      if (botaoAgendamentos) {
        botaoAgendamentos.click();
      }
    }, 2000);
    
  } catch (erro) {
    console.error('❌ Erro ao criar agendamento:', erro);
    exibirMensagemFormulario(`❌ ${erro.message}`, 'error');
  } finally {
    botao.disabled = false;
    botao.innerHTML = textoOriginal;
  }
}

// ==================== CRUD: DELETE (DELETAR) ====================

/**
 * Cancela (deleta) agendamento
 * Faz requisição DELETE para /api/agendamentos/:id
 * @param {string} id - ID do agendamento
 */
async function cancelarAgendamento(id) {
  if (!confirm('❓ Tem certeza que deseja cancelar este agendamento?')) {
    return;
  }
  
  const token = obterToken();
  
  try {
    console.log('🗑️ Cancelando agendamento:', id);
    
    const resposta = await fetch(`${API_URL}/api/agendamentos/${id}`, {
      method: 'DELETE',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!resposta.ok) {
      const erro = await resposta.json();
      throw new Error(erro.error || 'Erro ao cancelar');
    }
    
    console.log('✅ Agendamento cancelado');
    alert('✅ Agendamento cancelado com sucesso!');
    
    // Atualiza lista
    buscarAgendamentos();
    
  } catch (erro) {
    console.error('❌ Erro ao cancelar:', erro);
    alert(`❌ Erro: ${erro.message}`);
  }
}

// ==================== SERVIÇOS E BARBEIROS ====================

/**
 * Carrega serviços disponíveis da API
 * Popula selects de serviço e barbeiro
 */
async function carregarServicos() {
  const token = obterToken();
  const selectServico = document.getElementById('service');
  const selectBarbeiro = document.getElementById('barber');
  
  if (!selectServico || !selectBarbeiro) return;
  
  try {
    console.log('🔄 Carregando serviços...');
    
    const resposta = await fetch(`${API_URL}/api/servicos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!resposta.ok) {
      throw new Error('Erro ao carregar serviços');
    }
    
    const dados = await resposta.json();
    servicosCarregados = dados.data || [];
    
    console.log(`✅ ${servicosCarregados.length} serviço(s) carregado(s)`);
    
    // Popula select de serviços
    selectServico.innerHTML = '<option value="">Escolha o serviço</option>';
    const barbeirosMap = new Map();
    
    servicosCarregados.forEach(servico => {
      const opcao = document.createElement('option');
      opcao.value = servico.id;
      opcao.textContent = `${servico.nome} - R$ ${Number(servico.preco).toFixed(2)}`;
      opcao.dataset.barbeiroId = servico.barbeiroId;
      selectServico.appendChild(opcao);
      
      // Coleta barbeiros únicos
      if (servico.barbeiroId && servico.barbeiro) {
        barbeirosMap.set(servico.barbeiroId, servico.barbeiro);
      }
    });
    
    // Popula select de barbeiros
    selectBarbeiro.innerHTML = '<option value="">Selecione o barbeiro</option>';
    barbeirosMap.forEach((barbeiro, id) => {
      const opcao = document.createElement('option');
      opcao.value = id;
      opcao.textContent = barbeiro.nome || 'Barbeiro';
      selectBarbeiro.appendChild(opcao);
    });
    
    console.log(`💈 ${barbeirosMap.size} barbeiro(s) disponível(is)`);
    
    // Auto-seleciona barbeiro ao escolher serviço
    selectServico.addEventListener('change', autoSelecionarBarbeiro);
    
  } catch (erro) {
    console.error('❌ Erro ao carregar serviços:', erro);
    exibirMensagemFormulario('❌ Erro ao carregar serviços. Recarregue a página.', 'error');
  }
}

/**
 * Auto-seleciona barbeiro quando serviço é escolhido
 * @param {Event} e - Evento change
 */
function autoSelecionarBarbeiro(e) {
  const opcaoSelecionada = e.target.options[e.target.selectedIndex];
  const barbeiroId = opcaoSelecionada.dataset.barbeiroId;
  const selectBarbeiro = document.getElementById('barber');
  
  if (barbeiroId && selectBarbeiro) {
    selectBarbeiro.value = barbeiroId;
    console.log('✅ Barbeiro auto-selecionado:', barbeiroId);
  }
}

/**
 * Exibe equipe de barbeiros (dados estáticos)
 */
function exibirEquipeBarbeiros() {
  const container = document.getElementById('barbers-grid');
  if (!container) return;
  
  container.innerHTML = '';
  container.setAttribute('role', 'list');
  
  NOSSOS_BARBEIROS.forEach(barbeiro => {
    const article = document.createElement('article');
    article.className = 'barber-card';
    article.setAttribute('role', 'listitem');
    
    article.innerHTML = `
      <img 
        src="${barbeiro.foto}" 
        alt="Foto de ${barbeiro.nome}" 
        class="barber-image"
        onerror="this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(barbeiro.nome)}&background=D4AF37&color=0A0A0A&size=200'"
      >
      <h3>${barbeiro.nome}</h3>
      <p class="barber-specialty">${barbeiro.especialidade}</p>
      <p class="barber-experience">${barbeiro.experiencia}</p>
      <div class="barber-rating" aria-label="Avaliação ${barbeiro.avaliacao} estrelas">
        <i class="fas fa-star" aria-hidden="true"></i>
        <span>${barbeiro.avaliacao}</span>
      </div>
      <p class="barber-description">${barbeiro.bio}</p>
    `;
    
    container.appendChild(article);
  });
  
  console.log(`✅ ${NOSSOS_BARBEIROS.length} barbeiro(s) exibido(s)`);
}

// ==================== UTILITÁRIOS ====================

/**
 * Exibe mensagem no formulário
 * @param {string} texto - Texto da mensagem
 * @param {string} tipo - Tipo: 'success' ou 'error'
 */
function exibirMensagemFormulario(texto, tipo) {
  const elemento = document.getElementById('form-message');
  if (!elemento) return;
  
  elemento.textContent = texto;
  elemento.className = `form-message ${tipo}`;
  elemento.style.display = 'block';
  elemento.setAttribute('role', 'alert');
  
  // Auto-oculta após 5 segundos
  setTimeout(() => {
    elemento.style.display = 'none';
  }, 5000);
}

// ==================== EXPORTS GLOBAIS ====================
// Torna funções acessíveis globalmente para uso inline no HTML

window.createAppointment = createAppointment;
window.cancelarAgendamento = cancelarAgendamento;
window.buscarAgendamentos = buscarAgendamentos;
window.logout = logout;

console.log('📋 Dashboard JavaScript carregado!');