// Set new default font family and font color to mimic Bootstrap's default styling
Chart.defaults.global.defaultFontFamily = 'Nunito', '-apple-system,system-ui,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
Chart.defaults.global.defaultFontColor = '#858796';
//Fonction de récupération des donnée sous forme te tableau de données
const datasToPie = async() =>{
  const datas = await ipcRenderer.invoke('getLines')
  const resultat = [0,0]
  datas.forEach(data => {
  if(data._doc.type === "Recette"){
    resultat[0] += parseFloat(data._doc.montant)
  }else{
    resultat[1] -= parseFloat(data._doc.montant)
  }
  }); 
  return resultat
}

//Fonction d'affichage du Graphe
async function generatePieChart() {
const resultat = await datasToPie()
var ctx = document.getElementById("myPieChart");
var myPieChart = new Chart(ctx, {
  type: 'doughnut',
  data: {
    labels: ["Recettes", "Dépenses"],
    datasets: [{
      data: resultat,
      backgroundColor: ['#4e73df', '#1cc88a', '#36b9cc'],
      hoverBackgroundColor: ['#2e59d9', '#17a673', '#2c9faf'],
      hoverBorderColor: "rgba(234, 236, 244, 1)",
    }],
  },
  options: {
    maintainAspectRatio: false,
    tooltips: {
      backgroundColor: "rgb(255,255,255)",
      bodyFontColor: "#858796",
      borderColor: '#dddfeb',
      borderWidth: 1,
      xPadding: 15,
      yPadding: 15,
      displayColors: false,
      caretPadding: 10,
    },
    legend: {
      display: false
    },
    cutoutPercentage: 80,
  },
})
}

//Appel fonction
generatePieChart()