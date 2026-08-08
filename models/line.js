const mongoose = require("mongoose")

const lineSchema = mongoose.Schema({
    date: { type: String, required: true },
    type: { type: String, required: true },
    montant : {type : String, required: true},
    info : {type : String, required : true}
}) 

module.exports = mongoose.model("Line", lineSchema)