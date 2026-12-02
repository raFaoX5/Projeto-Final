import { useEffect, useState } from 'react'
import { validarCategoria } from '../utils/categorias.js'

const VAZIO = { nome: '', tipo: 'despesa', limitePercentual: '' }

// onSubmit(dados) deve devolver uma Promise<boolean> (true = salvou com sucesso).
export function CategoriaForm({ editando = null, onSubmit, onCancelar, salvando = false, erroApi = '' }) {
  const [campos, setCampos] = useState(VAZIO)
  const [erroForm, setErroForm] = useState('')

  // Entrar/sair do modo edição preenche ou limpa o formulário.
  useEffect(() => {
    setErroForm('')
    if (editando) {
      setCampos({
        nome: editando.nome ?? '',
        tipo: editando.tipo ?? 'despesa',
        limitePercentual: editando.limitePercentual ?? '',
      })
    } else {
      setCampos(VAZIO)
    }
  }, [editando])

  function alterar(evento) {
    const { name, value } = evento.target
    setCampos((atual) => {
      const novo = { ...atual, [name]: value }
      if (name === 'tipo' && value === 'receita') novo.limitePercentual = ''
      return novo
    })
  }

  async function enviar(evento) {
    evento.preventDefault()
    setErroForm('')
    let dados
    try {
      dados = validarCategoria(campos)
    } catch (erro) {
      setErroForm(erro.message) // RF06: mostra a mensagem e NÃO chama a API
      return
    }
    const ok = await onSubmit(dados)
    if (ok) setCampos(VAZIO)
  }

  const receita = campos.tipo === 'receita'

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>{editando ? 'Editar categoria' : 'Nova categoria'}</h2>

      <label>
        Nome
        <input
          name="nome"
          value={campos.nome}
          onChange={alterar}
          placeholder="Ex.: Lazer"
          disabled={salvando}
        />
      </label>

      <label>
        Tipo
        <select name="tipo" value={campos.tipo} onChange={alterar} disabled={salvando || !!editando}>
          <option value="despesa">Despesa</option>
          <option value="receita">Receita</option>
        </select>
      </label>

      <label>
        Limite (% da receita do mês)
        <input
          name="limitePercentual"
          value={campos.limitePercentual}
          onChange={alterar}
          placeholder={receita ? 'Não se aplica a receitas' : 'Opcional, de 1 a 100'}
          inputMode="decimal"
          disabled={salvando || receita}
        />
      </label>

      {erroForm && <p className="mensagem erro" role="alert">{erroForm}</p>}
      {erroApi && <p className="mensagem erro" role="alert">{erroApi}</p>}

      <div className="formulario-acoes">
        <button type="submit" disabled={salvando}>
          {salvando ? 'Salvando…' : editando ? 'Salvar alterações' : 'Cadastrar'}
        </button>
        {editando && (
          <button type="button" className="secundario" onClick={onCancelar} disabled={salvando}>
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
