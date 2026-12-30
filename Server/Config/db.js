const mongoose = require("mongoose");

const connectDb = async () => {
  const dbUrl = process.env.DB_URL;
  if (!dbUrl) {
    throw new Error("DB_URL environment variable is not defined");
  }

  await mongoose.connect(dbUrl);
  console.log("DB connection successful.");
};

module.exports = { connectDb };
