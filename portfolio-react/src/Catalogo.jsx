import { useEffect, useState } from 'react';
import API from './api.js';

// Catalogo: busca e exibe as tecnologias cadastradas na API.
function Catalogo() {
    const [tecnologias, setTecnologias] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    useEffect(() => {
    // Busca as tecnologias e guarda a resposta no estado.
    async function buscarTecnologias() {
        try {
        const resposta = await fetch(API + '/api/tecnologias');

        if (!resposta.ok) {
            throw new Error('Erro HTTP ' + resposta.status);
        }
        const dados = await resposta.json();
        setTecnologias(dados);
    } catch (falha) {
        setErro('Não foi possível carregar as tecnologias: ' + falha.message);
    } finally {
        setCarregando(false);
    }
    }

    // Executa a busca apenas uma vez, quando o componente é carregado.
        buscarTecnologias();
    }, []);

    return (
        <section className="catalogo">
            <h2>Catálogo de tecnologias</h2>

            {carregando && <p>Carregando tecnologias...</p>}

            {erro && <p className="erro">{erro}</p>}

            {!carregando && !erro && tecnologias.length === 0 && (
                <p>Nenhuma tecnologia cadastrada.</p>
            )}

            {!carregando && !erro && tecnologias.length > 0 && (
                
                <ul>
                {tecnologias.map((t) => (
                    <li key={t.id}>
                        {t.nome} · {t.categoria}
                    </li>
                ))}
            </ul>
            )}
        </section>
    );
}

export default Catalogo;
