//Récupération et affichage des articles
async function displayLines (params) {
//Récupération des lignes du tableau
const tableRegistre = document.getElementById("listItemTable")
const tableRows = tableRegistre.querySelectorAll("tbody > tr")
//Suppression du contenu du tableau
    tableRows.forEach((el)=>{
        el.parentNode.removeChild(el)
    })
//Récupérartion des articles
const items = await ipc.invoke("getItems")
items.forEach(item => {
         //Creation Ligne
        const table = document.getElementById("listItemBodyTable")
        const newRow = table.insertRow()
        //Création cellule
        var newCellRef = newRow.insertCell(0)
        var newCellDes = newRow.insertCell(1)
        //Insérer les donnees dans les cellules et création du bouton supprimer
        newCellRef.textContent = item._doc.ref
        newCellDes.textContent = item._doc.des
    });
}

window.addEventListener("load", ()=>{
    displayLines()
    const exportPdf = document.getElementById("exportPdf")
    exportPdf.addEventListener("click", ()=>{
        ipc.send("exportPdf")
    })
})