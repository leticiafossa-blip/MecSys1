document.addEventListener('DOMContentLoaded', () => {
    // Verifica Login
    if (!localStorage.getItem('usuarioSessao')) { window.location.href = '../HTML/login.html'; }
    
    document.getElementById('formFerramenta').addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Dados da ferramenta (Sem foto)
        const ferramenta = {
            id: Date.now(),
            nome: document.getElementById('nomeFerramenta').value,
            setor: document.getElementById('setorFerramenta').value,
            cadastradoPor: JSON.parse(localStorage.getItem('usuarioSessao')).nome
        };

        // Salva
        let ferramentas = JSON.parse(localStorage.getItem('db_ferramentas')) || [];
        ferramentas.push(ferramenta);
        localStorage.setItem('db_ferramentas', JSON.stringify(ferramentas));

        alert("Ferramenta cadastrada com sucesso!");
        window.location.href = 'dashboard.html';
    });
});