import { describe, it, expect } from 'vitest'
import {
  filtrarCategorias,
  formatarLimite,
  getId,
  montarPayload,
  validarCategoria,
} from './categorias.js'

const lista = [
  { id: 1, nome: 'Lazer', tipo: 'despesa', limitePercentual: 10 },
  { id: 2, nome: 'Alimentação', tipo: 'despesa', limitePercentual: null },
  { id: 3, nome: 'Salário', tipo: 'receita' },
]

describe('filtrarCategorias', () => {
  it('devolve a lista inteira quando o termo está vazio', () => {
    expect(filtrarCategorias(lista, '')).toHaveLength(3)
    expect(filtrarCategorias(lista, '   ')).toHaveLength(3)
  })

  it('filtra pelo nome sem diferenciar maiúsculas', () => {
    const r = filtrarCategorias(lista, 'LAZ')
    expect(r).toHaveLength(1)
    expect(r[0].nome).toBe('Lazer')
  })

  it('ignora acentos na busca', () => {
    expect(filtrarCategorias(lista, 'alimentacao')).toHaveLength(1)
    expect(filtrarCategorias(lista, 'salario')[0].id).toBe(3)
  })

  it('devolve lista vazia quando nada combina', () => {
    expect(filtrarCategorias(lista, 'xyz')).toEqual([])
  })
})

describe('validarCategoria', () => {
  it('normaliza dados válidos', () => {
    expect(validarCategoria({ nome: '  Lazer ', tipo: 'despesa', limitePercentual: '15' })).toEqual({
      nome: 'Lazer',
      tipo: 'despesa',
      limitePercentual: 15,
    })
  })

  it('aceita limite vazio como null', () => {
    expect(validarCategoria({ nome: 'Mercado', tipo: 'despesa', limitePercentual: '' }).limitePercentual).toBeNull()
  })

  it('lança erro quando o nome está vazio', () => {
    expect(() => validarCategoria({ nome: '   ', tipo: 'despesa', limitePercentual: '' })).toThrow(
      'Informe o nome'
    )
  })

  it('lança erro para limite fora de 1 a 100', () => {
    expect(() => validarCategoria({ nome: 'A', tipo: 'despesa', limitePercentual: '150' })).toThrow()
    expect(() => validarCategoria({ nome: 'A', tipo: 'despesa', limitePercentual: 'abc' })).toThrow()
  })

  it('lança erro quando receita recebe limite', () => {
    expect(() => validarCategoria({ nome: 'Salário', tipo: 'receita', limitePercentual: '10' })).toThrow(
      'Só categorias de despesa'
    )
  })
})

describe('montarPayload', () => {
  it('POST envia tipo e omite limite nulo', () => {
    expect(montarPayload({ nome: 'A', tipo: 'receita', limitePercentual: null }, null)).toEqual({
      nome: 'A',
      tipo: 'receita',
    })
  })

  it('PUT de despesa envia limite (null remove)', () => {
    const editando = { id: 1 }
    expect(montarPayload({ nome: 'A', tipo: 'despesa', limitePercentual: null }, editando)).toEqual({
      nome: 'A',
      limitePercentual: null,
    })
  })
})

describe('getId e formatarLimite', () => {
  it('usa _id (MongoDB) e cai para id (SQL)', () => {
    expect(getId({ _id: 'abc', id: 1 })).toBe('abc')
    expect(getId({ id: 7 })).toBe(7)
  })

  it('formata o limite', () => {
    expect(formatarLimite(10)).toBe('Limite: 10% da receita do mês')
    expect(formatarLimite(null)).toBe('Sem limite')
    expect(formatarLimite(undefined)).toBe('Sem limite')
  })
})
