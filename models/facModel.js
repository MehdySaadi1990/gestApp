const mongoose = require("mongoose")

const facSchema = mongoose.Schema({
    date: { type: String, required: true },
    numFac: { type: Number, required: true},
    client : {type : String, required: true},
    montant : {type : Number, required : true},
    items : {type : Object, required : true}
}) 

module.exports = mongoose.model("FaC", facSchema)