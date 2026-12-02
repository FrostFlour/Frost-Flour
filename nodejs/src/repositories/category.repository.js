
const Category = require("../models/category.model");

const IGNORE_CASE = { locale: "en", strength: 2 };

exports.create = (data) => Category.create(data);

exports.findByName = (name) => Category.findOne({ name }).collation(IGNORE_CASE);

exports.findById = (id) => Category.findById(id);

exports.findAll = () => Category.find().sort({ name: 1 });

exports.updateById = (id, data) =>
  Category.findByIdAndUpdate(id, data, { new: true, runValidators: true });

exports.deleteById = (id) => Category.findByIdAndDelete(id);
