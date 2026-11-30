// DAO en RAM: una instancia y un array independiente por entidad.
// Los métodos async mantienen el contrato de persistencia.
export default class MemoryDao {
  #items = [];
  #nextId = 1;
  #key;

  // Ejemplos: new MemoryDao(), new MemoryDao("sku"), new MemoryDao("dni", datos).
  constructor(key = "id", initial = []) {
    this.#key = key;
    this.#items = structuredClone(initial);
    const keys = new Set(this.#items.map((item) => item[key]));
    if (keys.has(undefined) || keys.has(null) || keys.size !== this.#items.length) {
      throw new Error("La precarga debe tener claves únicas");
    }
  }

  get key() {
    return this.#key;
  }

  async getAll() {
    return structuredClone(this.#items);
  }

  async getById(id) {
    return structuredClone(this.#items.find((item) => item[this.#key] === id) ?? null);
  }

  // Alta o reemplazo por clave (upsert). Solo id permite autogeneración.
  async save(data) {
    let id = data[this.#key];
    if (id == null) {
      if (this.#key !== "id") throw new Error("Falta la clave del registro");
      while (this.#items.some((item) => item.id === this.#nextId)) this.#nextId++;
      id = this.#nextId++;
    }

    const item = { ...structuredClone(data), [this.#key]: id };
    const index = this.#items.findIndex((current) => current[this.#key] === id);
    if (index === -1) this.#items.push(item);
    else this.#items[index] = item;
    return structuredClone(item);
  }

  // Actualiza sin permitir cambiar la identidad del recurso.
  async update(id, changes) {
    const item = this.#items.find((current) => current[this.#key] === id);
    if (!item) return null;
    return this.save({ ...item, ...changes, [this.#key]: id });
  }

  async delete(id) {
    const index = this.#items.findIndex((item) => item[this.#key] === id);
    if (index === -1) return false;
    this.#items.splice(index, 1);
    return true;
  }

  // Escritura conjunta opcional (ej. transferencia entre dos cuentas).
  // No cambia el array original hasta validar y copiar todos los registros.
  async replaceMany(records) {
    const next = structuredClone(this.#items);
    const keys = new Set();
    for (const record of records) {
      const id = record[this.#key];
      const index = next.findIndex((item) => item[this.#key] === id);
      if (index === -1 || keys.has(id)) throw new Error("Clave inexistente o repetida en escritura conjunta");
      keys.add(id);
      next[index] = structuredClone(record);
    }
    this.#items = next;
  }
}
