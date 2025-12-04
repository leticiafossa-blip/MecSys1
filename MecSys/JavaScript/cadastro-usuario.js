document.addEventListener('DOMContentLoaded', () => {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    
    // Proteção: Somente Admin entra aqui
    if (!sessao || sessao.cargo !== 'admin') { 
        alert("Acesso Negado.");
        window.location.href = 'dashboard.html'; 
        return; 
    }

    document.getElementById('formUsuario').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const novoUsuario = {
            nome: document.getElementById('nomeUser').value,
            senha: document.getElementById('senhaUser').value,
            setor: document.getElementById('setorUser').value,
            cargo: document.getElementById('cargoUser').value // admin, lideranca, tecnico, solicitante
        };

        let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
        
        // Verifica se já existe
        if(usuarios.find(u => u.nome === novoUsuario.nome)) {
            alert("Usuário já existe!");
            return;
        }

        usuarios.push(novoUsuario);
        localStorage.setItem('db_usuarios', JSON.stringify(usuarios));

        alert("Usuário criado com sucesso!");
        window.location.href = 'dashboard.html';
    });
});