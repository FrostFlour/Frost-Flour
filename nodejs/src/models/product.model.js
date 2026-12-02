
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "name is required"], trim: true },
    description: {
      type: String,
      required: [true, "description is required"],
      trim: true,
    },
  
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0.01, "price must be greater than zero"],
    },

    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "category is required"],
    },
    isAvailable: { type: Boolean, default: true },
    image: { type: String, default: null },
  },
  { timestamps: true }
);


productSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

module.exports = mongoose.model("Product", productSchema);
