import { formatarLimite, getId } from '../utils/categorias.js'

export function CategoriaCard({ categoria, onEditar, onExcluir, desabilitado = false }) {
  const rotuloTipo = categoria.tipo === 'receita' ? 'Receita' : 'Despesa'
  return (
    <li className="cartao" data-testid="cartao-categoria">
      <div className="cartao-topo">
        <h3>{categoria.nome}</h3>
        <span className={`selo selo-${categoria.tipo}`}>{rotuloTipo}</span>
      </div>
      <p className="cartao-limite">{formatarLimite(categoria.limitePercentual)}</p>
      <p className="cartao-id">ID: {String(getId(categoria))}</p>
      <div className="cartao-acoes">
        <button type="button" onClick={() => onEditar(categoria)} disabled={desabilitado}>
          Editar
        </button>
        <button
          type="button"
          className="perigo"
          onClick={() => onExcluir(categoria)}
          disabled={desabilitado}
        >
          Excluir
        </button>
      </div>
    </li>
  )
}
