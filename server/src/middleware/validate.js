// Валидация через Zod. Схема описывает body/query/params,
// а контроллер получает уже проверенные данные.
function validate(schemas) {
  return function validateMiddleware(req, res, next) {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body ?? {});
      if (schemas.query) req.query = schemas.query.parse(req.query ?? {});
      if (schemas.params) req.params = schemas.params.parse(req.params ?? {});
      next();
    } catch (err) {
      next(err); // ZodError поймает errorHandler
    }
  };
}

module.exports = { validate };
