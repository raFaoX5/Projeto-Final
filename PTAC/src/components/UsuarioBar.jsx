import { useEffect, useState } from 'react'
import { apiGet, apiPost, extrairItem, extrairLista } from '../api.js'
import { getId } from '../utils/categorias.js'

// A API não tem login: o usuário é identificado pelo header x-user-id.
export function UsuarioBar({ usuarioId, onSelecionar }) {
  const [usuarios, setUsuarios] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [novo, setNovo] = useState({ nome: '', email: '' })
  const [criando, setCriando] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    async function carregar() {
      try {
        const resposta = await apiGet('/usuarios', { signal: controller.signal })
        const lista = extrairLista(resposta)
        setUsuarios(lista)
        // Usuário salvo que não existe mais: limpa a seleção.
        if (usuarioId !== null && !lista.some((u) => String(getId(u)) === String(usuarioId))) {
          onSelecionar(null)
        }
      } catch (e) {
        if (e.name === 'AbortError') return
        setErro(e.message)
      } finally {
        if (!controller.signal.aborted) setCarregando(false)
      }
    }
    carregar()
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function escolher(evento) {
    const valor = evento.target.value
    if (valor === '') return onSelecionar(null)
    const achado = usuarios.find((u) => String(getId(u)) === valor)
    onSelecionar(achado ? getId(achado) : null)
  }

  async function criar(evento) {
    evento.preventDefault()
    setErro('')
    if (!novo.nome.trim() || !novo.email.trim()) {
      setErro('Informe nome e e-mail para criar o usuário.')
      return
    }
    setCriando(true)
    try {
      const criado = extrairItem(await apiPost('/usuarios', { nome: novo.nome.trim(), email: novo.email.trim() }))
      setUsuarios((atual) => [...atual, criado])
      setNovo({ nome: '', email: '' })
      onSelecionar(getId(criado))
    } catch (e) {
      setErro(e.message)
    } finally {
      setCriando(false)
    }
  }

  return (
    <section className="usuario-bar" aria-label="usuário">
      <label>
        Usuário
        <select value={usuarioId === null ? '' : String(usuarioId)} onChange={escolher} disabled={carregando}>
          <option value="">{carregando ? 'Carregando…' : 'Selecione um usuário'}</option>
          {usuarios.map((u) => (
            <option key={getId(u)} value={String(getId(u))}>
              {u.nome} ({u.email})
            </option>
          ))}
        </select>
      </label>

      <form className="usuario-novo" onSubmit={criar} noValidate>
        <input
          placeholder="Nome"
          aria-label="Nome do novo usuário"
          value={novo.nome}
          onChange={(e) => setNovo({ ...novo, nome: e.target.value })}
          disabled={criando}
        />
        <input
          placeholder="E-mail"
          aria-label="E-mail do novo usuário"
          value={novo.email}
          onChange={(e) => setNovo({ ...novo, email: e.target.value })}
          disabled={criando}
        />
        <button type="submit" className="secundario" disabled={criando}>
          {criando ? 'Criando…' : 'Criar usuário'}
        </button>
      </form>

      {erro && <p className="mensagem erro" role="alert">{erro}</p>}
    </section>
  )
}
