// Funções puras do recurso "categorias" (testáveis sem React nem rede).

export const TIPOS = ['despesa', 'receita']

// MongoDB usa _id; SQL / JSONPlaceholder usam id.
export function getId(item) {
  return item?._id ?? item?.id
}

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

// RF05: filtra no cliente pelo nome (ignora maiúsculas e acentos).
export function filtrarCategorias(lista, termo) {
  const alvo = normalizar(termo)
  if (!alvo) return lista
  return lista.filter((c) => normalizar(c.nome).includes(alvo))
}

// RF06: valida e normaliza os dados do formulário. Lança Error se inválido.
export function validarCategoria({ nome, tipo, limitePercentual }) {
  const nomeLimpo = String(nome ?? '').trim()
  if (!nomeLimpo) throw new Error('Informe o nome da categoria.')
  if (!TIPOS.includes(tipo)) throw new Error('Escolha o tipo: receita ou despesa.')

  const textoLimite = String(limitePercentual ?? '').trim().replace(',', '.')
  let limite = null
  if (textoLimite !== '') {
    limite = Number(textoLimite)
    if (tipo === 'receita') throw new Error('Só categorias de despesa podem ter limite.')
    if (!Number.isFinite(limite) || limite < 1 || limite > 100) {
      throw new Error('O limite deve ser um número entre 1 e 100.')
    }
  }
  return { nome: nomeLimpo, tipo, limitePercentual: limite }
}

// Corpo enviado à API: POST leva o tipo; PUT atualiza nome e limite (null remove o limite).
export function montarPayload(dados, editando) {
  if (editando) {
    return dados.tipo === 'despesa'
      ? { nome: dados.nome, limitePercentual: dados.limitePercentual }
      : { nome: dados.nome }
  }
  const payload = { nome: dados.nome, tipo: dados.tipo }
  if (dados.limitePercentual !== null) payload.limitePercentual = dados.limitePercentual
  return payload
}

export function formatarLimite(limitePercentual) {
  if (limitePercentual === null || limitePercentual === undefined) return 'Sem limite'
  return `Limite: ${limitePercentual}% da receita do mês`
}
