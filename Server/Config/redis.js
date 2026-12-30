const { createClient } = require("redis");

const redis = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
});

redis.on("error", (error) => {
  console.error("redis error ", error.message);
});

async function connectredis() {
  if (!redis.isOpen) {
    await redis.connect();
    console.log("Redis connection successful");
  }
}

module.exports = { connectredis, redis };
