import AppError from "../errors/AppError.js";

// Valida el body, los parámetros o la consulta antes de llegar al controller.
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

    // Express 5 expone query como getter: conserva la conversión de Zod.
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

// Valido los parámetros de la URL.
const validateParams = (schema) => validate(schema, "params");

// Valido los parámetros de consulta.
const validateQuery = (schema) => validate(schema, "query");

export { validateParams, validateQuery };

export default validate;
