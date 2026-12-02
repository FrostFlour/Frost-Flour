const AppError = require("./AppError");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

g.
module.exports = function validateAccount(data) {
  const { firstName, lastName, email, phone, password } = data;

  const required = { firstName, lastName, email, phone, password };
  for (const [field, value] of Object.entries(required)) {
    if (!value || String(value).trim() === "") {
      throw new AppError(`${field} is required`, 400);
    }
  }

  if (!EMAIL_REGEX.test(String(email).trim())) {
    throw new AppError("email is not valid", 400);
  }


  if (String(password).length < 8) {
    throw new AppError("Password must have at least 8 characters", 400);
  }
};
