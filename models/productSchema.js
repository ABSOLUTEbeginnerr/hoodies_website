const mongoose = require("mongoose");

const sizeSchema = new mongoose.Schema(
  {
    size: { type: String, required: true },
    price: { type: Number, required: true },
  },
  { _id: false },
);

const colorImagesSchema = new mongoose.Schema(
  {
    black: String,
    red: String,
    blue: String,
    white: String,
    brown: String,
    lightGray: String,
    darkGray: String,
    pink: String,
    beige: String,
  },
  { _id: false },
);

const productSchema = new mongoose.Schema(
  {
    hoodieName: { type: String, required: true, trim: true },
    hoodiePrice: { type: Number, required: true, min: 0 },
    hoodieColorsFront: [colorImagesSchema],
    hoodieColorsBack: [colorImagesSchema],
    hoodieColorsSide: [colorImagesSchema],
    hoodieSizes: [sizeSchema],
    hoodieFrontThumbnail: String,
    hoodieBackThumbnail: String,
    hoodieSideThumbnail: String,
    hoodieSale: { type: Number, min: 0 },
    hoodieInCart: Boolean,
    hoodieDescription: String,
    hoodieAllViewsImage: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("product", productSchema);
