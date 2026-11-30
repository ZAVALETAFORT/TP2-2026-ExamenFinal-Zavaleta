// Solo HTTP: recibe casos de uso, extrae datos y devuelve respuestas.
// Express 5 remite los errores async al errorHandler.
export default class Controller {
  #useCases;

  constructor(useCases) {
    this.#useCases = useCases;
  }

  create = async (req, res) => {
    res.status(201).json(await this.#useCases.create(req.body));
  };

  list = async (req, res) => {
    res.json(await this.#useCases.getAll(req.query));
  };

  get = async (req, res) => {
    res.json(await this.#useCases.getById(req.params.id));
  };

  update = async (req, res) => {
    res.json(await this.#useCases.update(req.params.id, req.body));
  };

  remove = async (req, res) => {
    await this.#useCases.remove(req.params.id);
    res.status(204).end();
  };
}
