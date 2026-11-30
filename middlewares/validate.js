import AppError from "../errors/AppError.js";

// Valida la entrada con el schema recibido y conserva el resultado procesado.
function validate(schema, target = "body") {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      return next(new AppError(result.error.issues[0].message, 400));
    }

    if (target === "body") {
      req.body = result.data;
    }

    if (target === "params") {
      Object.assign(req.params, result.data);
    }

    // Express expone query como getter; se conserva el valor validado.
    if (target === "query") {
      Object.defineProperty(req, "query", {
        value: result.data,
        writable: true,
        configurable: true,
      });
    }
    next();
  };
}

// Selecciona la parte de la solicitud que se debe validar.
const validateParams = (schema) => validate(schema, "params");
const validateQuery = (schema) => validate(schema, "query");

export { validateParams, validateQuery };
export default validate;
