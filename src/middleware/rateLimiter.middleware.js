const WINDOW_MS = 60 * 1000;
const LIMIT = 15;

let windowStart = Date.now();
let count = 0;

export default function rateLimiter(req, res, next) {
  const now = Date.now();

  if (now - windowStart >= WINDOW_MS) {
    windowStart = now;
    count = 0;
  }

  count += 1;

  if (count > LIMIT) {
    return res.status(429).json({
      error: "Too many requests, please try again later",
    });
  }

  next();
}
