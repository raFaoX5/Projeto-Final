// Único arquivo do projeto que chama fetch (RF07).

// Endereço da API centralizado. Pode ser trocado por variável de ambiente.
export const BASE_URL = import.meta.env?.VITE_API_URL ?? 'http://localhost:3000'
// Prefixo das rotas (ex.: '/api/v1'). Vazio por padrão.
export const PREFIXO = import.meta.env?.VITE_API_PREFIX ?? ''

const CHAVE_USUARIO = 'ptac4:usuarioId'
let usuarioId = lerUsuarioSalvo()

function lerUsuarioSalvo() {
  try {
    const salvo = localStorage.getItem(CHAVE_USUARIO)
    return salvo === null ? null : JSON.parse(salvo)
  } catch {
    return null
  }
}

// A API exige o header x-user-id nas rotas de categorias.
export function getUsuarioId() {
  return usuarioId
}

export function setUsuarioId(id) {
  usuarioId = id ?? null
  try {
    if (usuarioId === null) localStorage.removeItem(CHAVE_USUARIO)
    else localStorage.setItem(CHAVE_USUARIO, JSON.stringify(usuarioId))
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
}

export class ErroApi extends Error {
  constructor(mensagem, status = 0) {
    super(mensagem)
    this.name = 'ErroApi'
    this.status = status
  }
}

const MENSAGENS_STATUS = {
  400: 'Dados inválidos. Confira o que foi enviado.',
  404: 'Item não encontrado.',
  409: 'Conflito: o item já existe ou está em uso.',
  500: 'Erro interno no servidor. Tente novamente em instantes.',
}

// Aceita { message } (contrato novo), { erro } (API atual) ou { error: { message } }.
export function mensagemDeErro(status, dados) {
  const doServidor = dados?.message ?? dados?.erro ?? dados?.error?.message
  if (typeof doServidor === 'string' && doServidor) return doServidor
  return MENSAGENS_STATUS[status] ?? `Falha na requisição (status ${status}).`
}

// Listas: aceita array direto ou envelope { data, meta }.
export function extrairLista(resposta) {
  if (Array.isArray(resposta)) return resposta
  if (Array.isArray(resposta?.data)) return resposta.data
  return []
}

// Item único: aceita objeto direto ou { data: {...} }.
export function extrairItem(resposta) {
  if (resposta && typeof resposta === 'object' && resposta.data && !Array.isArray(resposta.data)) {
    return resposta.data
  }
  return resposta
}

async function requisicao(caminho, { method = 'GET', corpo, signal } = {}) {
  const headers = {}
  if (corpo !== undefined) headers['Content-Type'] = 'application/json'
  if (usuarioId !== null) headers['x-user-id'] = String(usuarioId)

  let resposta
  try {
    resposta = await fetch(`${BASE_URL}${PREFIXO}${caminho}`, {
      method,
      headers,
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
      signal,
    })
  } catch (erro) {
    if (erro.name === 'AbortError') throw erro
    throw new ErroApi('Não foi possível conectar à API. Verifique se ela está rodando.')
  }

  const texto = await resposta.text()
  let dados = null
  if (texto) {
    try {
      dados = JSON.parse(texto)
    } catch {
      dados = null
    }
  }

  if (!resposta.ok) {
    throw new ErroApi(mensagemDeErro(resposta.status, dados), resposta.status)
  }
  return dados
}

export const apiGet = (caminho, opcoes) => requisicao(caminho, { ...opcoes, method: 'GET' })
export const apiPost = (caminho, corpo, opcoes) =>
  requisicao(caminho, { ...opcoes, method: 'POST', corpo })
export const apiPut = (caminho, corpo, opcoes) =>
  requisicao(caminho, { ...opcoes, method: 'PUT', corpo })
export const apiDelete = (caminho, opcoes) => requisicao(caminho, { ...opcoes, method: 'DELETE' })
