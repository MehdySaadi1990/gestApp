//Gestion affichage des ligne au chargement de la page
const { ObjectId } = require('mongodb');

//Récupération de la date, affichage et mise en place de l'affichage par mois
function getDate() {
    var today = new Date()
    var month = today.getMonth()
    const date = document.getElementById("inputMonth")
    date.value = today.getFullYear() + "-" + String(month + 1).padStart(2, '0')
    date.addEventListener("change", (e)=>{
        localStorage.removeItem('date')
        localStorage.setItem('date', JSON.stringify(date.value))
        loadLines(date.value) })
    var chosenDate = JSON.parse(localStorage.getItem('date'))
    if(!chosenDate){
        chosenDate = date.value
        localStorage.setItem('date', JSON.stringify(chosenDate)) 
    }else{
        date.value = chosenDate 
    }
    return chosenDate
}

//Chargement des lignes d'écritures
async function loadLines (date) {
    const tableRegistre = document.getElementById("tableRegistre")
    const tableRows = tableRegistre.querySelectorAll("tbody > tr")
    const datas = await ipcRenderer.invoke("getLinesByMonth", date)
    //Suppression du contenu du tableau
    tableRows.forEach((el)=>{
        el.parentNode.removeChild(el)
    })
    //Creation d'une ligne pour chaque donnée de ma base de donnée
    datas.forEach(data => {
        const dateDoc = new Date(data._doc.date)
        /*Recuperation de l'id et conversion de format buffer en format String hexadecimal
        Je récupère mon ID de la base de donnée en initialisant un nouvel ID de MongoDB 
        tiré du Buffer que je recois quand je fais ma requete a la BDD*/
        const bufferId = new ObjectId(Buffer.from(data._doc._id.buffer));
        const id = bufferId.toHexString()
        //Creation Ligne
        const table = document.getElementById("tableBody")
        const newRow = table.insertRow(0)
        //Création cellule
        var newCellDate = newRow.insertCell(0)
        var newCellMontant = newRow.insertCell(1)
        var newCellInfo = newRow.insertCell(2)
        var newCellAction = newRow.insertCell(3)
        //Insérer les donnees dans les cellules et création du bouton supprimer
        newCellDate.textContent = data._doc.date
        var montant = parseFloat(data._doc.montant)
        if(data._doc.type === "Recette"){
           newCellMontant.innerHTML = `<span class="badge bg-success text-light">${montant.toLocaleString()}</span>`
        }else{
            newCellMontant.innerHTML = `<span class="badge bg-danger text-light">${montant.toLocaleString()}</span> `
        }
        newCellInfo.textContent = data._doc.info
        newCellAction.innerHTML = `<button id = "${id}" class = "btn btn-danger"><i class="fa fa-trash"></button></button>`
        //Gestion du bouton suppression de ligne, identification de la ligne par l'ID
        const btn = document.getElementById(`${id}`)
        btn.addEventListener("click",async()=>{
            await ipc.send("deleteLine", id)
            ipc.send("reload")
        })
    });
}

//Gestion ajout ligne dans livre des comptes
const btnAdd = document.getElementById("btnSaveLine")
if(btnAdd !== null) {
btnAdd.addEventListener("click", async ()=>{
const date = document.getElementById("dateLine")
const typeEntry = document.getElementById("typeEntry")
const montant = document.getElementById("montantLine")
const info = document.getElementById("infoLine")
typeEntry.addEventListener("change", (e)=>{
    e.preventDefault()
    console.log(typeEntry.value);
    
})
    const line = {
        date : date.value,
        type : typeEntry.value,
        montant : montant.value,
        info: info.value
    }
    await ipc.send("addLineToDb", line)
    ipc.send("reload")
})
}

window.addEventListener("load", async()=>{
    const date = await getDate()
    loadLines(date)
    const exportPdf = document.getElementById("exportPdf")
    exportPdf.addEventListener("click", ()=>{
        ipc.send("exportPdf")
    })
})



