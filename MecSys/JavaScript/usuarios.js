document.addEventListener('DOMContentLoaded', () => {
    const sessao = JSON.parse(localStorage.getItem('usuarioSessao'));
    if (!sessao || (sessao.cargo !== 'admin' && sessao.cargo !== 'lideranca')) {
        alert("Acesso restrito."); window.location.href = 'dashboard.html'; return;
    }
    carregarUsuarios(sessao);
    configurarFormularioCadastro();
    configurarFormularioEdicao();
});

function carregarUsuarios(sessao) {
    let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
    const tbody = document.getElementById('tabela-usuarios');
    tbody.innerHTML = '';

    if (sessao.cargo === 'lideranca') {
        usuarios = usuarios.filter(u => u.setores && u.setores.includes(sessao.setor));
    }

    usuarios.forEach(u => {
        const listaSetores = u.setores ? u.setores : [u.setor];
        const setoresStr = listaSetores.join(', ');
        
        let statusBadge = `<span class="badge bg-success">Ativo</span>`;
        let linhaStyle = '';
        if (u.bloqueado) { statusBadge = `<span class="badge bg-danger">Bloqueado</span>`; linhaStyle = 'background-color: #ffebee;'; }

        let acoesHTML = `<button class="btn btn-sm btn-outline-primary" onclick="alterarSenha('${u.nome}')" title="Alterar Senha"><i class="fas fa-key"></i></button>`;

        if (sessao.cargo === 'admin') {
            acoesHTML += `<button class="btn btn-sm btn-outline-warning ms-1" onclick="abrirModalEdicao('${u.nome}')" title="Editar"><i class="fas fa-pencil-alt"></i></button>`;
            if (u.nome !== sessao.nome) {
                const iconeLock = u.bloqueado ? 'fa-unlock' : 'fa-lock';
                const corLock = u.bloqueado ? 'btn-outline-success' : 'btn-outline-danger';
                acoesHTML += `<button class="btn btn-sm ${corLock} ms-1" onclick="toggleBloqueio('${u.nome}')"><i class="fas ${iconeLock}"></i></button>`;
            }
        }

        const tr = document.createElement('tr');
        tr.style = linhaStyle;
        tr.innerHTML = `
            <td>#${u.id || '---'}</td>
            <td>
                <div class="d-flex align-items-center">
                    <div class="user-avatar d-flex align-items-center justify-content-center text-white bg-secondary fw-bold">${u.nome.charAt(0).toUpperCase()}</div>
                    <div class="ms-3"><p class="fw-bold mb-0">${u.nome} ${statusBadge}</p><p class="text-muted mb-0" style="font-size: 0.8rem;">${u.nascimento || ''}</p></div>
                </div>
            </td>
            <td><span class="badge bg-light text-dark border">${u.cargo}</span></td>
            <td><small>${setoresStr}</small></td>
            <td>${acoesHTML}</td>
        `;
        tbody.appendChild(tr);
    });
}

window.toggleBloqueio = function(nomeUsuario) {
    let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
    const index = usuarios.findIndex(u => u.nome === nomeUsuario);
    if (index !== -1) {
        usuarios[index].bloqueado = !usuarios[index].bloqueado;
        localStorage.setItem('db_usuarios', JSON.stringify(usuarios));
        carregarUsuarios(JSON.parse(localStorage.getItem('usuarioSessao')));
    }
};

function configuringFormularioCadastro() {
    document.getElementById('formNovoUsuario').addEventListener('submit', (e) => {
        e.preventDefault();
        const setoresMarcados = [];
        document.querySelectorAll('.check-setor:checked').forEach(chk => setoresMarcados.push(chk.value));
        if (setoresMarcados.length === 0) { alert("Selecione ao menos um setor."); return; }

        const novoUsuario = {
            id: Date.now().toString().slice(-4),
            nome: document.getElementById('nomeUser').value,
            senha: document.getElementById('senhaUser').value,
            nascimento: document.getElementById('nascUser').value,
            cargo: document.getElementById('cargoUser').value,
            setor: setoresMarcados[0],
            setores: setoresMarcados,
            bloqueado: false
            // FOTO REMOVIDA DAQUI
        };

        let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
        if(usuarios.find(u => u.nome === novoUsuario.nome)) { alert("Usuário já existe."); return; }
        usuarios.push(novoUsuario);
        localStorage.setItem('db_usuarios', JSON.stringify(usuarios));
        alert("Usuário criado!");
        location.reload();
    });
}

// Edição e Alterar Senha (Mantidos iguais)
window.abrirModalEdicao = function(nomeUsuario) { /* Código igual ao anterior */ 
    let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
    const user = usuarios.find(u => u.nome === nomeUsuario);
    if (user) {
        document.getElementById('editNomeOriginal').value = user.nome;
        document.getElementById('editNomeUser').value = user.nome;
        document.getElementById('editCargoUser').value = user.cargo;
        const userSetores = user.setores || [user.setor];
        document.querySelectorAll('.check-setor-edit').forEach(chk => { chk.checked = userSetores.includes(chk.value); });
        new bootstrap.Modal(document.getElementById('modalEditarUsuario')).show();
    }
};

function configuringFormularioEdicao() { /* Código igual ao anterior */
    document.getElementById('formEditarUsuario').addEventListener('submit', (e) => {
        e.preventDefault();
        const nomeOriginal = document.getElementById('editNomeOriginal').value;
        const novoCargo = document.getElementById('editCargoUser').value;
        const novosSetores = [];
        document.querySelectorAll('.check-setor-edit:checked').forEach(chk => novosSetores.push(chk.value));
        if (novosSetores.length === 0) { alert("Selecione setor."); return; }

        let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
        const index = usuarios.findIndex(u => u.nome === nomeOriginal);
        if (index !== -1) {
            usuarios[index].cargo = novoCargo;
            usuarios[index].setores = novosSetores;
            usuarios[index].setor = novosSetores[0];
            localStorage.setItem('db_usuarios', JSON.stringify(usuarios));
            alert("Atualizado!");
            location.reload();
        }
    });
}

window.alterarSenha = function(nomeUsuario) { /* Código igual ao anterior */
    const novaSenha = prompt(`Nova senha para ${nomeUsuario}:`);
    if (novaSenha) {
        let usuarios = JSON.parse(localStorage.getItem('db_usuarios')) || [];
        const index = usuarios.findIndex(u => u.nome === nomeUsuario);
        if (index !== -1) {
            usuarios[index].senha = novaSenha;
            localStorage.setItem('db_usuarios', JSON.stringify(usuarios));
            alert("Senha alterada.");
        }
    }
};