// Persistencia en memoria independiente por instancia.
export default class MemoryDao {
  #records = [];
  #nextId = 1;
  #key;

  // Inicializa la clave y los registros.
  constructor(key = "id", initial = []) {
    this.#key = key;
    this.#records = structuredClone(initial);
    const keys = new Set(this.#records.map((record) => record[key]));
    if (keys.has(undefined) || keys.has(null) || keys.size !== this.#records.length) {
      throw new Error("La precarga debe tener claves únicas");
    }
  }

  get key() {
    return this.#key;
  }

  async getAll() {
    return structuredClone(this.#records);
  }

  async getById(id) {
    return structuredClone(this.#records.find((record) => record[this.#key] === id) ?? null);
  }

  // Guarda o reemplaza por clave.
  async save(data) {
    let id = data[this.#key];
    if (id == null) {
      if (this.#key !== "id") throw new Error("Falta la clave del registro");
      while (this.#records.some((record) => record.id === this.#nextId)) this.#nextId++;
      id = this.#nextId++;
    }

    const record = { ...structuredClone(data), [this.#key]: id };
    const index = this.#records.findIndex((current) => current[this.#key] === id);
    if (index === -1) this.#records.push(record);
    else this.#records[index] = record;
    return structuredClone(record);
  }

  // Actualiza sin permitir cambiar la identidad del recurso.
  async update(id, changes) {
    const record = this.#records.find((current) => current[this.#key] === id);
    if (!record) return null;
    return this.save({ ...record, ...changes, [this.#key]: id });
  }

  async delete(id) {
    const index = this.#records.findIndex((record) => record[this.#key] === id);
    if (index === -1) return false;
    this.#records.splice(index, 1);
    return true;
  }

  // Reemplaza todos los registros en una única escritura.
  async replaceMany(records) {
    const next = structuredClone(this.#records);
    const keys = new Set();
    for (const record of records) {
      const id = record[this.#key];
      const index = next.findIndex((current) => current[this.#key] === id);
      if (index === -1 || keys.has(id)) throw new Error("Clave inexistente o repetida en escritura conjunta");
      keys.add(id);
      next[index] = structuredClone(record);
    }
    this.#records = next;
  }
}
