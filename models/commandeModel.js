const mongoose = require("mongoose")

const commandeSchema = mongoose.Schema({
    date: { type: String, required: true },
    numCommande: { type: String, required: true},
    fournisseur : {type : String, required: true},
    montant : {type : String, required : true},
    items : {type : Object, required : true}
}) 

module.exports = mongoose.model("Commande", commandeSchema)