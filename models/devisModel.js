const mongoose = require("mongoose")

const devisSchema = mongoose.Schema({
    date: { type: String, required: true },
    numDevis: { type: Number, required: true},
    client : {type : String, required: true},
    montant : {type : Number, required : true},
    items : {type : Object, required : true}
}) 

module.exports = mongoose.model("Devis", devisSchema)