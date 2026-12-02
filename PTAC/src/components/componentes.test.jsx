import { describe, it, expect, vi } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { CategoriaCard } from './CategoriaCard.jsx'
import { CategoriaForm } from './CategoriaForm.jsx'
import { ListaCategorias } from './ListaCategorias.jsx'

describe('CategoriaCard', () => {
  const categoria = { id: 1, nome: 'Lazer', tipo: 'despesa', limitePercentual: 10 }

  it('renderiza nome, tipo e limite', () => {
    render(<CategoriaCard categoria={categoria} onEditar={() => {}} onExcluir={() => {}} />)
    expect(screen.getByText('Lazer')).toBeInTheDocument()
    expect(screen.getByText('Despesa')).toBeInTheDocument()
    expect(screen.getByText('Limite: 10% da receita do mês')).toBeInTheDocument()
  })

  it('chama onEditar e onExcluir ao clicar nos botões', () => {
    const onEditar = vi.fn()
    const onExcluir = vi.fn()
    render(<CategoriaCard categoria={categoria} onEditar={onEditar} onExcluir={onExcluir} />)
    fireEvent.click(screen.getByText('Editar'))
    fireEvent.click(screen.getByText('Excluir'))
    expect(onEditar).toHaveBeenCalledWith(categoria)
    expect(onExcluir).toHaveBeenCalledWith(categoria)
  })
})

describe('CategoriaForm', () => {
  it('mostra mensagem de validação e não envia quando o nome está vazio', () => {
    const onSubmit = vi.fn()
    render(<CategoriaForm onSubmit={onSubmit} />)
    fireEvent.click(screen.getByText('Cadastrar'))
    expect(screen.getByRole('alert')).toHaveTextContent('Informe o nome da categoria.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('envia os dados normalizados quando o formulário é válido', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true)
    render(<CategoriaForm onSubmit={onSubmit} />)
    fireEvent.change(screen.getByLabelText('Nome'), { target: { name: 'nome', value: 'Mercado' } })
    fireEvent.change(screen.getByLabelText(/Limite/), {
      target: { name: 'limitePercentual', value: '20' },
    })
    fireEvent.click(screen.getByText('Cadastrar'))
    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith({ nome: 'Mercado', tipo: 'despesa', limitePercentual: 20 })
    )
    // formulário é limpo após o sucesso
    await waitFor(() => expect(screen.getByLabelText('Nome')).toHaveValue(''))
  })

  it('preenche o formulário e mostra Cancelar no modo edição', () => {
    const editando = { id: 2, nome: 'Salário', tipo: 'receita' }
    render(<CategoriaForm editando={editando} onSubmit={() => {}} onCancelar={() => {}} />)
    expect(screen.getByLabelText('Nome')).toHaveValue('Salário')
    expect(screen.getByText('Cancelar')).toBeInTheDocument()
    expect(screen.getByText('Salvar alterações')).toBeInTheDocument()
  })
})

describe('ListaCategorias', () => {
  const base = { totalGeral: 0, carregando: false, erro: '', onEditar() {}, onExcluir() {} }

  it('mostra os estados carregando, erro e vazio', () => {
    const { rerender } = render(<ListaCategorias {...base} categorias={[]} carregando />)
    expect(screen.getByText(/Carregando/)).toBeInTheDocument()

    rerender(<ListaCategorias {...base} categorias={[]} erro="falhou" />)
    expect(screen.getByText(/Erro: falhou/)).toBeInTheDocument()

    rerender(<ListaCategorias {...base} categorias={[]} />)
    expect(screen.getByText(/Nenhuma categoria cadastrada/)).toBeInTheDocument()
  })
})
