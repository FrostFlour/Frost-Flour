const mongoose = require("mongoose");
const AppError = require("../utils/AppError");
const categoryRepository = require("../repositories/category.repository");
const productRepository = require("../repositories/product.repository");

function readFields(body) {
  const name = String(body?.name || "").trim();
  const description = String(body?.description || "").trim();

  if (!name) {
    throw new AppError("name is required", 400);
  }
  if (name.length > 50) {
    throw new AppError("name must have at most 50 characters", 400);
  }

  return { name, description };
}

async function loadCategory(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Category not found", 404);
  }

  const category = await categoryRepository.findById(id);
  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
}


exports.create = async (req, res, next) => {
  try {
    const { name, description } = readFields(req.body);


    if (await categoryRepository.findByName(name)) {
      throw new AppError("A category with this name already exists", 409);
    }

    const category = await categoryRepository.create({ name, description });
    res.status(201).json({ message: "Category created", category });
  } catch (err) {
    next(err);
  }
};


exports.list = async (req, res, next) => {
  try {
    const [categories, counts] = await Promise.all([
      categoryRepository.findAll(),
      productRepository.countByCategory(),
    ]);

    const countById = new Map(counts.map((row) => [String(row._id), row.count]));

    res.json({
      categories: categories.map((category) => ({
        ...category.toObject(),
        productCount: countById.get(String(category._id)) || 0,
      })),
    });
  } catch (err) {
    next(err);
  }
};


exports.getOne = async (req, res, next) => {
  try {
    const category = await loadCategory(req.params.id);
    const [productCount, products] = await Promise.all([
      productRepository.countForCategory(category._id),
      productRepository.findNamesByCategory(category._id),
    ]);

    res.json({
      category: { ...category.toObject(), productCount },
      products,
    });
  } catch (err) {
    next(err);
  }
};


exports.update = async (req, res, next) => {
  try {
    const current = await loadCategory(req.params.id);
    const { name, description } = readFields(req.body);

    const existing = await categoryRepository.findByName(name);
    if (existing && String(existing._id) !== String(current._id)) {
      throw new AppError("A category with this name already exists", 409);
    }

    const category = await categoryRepository.updateById(current._id, { name, description });
    res.json({ message: "Category updated", category });
  } catch (err) {
    next(err);
  }
};


exports.remove = async (req, res, next) => {
  try {
    const category = await loadCategory(req.params.id);
    const productCount = await productRepository.countForCategory(category._id);

    if (productCount > 0) {
      throw new AppError(
        "This category still has products. Move them to another category before deleting it.",
        409
      );
    }

    await categoryRepository.deleteById(category._id);
    res.json({ message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};
