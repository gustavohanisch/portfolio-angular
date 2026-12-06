import { useEffect, useState } from 'react';
import API from './api.js';
import NovoProjeto from './NovoProjeto.jsx';

// Gestao: a área de quem cuida do Portfólio. Mora no endereço "/gestao".
function Gestao() {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [token, setToken] = useState(localStorage.getItem('token') ?? '');
    const [projetos, setProjetos] = useState([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');
    const [avisoLogin, setAvisoLogin] = useState('');
    const [projetoEditando, setProjetoEditando] = useState(null);

// Apresenta uma mensagem amigável quando a API está indisponível.
    function mensagemFalha(falha) {
        if (falha instanceof TypeError) {
            return 'Não foi possível conectar à API. Verifique se o servidor está ligado e tente novamente.';
        }

        return falha.message;
    }

    // Remove o token e retorna a pessoa para o login.
    function expirarSessao() {
        localStorage.removeItem('token');
        setToken('');
        setProjetos([]);
        setProjetoEditando(null);
        setErro('');
        setAvisoLogin('Sua sessão expirou. Faça login novamente.');
    }

    // Envia email e senha para a API.
    async function entrar(e) {
        e.preventDefault();
        setErro('');

        try {
            const resposta = await fetch(API + '/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email, senha: senha }),
            });

            const dados = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                throw new Error(dados.erro || 'Falha no login.');
            }

            localStorage.setItem('token', dados.token);
            setToken(dados.token);
            setAvisoLogin('');
            setSenha('');
        } catch (falha) {
            setErro('Não deu para entrar: ' + mensagemFalha(falha));
        }
    }

    // Carrega os projetos cadastrados na API.
    useEffect(() => {
        if (!token) {
            setProjetos([]);
            return;
        }

        async function carregarProjetos() {
            setCarregando(true);
            setErro('');

            try {
                const resposta = await fetch(API + '/api/projetos/todos', {
                    headers: {
                        'Authorization': 'Bearer ' + token,
                    },
                });

                const dados = await resposta.json().catch(() => ({}));

                if (resposta.status === 401) {
                    expirarSessao();
                    return;
                }

                if (!resposta.ok) {
                    throw new Error(dados.erro || 'Erro HTTP ' + resposta.status);
                }

                setProjetos(dados);
            } catch (falha) {
                setErro('Não foi possível carregar os projetos: ' + mensagemFalha(falha));
            } finally {
                setCarregando(false);
            }
        }

        carregarProjetos();
    }, [token]);

    // Exclui um projeto e atualiza a lista sem recarregar a página.
    async function excluir(id) {
        const confirmar = window.confirm('Tem certeza de que deseja excluir este projeto?');

        if (!confirmar) {
            return;
        }

        setErro('');

        try {
            const resposta = await fetch(API + '/api/projetos/' + id, {
                method: 'DELETE',
                headers: {
                    'Authorization': 'Bearer ' + token,
                },
            });

            const dados = await resposta.json().catch(() => ({}));

            if (resposta.status === 401) {
                expirarSessao();
                return;
            }

            if (!resposta.ok) {
                throw new Error(dados.erro || 'Erro HTTP ' + resposta.status);
            }

            setProjetos((listaAtual) =>
                listaAtual.filter((projeto) => projeto.id !== id)
            );

            if (projetoEditando?.id === id) {
                setProjetoEditando(null);
            }
        } catch (falha) {
            setErro('Não foi possível excluir o projeto: ' + mensagemFalha(falha));
        }
    }

    // Atualiza a lista depois de cadastrar ou editar um projeto.
    function atualizarLista(projeto, editando) {
        if (editando) {
            setProjetos((listaAtual) =>
                listaAtual.map((item) =>
                    item.id === projeto.id ? projeto : item
                )
            );
        } else {
            setProjetos((listaAtual) => [...listaAtual, projeto]);
        }

        setProjetoEditando(null);
        setErro('');
    }

    // Encerra a sessão.
    function sair() {
        localStorage.removeItem('token');
        setToken('');
        setProjetos([]);
        setProjetoEditando(null);
        setErro('');
        setAvisoLogin('');
    }

    // Sem token, mostra a tela de login.
    if (!token) {
        return (
            <section className="gestao">
                <h2>Gestão</h2>

                <form onSubmit={entrar}>
                    <label>
                        E-mail
                        <input
                            name="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>

                    <label>
                        Senha
                        <input
                            name="senha"
                            type="password"
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                        />
                    </label>

                    <button type="submit">Entrar</button>
                </form>

                {avisoLogin && <p className="aviso">{avisoLogin}</p>}
                {erro && <p className="erro">{erro}</p>}
            </section>
        );
    }

    // Com token, mostra a área de gestão.
    return (
        <section className="gestao">
            <h2>Gestão</h2>
            <p>Você entrou. O token está guardado.</p>

            <NovoProjeto
                token={token}
                projetoEditando={projetoEditando}
                aoSalvar={atualizarLista}
                aoExpirar={expirarSessao}
                aoCancelar={() => setProjetoEditando(null)}
            />

            <h3>Projetos cadastrados</h3>

            {carregando && <p>Carregando projetos...</p>}
            {erro && <p className="erro">{erro}</p>}

            {!carregando && !erro && projetos.length === 0 && (
                <p>Nenhum projeto cadastrado ainda.</p>
            )}

            {!carregando && projetos.map((projeto) => (
                <article key={projeto.id} className="projeto-gestao">
                    <h4>{projeto.nome}</h4>
                    <p>{projeto.descricao}</p>
                    <p>Ano: {projeto.ano}</p>

                    <button onClick={() => setProjetoEditando(projeto)}>
                        Editar
                    </button>

                    <button onClick={() => excluir(projeto.id)}>
                        Excluir
                    </button>
                </article>
            ))}

            <button onClick={sair}>Sair</button>
        </section>
    );
}

export default Gestao;
