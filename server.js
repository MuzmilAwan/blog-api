const express = require("express");
const app = express();
const mongoose = require("mongoose");
const router = require("./Routes/blogRouter");
const port = 3000;

// Intialize app and require middleware
app.use(express.json());
app.use('/api', router);
require("dotenv").config();

// Connection with MongoDB
mongoose.connect(
  process.env.MONGO_URI,
  { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log("Connected to MongoDB");

    // Listening port 
    app.listen(port, () => {
      console.log(`Server listening on ${port}`);
    });
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
  });

// Welcome route  
app.get("/", (req, res) => {
  res.send("API Home Page");
});
