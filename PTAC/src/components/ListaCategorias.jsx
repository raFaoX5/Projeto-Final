import { CategoriaCard } from './CategoriaCard.jsx'
import { getId } from '../utils/categorias.js'

// Recebe só dados já prontos: os estados carregando/erro/vazio ficam aqui.
export function ListaCategorias({
  categorias,
  totalGeral,
  carregando,
  erro,
  onTentarNovamente,
  onEditar,
  onExcluir,
  ocupado,
}) {
  if (carregando) return <p className="mensagem">Carregando categorias…</p>

  if (erro) {
    return (
      <div className="mensagem erro" role="alert">
        <p>Erro: {erro}</p>
        <button type="button" onClick={onTentarNovamente}>Tentar novamente</button>
      </div>
    )
  }

  if (totalGeral === 0) return <p className="mensagem">Nenhuma categoria cadastrada ainda.</p>
  if (categorias.length === 0) return <p className="mensagem">Nenhuma categoria encontrada para essa busca.</p>

  return (
    <ul className="lista" aria-label="lista de categorias">
      {categorias.map((c) => (
        <CategoriaCard
          key={getId(c)}
          categoria={c}
          onEditar={onEditar}
          onExcluir={onExcluir}
          desabilitado={ocupado}
        />
      ))}
    </ul>
  )
}
