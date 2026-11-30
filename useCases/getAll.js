// Consulta los registros: aplica filtros, ordenamiento y paginación.
export default async function getAll(dao, { sort, page, limit, ...filters } = {}, partialFields = [], resultKey = "items") {
  let records = await dao.getAll();

  // Compara por igualdad o búsqueda parcial según los campos configurados.
  for (const [field, value] of Object.entries(filters)) {
    if (value === undefined) continue;

    records = records.filter((record) => {
      if (partialFields.includes(field)) {
        return String(record[field] ?? "").toLowerCase().includes(String(value).toLowerCase());
      }
      return record[field] === value;
    });
  }

  // El prefijo '-' invierte el orden; admite texto y números.
  if (sort) {
    const descending = sort.startsWith("-");
    const field = descending ? sort.slice(1) : sort;
    records.sort((a, b) => {
      const x = a[field], y = b[field];
      // Los valores ausentes quedan al final.
      if (x == null) return y == null ? 0 : 1;
      if (y == null) return -1;
      const comparison = typeof x === "number" && typeof y === "number"
        ? x - y : String(x).localeCompare(String(y));
      return descending ? -comparison : comparison;
    });
  }

  // Sin paginación devuelve la lista; con paginación incluye el total.
  if (page === undefined && limit === undefined) return records;
  page ??= 1;
  limit ??= 5;
  const start = (page - 1) * limit;
  return { page, limit, total: records.length, [resultKey]: records.slice(start, start + limit) };
}
