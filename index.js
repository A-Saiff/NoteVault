const express = require("express");
const app = express();
const fs = require("fs");
const path = require("path");

// middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ejs
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// absolute path to files folder
const filesDir = path.join(__dirname, "files");

// home
app.get("/", (req, res) => {
  fs.readdir(filesDir, (err, files) => {
    if (err) return res.send("Error reading files");
    res.render("index", { files });
  });
});

// read file
app.get("/file/:filename", (req, res) => {
  const filePath = path.join(filesDir, req.params.filename);

  fs.readFile(filePath, "utf-8", (err, data) => {
    if (err) return res.send("File not found");
    res.render("read", {
      filename: req.params.filename,
      data,
    });
  });
});

// edit page
app.get("/edit/:filename", (req, res) => {
  res.render("edit", { filename: req.params.filename });
});

// rename file
app.post("/edit", (req, res) => {
  const oldPath = path.join(filesDir, req.body.filename);
  const newName = req.body.new.includes(".txt")
    ? req.body.new
    : `${req.body.new}.txt`;
  const newPath = path.join(filesDir, newName);

  fs.rename(oldPath, newPath, (err) => {
    if (err) return res.send("Rename failed");
    res.redirect("/");
  });
});

// create new file
app.post("/submit", (req, res) => {
  const words = req.body.title.split(" ");

  const camelCase = words
    .map((word, index) =>
      index === 0 ? word : word[0].toUpperCase() + word.slice(1),
    )
    .join("");

  const filePath = path.join(filesDir, `${camelCase}.txt`);

  fs.writeFile(filePath, req.body.desc, (err) => {
    if (err) return res.send("File creation failed");
    res.redirect("/");
  });
});

// IMPORTANT FOR DEPLOYMENT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
