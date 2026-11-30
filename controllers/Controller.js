// Adaptador HTTP: extrae los datos de la solicitud y ejecuta el caso de uso.
export default class Controller {
  #useCases;
  #param;

  // Recibe las operaciones y el nombre del parámetro identificador.
  constructor(useCases, param = "id") {
    this.#useCases = useCases;
    this.#param = param;
  }

  // Crea un recurso con los datos del body.
  create = async (req, res) => {
    res.status(201).json(await this.#useCases.create(req.body));
  };

  // Lista recursos con los parámetros de consulta.
  list = async (req, res) => {
    res.json(await this.#useCases.getAll(req.query));
  };

  // Consulta el recurso identificado en la URL.
  get = async (req, res) => {
    res.json(await this.#useCases.getById(req.params[this.#param]));
  };

  // Actualiza el recurso con los datos del body.
  update = async (req, res) => {
    res.json(await this.#useCases.update(req.params[this.#param], req.body));
  };

  // Elimina el recurso y responde sin contenido.
  remove = async (req, res) => {
    await this.#useCases.remove(req.params[this.#param]);
    res.status(204).end();
  };
}
