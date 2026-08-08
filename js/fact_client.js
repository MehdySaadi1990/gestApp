//Gestion affichage des ligne au chargement de la page
const { ObjectId } = require('mongodb');

//Récupération de la date, affichage et mise en place de l'affichage par mois
function getMonthAndYear() {
    var today = new Date()
    var month = today.getMonth()
    const date = document.getElementById("inputMonth")
    date.value = today.getFullYear() + "-" + String(month + 1).padStart(2, '0')
    date.addEventListener("change", (e)=>{
        localStorage.removeItem('date')
        localStorage.setItem('date', JSON.stringify(date.value))
        loadFac(date.value) })
    var chosenDate = JSON.parse(localStorage.getItem('date'))
    if(!chosenDate){
        chosenDate = date.value
        localStorage.setItem('date', JSON.stringify(chosenDate)) 
    }else{
        date.value = chosenDate 
    }
    return chosenDate
}

//Chargement des factures Fournisseurs
async function loadFac (date, type) {
    const tableRegistre = document.getElementById("tableListFac")
    const tableRows = tableRegistre.querySelectorAll("tbody > tr")
    const datas = await ipcRenderer.invoke("getDocumentByMonth", date, type)
    //Suppression du contenu du tableau
    tableRows.forEach((el)=>{
        el.parentNode.removeChild(el)
    })
    //Creation d'une ligne pour chaque donnée de ma base de donnée
    datas&&datas.forEach(data => {
        const dateDoc = new Date(data._doc.date)
        //Recuperation de l'id et conversion de format buffer en format String hexadecimal
        //Je récupère mon ID de la base de donnée en initialisant un nouvel ID de MongoDB 
        //tiré du Buffer que je recois quand je fais ma requete a la BDD
        const bufferId = new ObjectId(Buffer.from(data._doc._id.buffer));
        const id = bufferId.toHexString()
        //Creation Ligne
        const table = document.getElementById("tableBodyListFac")
        const newRow = table.insertRow()
        //Création cellule
        var newCellDate = newRow.insertCell(0)
        var newCellNumFac = newRow.insertCell(1)
        var newCellClient = newRow.insertCell(2)
        var newCellMontant = newRow.insertCell(3)
        var newCellAction = newRow.insertCell(4)
        //Insérer les donnees dans les cellules et création du bouton supprimer
        newCellDate.textContent = data._doc.date
        var montant = parseFloat(data._doc.montant)
        newCellMontant.innerHTML = `<span class="badge bg-success text-light">${montant.toLocaleString()} FCFA</span>`
        newCellNumFac.textContent = data._doc.numFac
        newCellClient.textContent = data._doc.client
        newCellAction.innerHTML = `<button id = "delete${id}" class = "btn btn-danger"><i class="fa fa-trash"></i></button>
                                   <button id = "view${id}" class = "btn btn-primary"><i class="fa fa-eye"></i></button>
                                   <button id = "compta${id}" class = "btn btn-primary"><i class="fa fa-pen"></i></button>`
        //Gestion du bouton suppression de devis, identification de la ligne par l'ID
        const btnDelete = document.getElementById(`delete${id}`)
        btnDelete.addEventListener("click",async()=>{
            await ipc.send("deleteDocumentToDb", id, "fac")
            ipc.send("reload")
        })
        //Gestion du bouton visualisation de devis, identification de la ligne par l'ID
        const btnView = document.getElementById(`view${id}`)
        btnView.addEventListener("click",async()=>{
            const datas = await ipcRenderer.invoke("viewDocument", id, "fac")
            const modal = new bootstrap.Modal(document.getElementById('facModal')) 
            const dateFac = document.getElementById('modalDate')
            const numFac = document.getElementById('numFac')
            const client = document.getElementById('nomClient')
            const items = datas._doc.items
            console.log(items);
            dateFac.value = datas._doc.date
            numFac.value = datas._doc.numFac
            client.value = datas._doc.client
            items.forEach(item=> {
                //Creation Ligne
                const table = document.getElementById("tableBodyFac")
                const newRow = table.insertRow(0)
                //Création cellule
                var CellRef = newRow.insertCell(0)
                var CellDes = newRow.insertCell(1)
                var CellQty = newRow.insertCell(2)
                var CellPrix = newRow.insertCell(3)
                //Insertion donnée dans cellules
                CellRef.textContent = item.ref
                CellDes.textContent = item.des
                CellQty.textContent = item.qty
                CellPrix.textContent = item.prix
            })
            const montant = document.getElementById("totalFac")
            montant.textContent = `Total : ${datas._doc.montant} FCFA`
            const btnAdd = document.getElementById("validateItem")
            const btnSave = document.getElementById("btnSaveFac")
            date.disabled = "true"
            client.disabled = "true"
            btnAdd.disabled = "true"
            btnSave.disabled = "true"
            modal.show()

        })
    });
}


//gestion de la facture client
function gestionModalFac(lastNumFac) {
    //Gestion date
    const today = new Date()
    const modalDate = document.getElementById("modalDate")
    var month = today.getMonth()
    modalDate.value= today.getFullYear()+'-'+String(month + 1).padStart(2, '0')+'-'+String(today.getDate()).padStart(2, '0')
    //Activation des inputs necessaires et insertion des infos par defaut
    const numFac = document.getElementById('numFac')
    const validateItem = document.getElementById('validateItem')
    const btnAdd = document.getElementById("btnSaveFac")
    numFac.value = lastNumFac
    numFac.disabled = "true"
    //Fermeture Modal
    const btnCloseModal = document.getElementById('closeModalFac')
    btnCloseModal.addEventListener('click', ()=>{
        const tableRegistre = document.getElementById("tableFac")
        const tableRows = tableRegistre.querySelectorAll("tbody > tr")
        //Suppression du contenu du tableau
        tableRows.forEach((el)=>{
        el.parentNode.removeChild(el)
        })
        ipc.send("reload")
    })
    //Recherche designation avec touche tabulation apres saisie de la reference article
    const refArticle = document.getElementById('refArticle')
    const desArticle = document.getElementById('desArticle')
    refArticle.addEventListener('keydown', async (e)=>{
        if(e.key === "Tab" && refArticle.value !== ""){
            const itemData = await ipcRenderer.invoke('viewItem', refArticle.value)
            itemData?desArticle.value = itemData._doc.des:null
        }
    })
    //Ajout d'un article
    var total = 0
    var id = 0
    validateItem.addEventListener('click', async(e)=>{
           if(refArticle.value !== ""){
            //Recuperation infos
            var ref  = document.getElementById('refArticle').value
            var des = document.getElementById('desArticle').value
            var qty = document.getElementById('qtyArticle').value
            var prix = document.getElementById('prixArticle').value
            const itemToUse = {
                ref : ref,
                qty : qty,
            }
            //verification quantité et prix dans la BDD
            const itemDatas = await ipcRenderer.invoke('viewItem', refArticle.value)
            if(itemDatas._doc.qty < qty){
                
            }else{
            //Creation Ligne
            const tableFac = document.getElementById("tableBodyFac")
            const newRowFac = tableFac.insertRow(0)
            newRowFac.id = `item${id}`
            //Création cellule
            var newCellRef = newRowFac.insertCell(0)
            var newCellDes = newRowFac.insertCell(1)
            var newCellQty = newRowFac.insertCell(2)
            var newCellPrix = newRowFac.insertCell(3)
            var newCellAction = newRowFac.insertCell(4)
            //Insertion donnée Devis
            newCellRef.textContent = ref
            newCellRef.value = ref
            newCellDes.textContent = des
            newCellDes.value = des
            newCellQty.textContent = qty
            newCellQty.value = qty
            newCellPrix.textContent = prix
            newCellPrix.value = prix
            newCellAction.innerHTML = `<button id = "${id}" class = "btn btn-danger"><i class="fa fa-trash"></button></button>`
            total += prix*qty
            id++
            const totalFac = document.getElementById('totalFac')
            totalFac.textContent = `Total : ${total} FCFA`
            //Vider les champs de formulaire et remettre le focus pour saisie prochain article
            document.getElementById('refArticle').value = ""
            document.getElementById('desArticle').value = ""
            document.getElementById('qtyArticle').value = ""
            document.getElementById('prixArticle').value = ""
            document.getElementById('refArticle').focus()
            //Modifier la bdd pour mise a jour quantité
            ipc.send('updateItem', itemToUse, addOn = false)
            //Supprimer un article de facture en cours
            newCellAction.addEventListener("click", ()=> {
                ipc.send('updateItem', itemToUse, addOn = true)
                const id = newCellAction.children[0].id
                const item = document.getElementById(`item${id}`)
                const quantity = item.children[2].value
                const price = item.children[3].value
                total = total - price*quantity
                totalFac.textContent = `Total : ${total} FCFA`
                item.remove()
            })
            }
           }else{
            ipc.invoke('show-alert',{
                type: 'error',
                title: 'Erreur',
                message: "La référence produit n'est pas mentionnée"
            });
           }
})
//Gestion entrée facture dans BDD
if(btnAdd !== null) {
btnAdd.addEventListener("click", async ()=>{
const dateFacToSend = document.getElementById("modalDate")
const numFac = document.getElementById("numFac")
const client = document.getElementById("nomClient")
const tableau = document.getElementById("tableBodyFac")
//Passe une HTML Collection en tableau
const lines = Array.from(tableau.getElementsByTagName('tr'))
//Tableau ou sera mis la commande pour envoi a la BDD
const items = []
lines.forEach(line => {
    const item = {
     ref : line.children[0].value,
     des : line.children[1].value,
     qty : line.children[2].value,
     prix : line.children[3].value,
    }
    items.push(item)
});
const Fac = {
        date : dateFacToSend.value,
        numFac : numFac.value,
        client : client.value,
        montant : total,
        items: items
    }
    if(client.value === ""){
        ipc.invoke('show-alert',{
                type: 'error',
                title: 'Erreur',
                message: "Le nom du client n'est pas mentionnée"
            });
    }else{
        await ipc.send("addDocumentToDb", Fac, "fac")
        ipc.send("reload")
    }
})
}
}

window.addEventListener("load", async()=>{
    const typeDoc = "fac"
    const lastNumFac = await ipcRenderer.invoke("getlastNumber", typeDoc)
    gestionModalFac(lastNumFac, typeDoc)
    const MonthAndYear = await getMonthAndYear()
    loadFac(MonthAndYear, typeDoc)
    const exportPdf = document.getElementById("exportPdf")
    exportPdf.addEventListener("click", ()=>{
        ipc.send("exportPdf")
    })
    const dateTimePicker = document.getElementById('inputMonth')
    dateTimePicker.addEventListener('change',()=>{
        window.location.reload()
    })
})



