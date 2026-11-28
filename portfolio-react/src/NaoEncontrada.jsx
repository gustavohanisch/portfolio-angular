import { Link } from 'react-router-dom';

function NaoEncontrada() {
    return (
        <section>
            <h1>Página não encontrada</h1>
            <p>Este endereço não existe no Portfólio.</p>
            <Link to="/">Voltar para o início</Link>
        </section>
    );
}

export default NaoEncontrada;
