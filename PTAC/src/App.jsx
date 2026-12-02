import { useEffect, useState } from 'react'
import { apiDelete, apiGet, apiPost, apiPut, extrairItem, extrairLista, getUsuarioId, setUsuarioId } from './api.js'
import { filtrarCategorias, getId, montarPayload } from './utils/categorias.js'
import { Busca } from './components/Busca.jsx'
import { CategoriaForm } from './components/CategoriaForm.jsx'
import { ListaCategorias } from './components/ListaCategorias.jsx'
import { UsuarioBar } from './components/UsuarioBar.jsx'

function App() {
  const [usuarioId, setUsuario] = useState(() => getUsuarioId())
  const [categorias, setCategorias] = useState([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState(null)
  const [salvando, setSalvando] = useState(false)
  const [erroForm, setErroForm] = useState('')
  const [aviso, setAviso] = useState('')

  function selecionarUsuario(id) {
    setUsuarioId(id) // atualiza o header x-user-id usado pelo api.js
    setUsuario(id)
    setEditando(null)
    setAviso('')
  }

  // RF01: carrega a lista no primeiro render (e ao trocar de usuário).
  useEffect(() => {
    if (usuarioId === null) {
      setCategorias([])
      setCarregando(false)
      setErro('')
      return
    }
    const controller = new AbortController()
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const resposta = await apiGet('/categorias', { signal: controller.signal })
        setCategorias(extrairLista(resposta))
      } catch (e) {
        if (e.name === 'AbortError') return
        setErro(e.message)
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }
    carregar()
    return () => controller.abort()
  }, [usuarioId, tentativa])

  // RF02 + RF03: cadastra (POST) ou edita (PUT) e atualiza a lista pelo estado, sem novo GET.
  async function salvar(dados) {
    setSalvando(true)
    setErroForm('')
    setAviso('')
    try {
      const payload = montarPayload(dados, editando)
      if (editando) {
        const id = getId(editando)
        const atualizado = extrairItem(await apiPut(`/categorias/${id}`, payload))
        setCategorias((lista) =>
          lista.map((c) => (getId(c) === id ? { ...c, ...payload, ...atualizado } : c))
        )
        setEditando(null)
        setAviso('Categoria atualizada.')
      } else {
        const criado = extrairItem(await apiPost('/categorias', payload))
        setCategorias((lista) => [...lista, criado])
        setAviso('Categoria cadastrada.')
      }
      return true
    } catch (e) {
      setErroForm(e.message)
      return false
    } finally {
      setSalvando(false)
    }
  }

  // RF04: DELETE e remoção da lista com filter.
  async function excluir(categoria) {
    if (!window.confirm(`Excluir a categoria "${categoria.nome}"?`)) return
    setErro('')
    setAviso('')
    setSalvando(true)
    try {
      const id = getId(categoria)
      await apiDelete(`/categorias/${id}`)
      setCategorias((lista) => lista.filter((c) => getId(c) !== id))
      if (editando && getId(editando) === id) setEditando(null)
      setAviso('Categoria excluída.')
    } catch (e) {
      // ex.: categoria com lançamentos não pode ser removida
      setAviso('')
      setErroForm(e.message)
    } finally {
      setSalvando(false)
    }
  }

  const visiveis = filtrarCategorias(categorias, busca)

  return (
    <div className="app">
      <header className="cabecalho">
        <h1>Controle Financeiro</h1>
        <p>Categorias de receitas e despesas</p>
        <UsuarioBar usuarioId={usuarioId} onSelecionar={selecionarUsuario} />
      </header>

      {usuarioId === null ? (
        <p className="mensagem">Selecione ou crie um usuário para gerenciar as categorias.</p>
      ) : (
        <main className="conteudo">
          <section className="regiao-form">
            <CategoriaForm
              editando={editando}
              onSubmit={salvar}
              onCancelar={() => {
                setEditando(null)
                setErroForm('')
              }}
              salvando={salvando}
              erroApi={erroForm}
            />
          </section>

          <section className="regiao-lista">
            <h2>Categorias</h2>
            <Busca valor={busca} onChange={setBusca} />
            {aviso && <p className="mensagem sucesso" role="status">{aviso}</p>}
            <ListaCategorias
              categorias={visiveis}
              totalGeral={categorias.length}
              carregando={carregando}
              erro={erro}
              onTentarNovamente={() => setTentativa((n) => n + 1)}
              onEditar={(c) => {
                setEditando(c)
                setErroForm('')
                setAviso('')
              }}
              onExcluir={excluir}
              ocupado={salvando}
            />
          </section>
        </main>
      )}
    </div>
  )
}

export default App
