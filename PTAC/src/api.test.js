import { describe, it, expect, vi, afterEach } from 'vitest'
import { apiGet, apiPost, extrairItem, extrairLista, mensagemDeErro, setUsuarioId } from './api.js'

afterEach(() => {
  vi.unstubAllGlobals()
  setUsuarioId(null)
})

function respostaFalsa(status, corpo) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (corpo === undefined ? '' : JSON.stringify(corpo)),
  }
}

describe('extrairLista / extrairItem', () => {
  it('aceita array direto e envelope { data, meta }', () => {
    expect(extrairLista([1, 2])).toEqual([1, 2])
    expect(extrairLista({ data: [1], meta: {} })).toEqual([1])
    expect(extrairLista(null)).toEqual([])
  })

  it('extrai item direto ou dentro de data', () => {
    expect(extrairItem({ id: 1, nome: 'A' })).toEqual({ id: 1, nome: 'A' })
    expect(extrairItem({ data: { id: 2 } })).toEqual({ id: 2 })
  })
})

describe('mensagemDeErro', () => {
  it('prioriza a mensagem do servidor nos dois formatos', () => {
    expect(mensagemDeErro(400, { message: 'ruim' })).toBe('ruim')
    expect(mensagemDeErro(400, { erro: 'pior' })).toBe('pior')
    expect(mensagemDeErro(404, null)).toMatch(/não encontrado/i)
  })
})

describe('requisições (fetch simulado)', () => {
  it('envia o header x-user-id e devolve o JSON', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaFalsa(200, [{ id: 1 }]))
    vi.stubGlobal('fetch', fetchFalso)
    setUsuarioId(5)
    const dados = await apiGet('/categorias')
    expect(dados).toEqual([{ id: 1 }])
    expect(fetchFalso.mock.calls[0][1].headers['x-user-id']).toBe('5')
  })

  it('POST envia JSON com Content-Type', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respostaFalsa(201, { id: 9 }))
    vi.stubGlobal('fetch', fetchFalso)
    await apiPost('/categorias', { nome: 'A' })
    const opcoes = fetchFalso.mock.calls[0][1]
    expect(opcoes.method).toBe('POST')
    expect(opcoes.headers['Content-Type']).toBe('application/json')
    expect(opcoes.body).toBe('{"nome":"A"}')
  })

  it('lança erro com a mensagem da API quando response.ok é falso', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respostaFalsa(400, { erro: 'Dados inválidos' })))
    await expect(apiGet('/categorias')).rejects.toThrow('Dados inválidos')
  })
})
