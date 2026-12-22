const { IdempotencyKey } = require("../model/index");

const idempotencyMiddleware = async (req, res, next) => {
  const key = req.headers["idempotency-key"];

  if (!key) {
    return res.status(400).json({ message: "Idempotency-Key header is required for this operation" });
  }

  try {
    const existing = await IdempotencyKey.findOne({ where: { key } });
    if (existing) {
      return res.status(409).json({ message: "Request already processed", result: existing.response });
    }

    // Wrap res.json to capture the response
    const originalJson = res.json;
    res.json = function (body) {
      IdempotencyKey.create({ key, response: body }).catch(() => {});
      originalJson.call(this, body);
    };

    next();
  } catch (error) {
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = idempotencyMiddleware;
