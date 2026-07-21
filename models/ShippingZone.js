const mongoose = require('mongoose');
const methodSchema = new mongoose.Schema({ code: { type: String, required: true }, name: { type: String, required: true }, charge: { type: Number, min: 0, required: true }, minimumOrderForFree: Number, deliveryDays: { type: String, required: true }, enabled: { type: Boolean, default: true } }, { _id: false });
module.exports = mongoose.model('ShippingZone', new mongoose.Schema({ province: { type: String, unique: true, required: true }, cities: [String], methods: [methodSchema], enabled: { type: Boolean, default: true } }, { timestamps: true }));
