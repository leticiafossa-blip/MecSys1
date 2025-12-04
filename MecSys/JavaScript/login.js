document.addEventListener('DOMContentLoaded', () => {
    // 1. Cria usuários padrão
    if (!localStorage.getItem('db_usuarios')) {
        const users = [
            { nome: "admin", senha: "123", cargo: "admin", setor: "Geral" },
            { nome: "lider", senha: "123", cargo: "lideranca", setor: "Usinagem" },
            { nome: "tecnico", senha: "123", cargo: "tecnico", setor: "Manutenção" },
            { nome: "solicitante", senha: "123", cargo: "solicitante", setor: "Usinagem" }
        ];
        localStorage.setItem('db_usuarios', JSON.stringify(users));
    }

    // 2. Lógica do Olho (Ver Senha)
    const togglePassword = document.querySelector('#togglePassword');
    const password = document.querySelector('#password');

    togglePassword.addEventListener('click', function () {
        // Troca o tipo do input
        const type = password.getAttribute('type') === 'password' ? 'text' : 'password';
        password.setAttribute('type', type);
        
        // Troca o ícone (olho aberto / fechado)
        this.classList.toggle('fa-eye');
        this.classList.toggle('fa-eye-slash');
    });

    // 3. Lógica de Login
    const form = document.getElementById('loginForm');

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        const usuarioInput = document.getElementById('username').value.trim();
        const senhaInput = document.getElementById('password').value.trim();

        const usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
        const userEncontrado = usuarios.find(u => u.nome === usuarioInput && u.senha === senhaInput);

        if (userEncontrado) {
            // Verifica Bloqueio
            if (userEncontrado.bloqueado) {
                alert("ACESSO NEGADO.\nSeu usuário está bloqueado.");
                return;
            }

            // Login Sucesso
            localStorage.removeItem('usuarioSessao');
            localStorage.removeItem('usuarioLogado');

            const sessao = {
                nome: userEncontrado.nome,
                cargo: userEncontrado.cargo,
                setor: userEncontrado.setor,
                setores: userEncontrado.setores || [userEncontrado.setor]
            };
            
            localStorage.setItem('usuarioSessao', JSON.stringify(sessao));
            window.location.href = 'dashboard.html';
        } else {
            alert("Login inválido! Tente: admin / 123");
        }
    });
});