import { z } from "zod";

// Convierte un parámetro de texto en un entero positivo seguro.
const positiveInt = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().positive());

export const idSchema = z.object({ id: positiveInt });

// Valida el body del alta y rechaza campos desconocidos.
export const createSchema = z.strictObject({
  name: z.string().trim().min(1),
  value: z.number().optional(),
  limit: z.number().optional(),
});

// Permite modificar campos individuales, pero no un body vacío.
export const updateSchema = createSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Debe enviar al menos un campo",
  });

// Define los filtros y opciones de consulta permitidos.
export const querySchema = z.strictObject({
  name: z.string().trim().min(1).optional(),
  value: z.string().trim().min(1).pipe(z.coerce.number()).optional(),
  sort: z.enum(["name", "-name", "value", "-value"]).optional(),
  page: positiveInt.optional(),
  limit: positiveInt.pipe(z.number().max(100)).optional(),
});
