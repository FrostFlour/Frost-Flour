
const Product = require("../models/product.model");


exports.create = (data) => Product.create(data);


exports.findByName = (name) =>
  Product.findOne({ name }).collation({ locale: "en", strength: 2 });

exports.findAvailableById = (id) => Product.findOne({ _id: id, isAvailable: true });

exports.findAvailableByIds = (ids) =>
  Product.find({ _id: { $in: ids }, isAvailable: true });

exports.findById = (id) => Product.findById(id).populate("category", "name");

exports.findAvailable = (filter) => Product.find(filter).sort({ createdAt: -1 });


exports.findAll = () => Product.find().populate("category", "name").sort({ createdAt: -1 });


exports.findById = (id) => Product.findById(id).populate("category", "name");

exports.updateById = (id, data) =>
  Product.findByIdAndUpdate(id, data, { new: true, runValidators: true }).populate("category", "name");


exports.countByCategory = () =>
  Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]);

exports.countForCategory = (categoryId) => Product.countDocuments({ category: categoryId });

exports.findNamesByCategory = (categoryId, limit = 6) =>
  Product.find({ category: categoryId }).select("name").sort({ name: 1 }).limit(limit);
