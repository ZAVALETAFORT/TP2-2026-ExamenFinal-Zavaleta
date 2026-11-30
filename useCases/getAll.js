// Consulta reutilizable: filtrar primero, ordenar después y paginar al final.
// name es búsqueda parcial; los demás filtros validados son por igualdad.
export default async function getAll(dao, { name, sort, page, limit, ...filters } = {}) {
  let items = await dao.getAll();

  if (name !== undefined) {
    items = items.filter((item) => String(item.name ?? "").toLowerCase().includes(name.toLowerCase()));
  }

  for (const [field, value] of Object.entries(filters)) {
    if (value !== undefined) items = items.filter((item) => item[field] === value);
  }

  if (sort) {
    const descending = sort.startsWith("-");
    const field = descending ? sort.slice(1) : sort;
    items.sort((a, b) => {
      const x = a[field], y = b[field];
      // Los campos opcionales sin valor quedan al final en ambos sentidos.
      if (x == null) return y == null ? 0 : 1;
      if (y == null) return -1;
      const comparison = typeof x === "number" && typeof y === "number"
        ? x - y : String(x).localeCompare(String(y));
      return descending ? -comparison : comparison;
    });
  }

  // Conserva la respuesta original (array) cuando no se pide paginación.
  if (page === undefined && limit === undefined) return items;
  page ??= 1;
  limit ??= 5;
  const start = (page - 1) * limit;
  return { page, limit, total: items.length, items: items.slice(start, start + limit) };
}
