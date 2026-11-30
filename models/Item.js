// Entidad de ejemplo. Cambiar los atributos según el enunciado.
export default class Item {
  constructor({ id, name, value, limit }) {
    if (id !== undefined) this.id = id;
    this.name = name;
    if (value !== undefined) this.value = value;
    if (limit !== undefined) this.limit = limit;
  }
}
