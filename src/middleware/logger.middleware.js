export default function loggerMiddleware(req, res, next) {
  const now = new Date();
  const timestamp = now.toISOString().replace("T", " ").split(".")[0];
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
}
