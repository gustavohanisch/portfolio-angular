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
    } catch {
                try {
                    const respostaLocal = await fetch(
                        import.meta.env.BASE_URL + 'tecnologias.json'
                    );

                    if (!respostaLocal.ok) {
                        throw new Error('Não foi possível carregar a cópia das tecnologias.');
                    }

                    const dadosLocais = await respostaLocal.json();
                    setTecnologias(dadosLocais);
                    setErro('A API está indisponível. Exibindo uma cópia das tecnologias.');
                } catch {
                    setErro('Não foi possível carregar as tecnologias.');
                }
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

            {!carregando && tecnologias.length > 0 && (
                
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
