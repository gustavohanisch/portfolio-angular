
import { useEffect, useState } from 'react';
import API from './api.js';

// NovoProjeto: formulário para cadastrar ou editar projetos.
function NovoProjeto({ token, projetoEditando, aoSalvar, aoExpirar, aoCancelar }) {
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [tecnologias, setTecnologias] = useState('');
    const [ano, setAno] = useState('');
    const [linkGithub, setLinkGithub] = useState('');
    const [aviso, setAviso] = useState('');
    const [erro, setErro] = useState('');

    // Preenche o formulário quando um projeto é selecionado.
    useEffect(() => {
        if (projetoEditando) {
            setNome(projetoEditando.nome ?? '');
            setDescricao(projetoEditando.descricao ?? '');
            setTecnologias(projetoEditando.tecnologias ?? '');
            setAno(projetoEditando.ano ?? '');
            setLinkGithub(projetoEditando.link_github ?? '');
        } else {
            setNome('');
            setDescricao('');
            setTecnologias('');
            setAno('');
            setLinkGithub('');
        }

        setAviso('');
        setErro('');
    }, [projetoEditando]);

    // Envia os dados para cadastrar ou atualizar um projeto.
    async function salvar(e) {
        e.preventDefault();
        setAviso('');
        setErro('');

        const editando = Boolean(projetoEditando);

        const projeto = {
            nome,
            descricao,
            tecnologias,
            ano: Number(ano),
            link_github: linkGithub,
        };

        const endereco = editando
            ? API + '/api/projetos/' + projetoEditando.id
            : API + '/api/projetos';

        try {
            const resposta = await fetch(endereco, {
                method: editando ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token,
                },
                body: JSON.stringify(projeto),
            });

            const dados = await resposta.json().catch(() => ({}));

            if (resposta.status === 401) {
                aoExpirar();
                return;
            }

            if (!resposta.ok) {
                throw new Error(dados.erro || 'Erro HTTP ' + resposta.status);
            }

            if (editando) {
                setAviso('Projeto atualizado com sucesso.');
                aoSalvar({ ...projeto, id: projetoEditando.id }, true);
            } else {
                setAviso('Projeto ' + dados.id + ' cadastrado.');
                aoSalvar({ ...projeto, id: dados.id }, false);

                setNome('');
                setDescricao('');
                setTecnologias('');
                setAno('');
                setLinkGithub('');
            }
        } catch (falha) {
    if (falha instanceof TypeError) {
        setErro('Não foi possível conectar à API. Verifique se o servidor está ligado e tente novamente.');
    } else {
        setErro('Não deu para salvar: ' + falha.message);
    }
}
    }

    return (
        <form onSubmit={salvar}>
            <h3>{projetoEditando ? 'Editar projeto' : 'Novo projeto'}</h3>

            <label>
                Nome
                <input
                    name="nome"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                />
            </label>

            <label>
                Descrição
                <textarea
                    name="descricao"
                    value={descricao}
                    onChange={(e) => setDescricao(e.target.value)}
                />
            </label>

            <label>
                Tecnologias
                <input
                    name="tecnologias"
                    value={tecnologias}
                    onChange={(e) => setTecnologias(e.target.value)}
                />
            </label>

            <label>
                Ano
                <input
                    name="ano"
                    type="number"
                    value={ano}
                    onChange={(e) => setAno(e.target.value)}
                />
            </label>

            <label>
                Link do GitHub
                <input
                    name="linkGithub"
                    type="url"
                    value={linkGithub}
                    onChange={(e) => setLinkGithub(e.target.value)}
                />
            </label>

            <button type="submit">
                {projetoEditando ? 'Salvar alterações' : 'Cadastrar projeto'}
            </button>

            {projetoEditando && (
                <button type="button" onClick={aoCancelar}>
                    Cancelar edição
                </button>
            )}

            {aviso && <p className="aviso">{aviso}</p>}
            {erro && <p className="erro">{erro}</p>}
        </form>
    );
}

export default NovoProjeto;
