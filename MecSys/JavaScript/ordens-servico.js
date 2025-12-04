document.addEventListener('DOMContentLoaded', () => {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    
    // Verifica se está logado
    if (!sessao) { 
        window.location.href = '../HTML/login.html'; 
        return; 
    }

    // --- CORREÇÃO: Oculta menu usuários se não for admin/lider ---
    if(sessao.cargo !== 'admin' && sessao.cargo !== 'lideranca') {
        const menuUsers = document.getElementById('menu-usuarios');
        if(menuUsers) {
            menuUsers.style.display = 'none'; // Some com o botão
        }
    }

    // Carrega filtros e dados
    aplicarFiltros(); 
});

function aplicarFiltros() {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];

    // 1. Regra de Permissão
    if (sessao.cargo === 'solicitante') {
        ordens = ordens.filter(os => os.solicitante === sessao.nome);
    } else if (sessao.cargo !== 'admin') {
        // Liderança e Técnico veem OS dos setores permitidos
        ordens = ordens.filter(os => {
            const setorOS = os.setor || 'Geral';
            if (sessao.setores) return sessao.setores.includes(setorOS);
            return sessao.setor === setorOS;
        });
    }

    // 2. Filtros de Tela
    const dataIni = document.getElementById('filtroDataIni').value;
    const dataFim = document.getElementById('filtroDataFim').value;
    const nomeSol = document.getElementById('filtroSolicitante').value.toLowerCase();
    const nomeTec = document.getElementById('filtroTecnico').value.toLowerCase();

    ordens = ordens.filter(os => {
        let passou = true;
        const [d, m, y] = os.dataAbertura.split('/');
        const dataOS = `${y}-${m}-${d}`;

        if (dataIni && dataOS < dataIni) passou = false;
        if (dataFim && dataOS > dataFim) passou = false;
        if (nomeSol && !os.solicitante.toLowerCase().includes(nomeSol)) passou = false;
        if (nomeTec && !os.funcionario.toLowerCase().includes(nomeTec)) passou = false;

        return passou;
    });

    // Ordenação
    ordens.sort((a, b) => {
        if (a.status === 'Urgente' && b.status !== 'Urgente') return -1;
        if (a.status !== 'Urgente' && b.status === 'Urgente') return 1;
        return converterData(a) - converterData(b);
    });

    renderizar(ordens);
}

function limparFiltros() {
    document.getElementById('filtroDataIni').value = '';
    document.getElementById('filtroDataFim').value = '';
    document.getElementById('filtroSolicitante').value = '';
    document.getElementById('filtroTecnico').value = '';
    aplicarFiltros();
}

function renderizar(listaOrdens) {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    const container = document.getElementById('os-container');
    container.innerHTML = '';

    if (listaOrdens.length === 0) {
        container.innerHTML = '<div class="col-12 text-center text-muted py-5">Nenhuma OS encontrada.</div>';
        return;
    }

    listaOrdens.forEach(os => {
        let btnColor = '#eee', txtColor = '#333', statusClass = 'status-Padrao';
        if (os.status === 'Pendente') { btnColor = '#fff8e1'; txtColor = '#fbc02d'; statusClass = 'status-Pendente'; }
        else if (os.status === 'Em andamento') { btnColor = '#e3f2fd'; txtColor = '#1565c0'; statusClass = 'status-Andamento'; }
        else if (os.status === 'Urgente') { btnColor = '#ffebee'; txtColor = '#c62828'; statusClass = 'status-Urgente'; }
        else if (os.status === 'Finalizado') { btnColor = '#e8f5e9'; txtColor = '#2e7d32'; statusClass = 'status-Finalizado'; }

        // Botão Assumir (Técnico)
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
                            <li><a class="dropdown-item text-success fw-bold" onclick="mudarStatus('${os.id}', 'Finalizado')"><i class="fas fa-check-circle me-2"></i>Finalizar</a></li>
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

function mudarStatus(id, novoStatus) {
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    const index = ordens.findIndex(o => o.id === id);
    if (index !== -1) {
        ordens[index].status = novoStatus;
        localStorage.setItem('db_ordens', JSON.stringify(ordens));
        aplicarFiltros(); 
    }
}

function assumirOS(id) {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    if (!confirm(`Deseja assumir esta OS?`)) return;

    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    const index = ordens.findIndex(o => o.id === id);
    if (index !== -1) {
        ordens[index].funcionario = sessao.nome;
        ordens[index].status = "Em andamento";
        localStorage.setItem('db_ordens', JSON.stringify(ordens));
        aplicarFiltros();
    }
}

function converterData(os) {
    const d = os.dataAbertura.split('/');
    const h = os.horaAbertura.split(':');
    return new Date(d[2], d[1]-1, d[0], h[0], h[1]);
}