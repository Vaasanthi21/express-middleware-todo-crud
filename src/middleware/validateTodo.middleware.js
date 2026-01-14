export default function validateTodo(req, res, next) {
  const body = req.body;

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !Object.prototype.hasOwnProperty.call(body, "title") ||
    Object.keys(body).length !== 1 ||
    typeof body.title !== "string" ||
    body.title.trim().length === 0
  ) {
    return res.status(400).json({
      error: "Invalid request body. Only 'title' is allowed",
    });
  }

  req.body.title = body.title.trim();
  next();
}
