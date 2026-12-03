const fs = require("node:fs/promises");
const path = require("node:path");
const mongoose = require("mongoose");
const AppError = require("../utils/AppError");
const productRepository = require("../repositories/product.repository");
const categoryRepository = require("../repositories/category.repository");

const UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "products");


function imageUrl(filename) {
  return `/uploads/products/${filename}`;
}

async function deleteStoredImage(image) {
  if (!image) return;
  await fs.unlink(path.join(UPLOAD_DIR, path.basename(image))).catch(() => {});
}

exports.listAvailable = async (req, res, next) => {
  try {
    const filter = { isAvailable: true };
    const category = String(req.query.category || "").trim();
    const search = String(req.query.search || "").trim();

    if (category) {
      if (!mongoose.isValidObjectId(category)) {
        return res.json({ products: [] });
      }
      filter.category = category;
    }

    if (search) {
      const text = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { name: { $regex: text, $options: "i" } },
        { description: { $regex: text, $options: "i" } },
      ];
    }

    const products = await productRepository.findAvailable(filter);
    res.json({ products });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw new AppError("Product not found", 404);
    }

    const product = await productRepository.findById(req.params.id);
    if (!product) throw new AppError("Product not found", 404);

    res.json({ product });
  } catch (err) {
    next(err);
  }
};


exports.listAll = async (req, res, next) => {
  try {
    const products = await productRepository.findAll();
    res.json({ products });
  } catch (err) {
    next(err);
  }
};


exports.getOne = async (req, res, next) => {
  try {
    const product = await loadProduct(req.params.id);
    res.json({ product });
  } catch (err) {
    next(err);
  }
};


function readFields(body) {
  const name = String(body?.name || "").trim();
  const description = String(body?.description || "").trim();
  const priceText = String(body?.price || "").trim();
  const category = String(body?.category || "").trim();

  const required = { name, description, price: priceText, category };
  for (const [field, value] of Object.entries(required)) {
    if (!value) throw new AppError(`${field} is required`, 400);
  }

  const price = Number(priceText);
  if (!Number.isFinite(price) || price <= 0) {
    throw new AppError("price must be a number greater than zero", 400);
  }

  return { name, description, price, category };
}


async function checkCategory(category) {
  if (!mongoose.isValidObjectId(category) || !(await categoryRepository.findById(category))) {
    throw new AppError("This category does not exist", 400);
  }
}

async function checkNameAvailable(name, currentId) {
  const existing = await productRepository.findByName(name);
  if (existing && String(existing._id) !== String(currentId)) {
    throw new AppError("A product with this name already exists", 409);
  }
}

async function loadProduct(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Product not found", 404);
  }

  const product = await productRepository.findById(id);
  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
}

exports.create = async (req, res, next) => {
  try {
    const fields = readFields(req.body);
    await checkCategory(fields.category);
    await checkNameAvailable(fields.name);

    const product = await productRepository.create({
      ...fields,
      image: req.file ? imageUrl(req.file.filename) : null,
    });

    res.status(201).json({ message: "Product created", product });
  } catch (err) {
 
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    next(err);
  }
};

exports.update = async (req, res, next) => {
  let imageSaved = false;

  try {
    const current = await loadProduct(req.params.id);
    const fields = readFields(req.body);
    await checkCategory(fields.category);
    await checkNameAvailable(fields.name, current._id);

    const product = await productRepository.updateById(current._id, {
      ...fields,
      image: req.file ? imageUrl(req.file.filename) : current.image,
    });
    imageSaved = true;

    if (req.file) await deleteStoredImage(current.image);

    res.json({ message: "Product updated", product });
  } catch (err) {
    if (req.file && !imageSaved) await fs.unlink(req.file.path).catch(() => {});
    next(err);
  }
};


exports.archive = async (req, res, next) => {
  try {
    const current = await loadProduct(req.params.id);
    const product = await productRepository.updateById(current._id, { isAvailable: false });
    res.json({ message: "Product archived", product });
  } catch (err) {
    next(err);
  }
};


exports.restore = async (req, res, next) => {
  try {
    const current = await loadProduct(req.params.id);
    const product = await productRepository.updateById(current._id, { isAvailable: true });
    res.json({ message: "Product restored", product });
  } catch (err) {
    next(err);
  }
};
