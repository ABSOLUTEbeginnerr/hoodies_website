const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    user: { type: String, required: true, trim: true },
    number: { type: String, required: true, trim: true },
    mail: { type: String, trim: true },
    userorder: { type: [mongoose.Schema.Types.Mixed], required: true },
  },
  { timestamps: true },
);

module.exports = mongoose.model("order", orderSchema);
