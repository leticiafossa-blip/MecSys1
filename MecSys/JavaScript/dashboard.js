// --- CONFIGURAÇÃO DA API ---
const API_KEY_RAW = '9dKxkFWvLAs3ps5nriprHQ==SWeGBY7PtXwy8dLq'; 
const API_KEY = API_KEY_RAW.trim();

document.addEventListener('DOMContentLoaded', () => {
    // 1. Verifica Sessão
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    if (!sessao) { window.location.href = 'login.html'; return; }

    document.getElementById('user-display').innerHTML = `${sessao.nome} <small>(${sessao.cargo})</small>`;

    // 2. Controla Menu Usuários
    if (sessao.cargo !== 'admin' && sessao.cargo !== 'lideranca') {
        const menuUsers = document.querySelectorAll('#menu-usuarios');
        menuUsers.forEach(el => el.style.display = 'none');
    }

    // 3. Logout
    document.getElementById('btnLogout').addEventListener('click', () => {
        localStorage.removeItem('usuarioSessao');
        window.location.href = 'login.html';
    });

    // 4. Inicializa
    verificarEInicializarDados();
    renderizarDashboard(sessao);
    
    // 5. API
    fetchFact();
});

function renderizarDashboard(sessao) {
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    const container = document.getElementById('os-container');
    container.innerHTML = '';

    // Filtros do Dashboard
    ordens = ordens.filter(os => os.status !== 'Finalizado');

    // Filtro de Permissão
    if (sessao.cargo === 'solicitante') {
        ordens = ordens.filter(os => os.solicitante === sessao.nome);
    } else if (sessao.cargo !== 'admin') {
        ordens = ordens.filter(os => {
            const setorOS = os.setor || 'Geral';
            if (sessao.setores) return sessao.setores.includes(setorOS);
            return sessao.setor === setorOS;
        });
    }

    // Ordenação
    ordens.sort((a, b) => {
        if (a.status === 'Urgente' && b.status !== 'Urgente') return -1;
        if (a.status !== 'Urgente' && b.status === 'Urgente') return 1;
        return converterData(a) - converterData(b);
    });

    if (ordens.length === 0) {
        container.innerHTML = '<div class="alert alert-info w-100 text-center">Nenhuma OS pendente.</div>';
        return;
    }

    ordens.forEach(os => {
        let btnColor = '#eee', txtColor = '#333', statusClass = 'status-Padrao';
        if (os.status === 'Pendente') { btnColor = '#fff8e1'; txtColor = '#fbc02d'; statusClass = 'status-Pendente'; }
        else if (os.status === 'Em andamento') { btnColor = '#e3f2fd'; txtColor = '#1565c0'; statusClass = 'status-Andamento'; }
        else if (os.status === 'Urgente') { btnColor = '#ffebee'; txtColor = '#c62828'; statusClass = 'status-Urgente'; }

        let htmlTecnico = `<strong>Técnico:</strong> ${os.funcionario}`;
        if (os.funcionario === "Aguardando Técnico" && (sessao.cargo === 'tecnico' || sessao.cargo === 'admin')) {
            htmlTecnico = `
                <strong>Técnico:</strong> 
                <button class="btn btn-sm btn-outline-primary py-0 px-2 ms-2" onclick="assumirOS('${os.id}')">
                    <i class="fas fa-hand-paper me-1"></i> Assumir
                </button>`;
        }

        const html = `
        <div class="col-12">
            <div class="os-card ${statusClass}">
                <div class="os-header">
                    <div>
                        <small class="text-muted fw-bold">Nº ${os.id} - ${os.maquina}</small>
                        <span class="badge bg-light text-dark border ms-2">${os.setor || 'Geral'}</span>
                    </div>
                    
                    <div class="dropdown">
                        <button class="btn btn-status-display dropdown-toggle" type="button" 
                            style="background-color: ${btnColor}; color: ${txtColor};" data-bs-toggle="dropdown">
                            ${os.status}
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end shadow border-0">
                            <li><a class="dropdown-item" onclick="mudarStatus('${os.id}', 'Urgente')"><span class="dot dot-urgente"></span>Urgente</a></li>
                            <li><a class="dropdown-item" onclick="mudarStatus('${os.id}', 'Em andamento')"><span class="dot dot-andamento"></span>Em andamento</a></li>
                            <li><a class="dropdown-item" onclick="mudarStatus('${os.id}', 'Pendente')"><span class="dot dot-pendente"></span>Pendente</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item text-success fw-bold" onclick="mudarStatus('${os.id}', 'Finalizado')"><i class="fas fa-check me-2"></i>Finalizar</a></li>
                        </ul>
                    </div>
                </div>

                <div class="row align-items-center mt-2">
                    <div class="col-md-9">
                        <p class="mb-1 text-secondary" style="font-size: 0.9rem;">
                            <strong>Solicitante:</strong> ${os.solicitante} <span class="mx-2">|</span> 
                            ${htmlTecnico}
                        </p>
                        <div class="defect-box">
                            <strong>Ocorrido:</strong> ${os.defeito}
                        </div>
                    </div>
                    <div class="col-md-3 text-end mt-3 mt-md-0">
                        <small class="text-muted"><i class="far fa-clock me-1"></i> ${os.dataAbertura} - ${os.horaAbertura}</small>
                    </div>
                </div>
            </div>
        </div>`;
        container.innerHTML += html;
    });
}

// --- FUNÇÃO DE MUDAR STATUS (CORRIGIDA E RECOLOCADA) ---
function mudarStatus(id, novoStatus) {
    // Precisa pegar a sessão novamente para poder redesenhar a tela
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    const index = ordens.findIndex(o => o.id === id);
    
    if (index !== -1) {
        ordens[index].status = novoStatus;
        localStorage.setItem('db_ordens', JSON.stringify(ordens));
        // Atualiza a tela imediatamente
        renderizarDashboard(sessao);
    }
}

function assumirOS(id) {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    if (!confirm(`Deseja assumir a responsabilidade pela OS #${id}?`)) return;
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    const index = ordens.findIndex(o => o.id === id);
    if (index !== -1) {
        ordens[index].funcionario = sessao.nome;
        ordens[index].status = "Em andamento";
        localStorage.setItem('db_ordens', JSON.stringify(ordens));
        alert("Você assumiu esta OS! Bom trabalho.");
        renderizarDashboard(sessao);
    }
}

function converterData(os) {
    const d = os.dataAbertura.split('/');
    const h = os.horaAbertura.split(':');
    return new Date(d[2], d[1] - 1, d[0], h[0], h[1]);
}

function verificarEInicializarDados() {
    const dados = localStorage.getItem('db_ordens');
    if (!dados || dados === '[]') {
        const exemplos = [{ id: "003", maquina: "Furadeira Pneumática", funcionario: "Aguardando Técnico", solicitante: "admin", setor: "Geral", defeito: "Trava quebrada", status: "Pendente", dataAbertura: "25/10/2023", horaAbertura: "14:30" }];
        localStorage.setItem('db_ordens', JSON.stringify(exemplos));
    }
}

async function fetchFact() {
    const quoteElement = document.getElementById('api-quote');
    if (!quoteElement) return;
    quoteElement.innerText = "Carregando...";
    try {
        const response = await fetch('https://api.api-ninjas.com/v1/facts', {
            method: 'GET',
            headers: { 'X-Api-Key': API_KEY }
        });
        if (!response.ok) throw new Error(`Erro API: ${response.status}`);
        const data = await response.json();
        if (data && data.length > 0) {
            quoteElement.innerText = `💡 ${data[0].fact}`;
        } else {
            throw new Error("Sem dados");
        }
    } catch (error) {
        console.warn('API Falhou, usando banco local:', error);
        const backupFacts = [
            "💡 Maintenance prevents costly repairs later.",
            "💡 Safety first: always check your tools.",
            "💡 A clean workspace improves efficiency by 30%.",
            "💡 Regular oil changes extend machine life."
        ];
        const randomFact = backupFacts[Math.floor(Math.random() * backupFacts.length)];
        quoteElement.innerText = randomFact;
    }
}