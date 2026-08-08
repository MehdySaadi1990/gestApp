//Quand le contenu est charge
window.addEventListener('DOMContentLoaded', () => {
    //Fonction d'injection de texte
    const replaceText = (selector, text) => {
      const element = document.getElementById(selector)
      if (element) element.innerText = text
    }
    //Boucle sur les types d'outils + appel fonction d'injection de texte
    for (const type of ['chrome', 'node', 'electron']) {
      replaceText(`${type}-version`, process.versions[type])
    }
  })