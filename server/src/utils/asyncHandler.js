// Обёртка для async-контроллеров: ловит отклонённые промисы и передаёт их в next().
// Без неё пришлось бы писать try/catch в каждом обработчике.
module.exports = function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
