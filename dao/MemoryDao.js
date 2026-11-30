// DAO en RAM. Cada instancia administra sus propios registros y su clave.
export default class MemoryDao {
  #records = [];
  #nextId = 1;
  #key;

  // Copia la precarga y comprueba que cada registro tenga una clave única.
  constructor(key = "id", initial = []) {
    this.#key = key;
    this.#records = structuredClone(initial);
    const keys = new Set(this.#records.map((record) => record[key]));
    if (keys.has(undefined) || keys.has(null) || keys.size !== this.#records.length) {
      throw new Error("La precarga debe tener claves únicas");
    }
  }

  // Expone el nombre de la clave sin permitir modificarlo.
  get key() {
    return this.#key;
  }

  // Devuelve copias para evitar modificaciones fuera del DAO.
  async getAll() {
    return structuredClone(this.#records);
  }

  // Busca por la clave configurada; devuelve null si no existe.
  async getById(id) {
    return structuredClone(this.#records.find((record) => record[this.#key] === id) ?? null);
  }

  // Inserta o reemplaza por clave. Genera un ID numérico si corresponde.
  async save(data) {
    let id = data[this.#key];
    if (id == null) {
      if (this.#key !== "id") throw new Error("Falta la clave del registro");
      while (this.#records.some((record) => record[this.#key] === this.#nextId)) this.#nextId++;
      id = this.#nextId++;
    }

    const record = { ...structuredClone(data), [this.#key]: id };
    const index = this.#records.findIndex((current) => current[this.#key] === id);
    if (index === -1) this.#records.push(record);
    else this.#records[index] = record;
    return structuredClone(record);
  }

  // Combina los cambios con el registro existente y conserva su clave.
  async update(id, changes) {
    const record = this.#records.find((current) => current[this.#key] === id);
    if (!record) return null;
    return this.save({ ...record, ...changes, [this.#key]: id });
  }

  // Elimina por clave e indica si existía el registro.
  async delete(id) {
    const index = this.#records.findIndex((record) => record[this.#key] === id);
    if (index === -1) return false;
    this.#records.splice(index, 1);
    return true;
  }

  // Reemplaza varios registros existentes. Publica la copia solo si todos son válidos.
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
