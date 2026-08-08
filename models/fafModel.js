const mongoose = require("mongoose")

const fafSchema = mongoose.Schema({
    date: { type: String, required: true },
    numFaF: { type: Number, required: true},
    fournisseur : {type : String, required: true},
    montant : {type : Number, required : true},
    items : {type : Object, required : true}
}) 

module.exports = mongoose.model("FaF", fafSchema)