const mongoose = require("mongoose");
const mongourl = process.env.MONGO_URI;

mongoose.connect(mongourl)
  .then(() => {
    console.log("Database connected successfully");
  })
  .catch((err) => {
    console.log("Database connection failed", err.message);
  });

module.exports = mongoose;