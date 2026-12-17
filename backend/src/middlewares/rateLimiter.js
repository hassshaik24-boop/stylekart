const client = require("../config/redis");

function rateLimiter({ name, limit, windowSeconds }) {
  return async function (req, res, next) {
    try {
      const key = `rate:${name}:${req.ip}`;
      const count = await client.incr(key);
      // window sirf pehli request pe start hoti hai
      if (count === 1) {
        await client.expire(key, windowSeconds);
      }
      if (count > limit) {
        return res.status(429).json({
          success: false,
          message: "Too many requests, please try again later",
        });
      }
      next();
    } catch (err) {
      // Redis down: request rokni nahi, fail-open
      console.error("Rate limiter Redis error:", err.message);
      next();
    }
  };
}
module.exports = rateLimiter;