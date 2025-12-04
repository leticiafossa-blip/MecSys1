document.addEventListener('DOMContentLoaded', () => {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    if (!sessao) { window.location.href = '../HTML/login.html'; return; }

    inicializarDadosTeste();

    const selectSetor = document.getElementById('setorAtuacao');
    const selectFerramenta = document.getElementById('maquina');
    const avisoFerramenta = document.getElementById('avisoFerramenta');

    // Quando troca o setor
    selectSetor.addEventListener('change', function() {
        const setorSelecionado = this.value;
        
        // Limpa Ferramentas
        selectFerramenta.innerHTML = '<option value="" selected disabled>Selecione a ferramenta...</option>';
        selectFerramenta.disabled = false;
        avisoFerramenta.innerText = "";

        // Carrega Ferramentas do Setor
        const ferramentas = JSON.parse(localStorage.getItem('db_ferramentas')) || [];
        const ferramentasDoSetor = ferramentas.filter(f => f.setor === setorSelecionado);

        if (ferramentasDoSetor.length > 0) {
            ferramentasDoSetor.forEach(f => {
                const option = document.createElement('option');
                option.value = f.nome;
                option.text = f.nome;
                selectFerramenta.appendChild(option);
            });
        } else {
            const option = document.createElement('option');
            option.text = "Nenhuma ferramenta cadastrada neste setor";
            selectFerramenta.appendChild(option);
            selectFerramenta.disabled = true;
            avisoFerramenta.innerText = "Cadastre ferramentas primeiro.";
        }
    });

    // Salvar
    document.getElementById('formCadastro').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const novaOS = {
            id: gerarNovoId(),
            maquina: selectFerramenta.value,
            funcionario: "Aguardando Técnico", // PADRÃO INICIAL
            solicitante: sessao.nome,
            setor: selectSetor.value,
            defeito: document.getElementById('defeito').value,
            status: document.getElementById('prioridade').value,
            dataAbertura: new Date().toLocaleDateString('pt-BR'),
            horaAbertura: new Date().toLocaleTimeString('pt-BR', {hour:'2-digit', minute:'2-digit'})
        };

        let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
        ordens.push(novaOS);
        localStorage.setItem('db_ordens', JSON.stringify(ordens));
        
        alert(`OS #${novaOS.id} aberta com sucesso!`);
        window.location.href = 'dashboard.html';
    });
});

function gerarNovoId() {
    let ordens = JSON.parse(localStorage.getItem('db_ordens')) || [];
    if(ordens.length === 0) return "001";
    let max = 0;
    ordens.forEach(o => { const id = parseInt(o.id); if(id > max) max = id; });
    return (max + 1).toString().padStart(3, '0');
}

function inicializarDadosTeste() {
    if (!localStorage.getItem('db_ferramentas')) {
        const tools = [
            { nome: "Torno CNC Romi", setor: "Usinagem" },
            { nome: "Empilhadeira Toyota", setor: "Logística" },
            { nome: "Parafusadeira Bosch", setor: "Manutenção" }
        ];
        localStorage.setItem('db_ferramentas', JSON.stringify(tools));
    }
}