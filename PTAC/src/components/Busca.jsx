export function Busca({ valor, onChange }) {
  return (
    <label className="busca">
      Buscar por nome
      <input
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Digite para filtrar…"
      />
    </label>
  )
}
