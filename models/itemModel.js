const mongoose = require("mongoose")

const itemSchema = mongoose.Schema({
    ref: { type: String, required: true },
    des: { type: String, required: true},
    qty : {type : Number, required : true},
    prix : {type : Number, required: true},
}) 

module.exports = mongoose.model("Item", itemSchema)