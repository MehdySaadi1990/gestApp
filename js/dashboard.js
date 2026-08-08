//Gestion affichage des ligne au chargement de la page
const { ObjectId } = require('mongodb');

//Récupération de la date, affichage et mise en place de l'affichage par mois
function getDate() {
    var today = new Date()
    var month = today.getMonth()+1
    var year = today.getFullYear()
    var date = month +"-"+ year
    return date
    }

//Chargement des lignes d'écritures
async function loadInfos() {

    const datas =  await ipcRenderer.invoke("getLines")

    const revenusMois = document.getElementById("revenuMois")
    const revenusAnnee = document.getElementById("revenusAnnee")
    const depensesMois = document.getElementById("depensesMois")
    const depensesAnnee = document.getElementById("depensesAnnee")
    var totalRecetteMois = 0
    var totalRecetteAnnee = 0
    var totalDepensesMois = 0
    var totalDepensesAnnee = 0
    datas.forEach(data => {
        const date = getDate()
        const mois = String(date.split("-")[0]).padStart(2, "0")
        const annee = String(date.split("-")[1])
        var mensuel = data._doc.date.includes(`-${mois}-`)
        var annuel = data._doc.date.includes(`${annee}`)       
       if (annuel) {
        if(data._doc.type === "Recette"){
            totalRecetteAnnee += parseFloat(data._doc.montant)
        }else{
            totalDepensesAnnee += parseFloat(data._doc.montant)
        }   
       } 
       if(mensuel){
        if(data._doc.type === "Recette"){
            totalRecetteMois += parseFloat(data._doc.montant)

        }else{
            totalDepensesMois += parseFloat(data._doc.montant)*100/totalRecetteMois
            const depenseMoisGraph = document.getElementById("revenuMoisStyle")
            depenseMoisGraph.style.width = `${totalDepensesMois}%`
        }    
    }
    })
    
    revenusMois.textContent = `${totalRecetteMois.toLocaleString()} Euros`
    revenusAnnee.textContent = `${totalRecetteAnnee.toLocaleString()} Euros`
    depensesMois.textContent = `${totalDepensesMois.toLocaleString()} %`
    depensesAnnee.textContent = `${totalDepensesAnnee.toLocaleString()} Euros`
}


window.addEventListener("load", ()=>{
 localStorage.removeItem('date')
 getDate()
 loadInfos()
})

