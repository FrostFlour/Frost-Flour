const multer = require("multer");


module.exports = (err, req, res, next) => {
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: err.message });
  }


  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    const message =
      field === "email" ? "Email already registered" : `This ${field || "value"} is already used`;
    return res.status(409).json({ message });
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE" ? "The image must be 2 MB or less" : err.message;
    return res.status(400).json({ message });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);

  res.status(status).json({
    message: status === 500 ? "Something went wrong" : err.message,
  });
};
