import { useEffect, useState } from 'react';
import API from './api.js';
import CardProjeto from './CardProjeto.jsx';
import Contato from './Contato.jsx';
import Catalogo from './Catalogo.jsx';

// Inicio: a tela publica do Portfolio. Mora no endereco "/".
function Inicio() {
    const [projetos, setProjetos] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState('');

    // buscarProjetos: pede a lista para a API e guarda a resposta no estado.
    
async function buscarProjetos() {
  try {
    const resposta = await fetch(API + '/api/projetos');

    if (!resposta.ok) {
      throw new Error('a API respondeu ' + resposta.status);
    }

    const dados = await resposta.json();
    setProjetos(dados);
  } catch (falha) {
    try {
      const respostaLocal = await fetch(import.meta.env.BASE_URL + 'projetos.json');

      if (!respostaLocal.ok) {
        throw new Error('não foi possível carregar a cópia local');
      }

      const dadosLocais = await respostaLocal.json();
      setProjetos(dadosLocais);
      setErro('A API está indisponível. Exibindo uma cópia dos projetos.');
    } catch {
      setErro('Não foi possível carregar os projetos.');
    }
  }

  setCarregando(false);
}


    // O efeito roda depois que a tela foi desenhada. A lista vazia do fim diz: so na primeira vez.
    useEffect(() => {
        buscarProjetos();
    }, []);
  
  return (
    <>
        <h2>Projetos</h2>
        {carregando && <p>Carregando projetos...</p>}
        {erro && <p className="erro">{erro}</p>}
        <div className="cards">
          {projetos.map((p) => (
            <CardProjeto
              key={p.id}
              nome={p.nome}
              descricao={p.descricao}
              tecnologias={p.tecnologias}
              link_github={p.link_github}
              ano={p.ano}
            />
          ))}
        </div>
        <Catalogo />
        <Contato />
    </>
  );
}

export default Inicio;