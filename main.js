const {app, BrowserWindow, ipcMain, shell,dialog } = require('electron')
const path = require('path')
const ipc = ipcMain
const mongoose = require("mongoose")
const Line = require('./models/line')
const Devis = require('./models/devisModel')
const FaF = require('./models/fafModel')
const FaC = require('./models/facModel')
const Commande = require('./models/commandeModel')
const Item = require('./models/itemModel')
const { error } = require('console')
const fs = require('fs')
const facModel = require('./models/facModel')

//Connexion a la base de donnée
mongoose.connect("mongodb://localhost:27017/appBudget")
    .then(() => console.log('Connexion à MongoDB réussie !'))
    .catch(() => console.log('Connexion à MongoDB échouée !'))


 //Creation fenetre
 function createWindow(params) {
    const win = new BrowserWindow({
        width:1280,
        height : 720,
        minWidth:1024,
        minHeight: 640,
        closable: true,
        darkTheme: true,
        frame: false,
        icon: path.join(__dirname, "./ico.ico"),
        webPreferences : {
            nodeIntegration : true,
            contextIsolation: false,
            devTools: true,
            preload: path.join(__dirname, "preload.js")
        }
    })
    win.loadFile("index.html")
    win.webContents.openDevTools()
    ipc.on("reduceApp", ()=>{
        win.minimize()
     })
     //Redimensionner la fenetre de l'appli
     ipc.on("sizeApp", ()=>{
        if(win.isMaximized()){
            win.restore()
        }else{
            win.maximize()
        }
     })
     //Fermer la fenetre de l'appli
     ipc.on("closeApp", ()=>{
        win.close()
     })
     //Recharger la page
     ipc.on("reload", ()=>{
        win.reload()
     })
     //Gestion des alertes
     ipcMain.handle('show-alert', async (event, options) => {
        return await dialog.showMessageBox({
        type: options.type || 'info',
        title: options.title || 'Message',
        message: options.message,
        buttons: options.buttons || ['OK']
        });
        });

     //Récupérer le dernier numero de devis
     ipcMain.handle("getlastNumber", async (e, type)=>{
        try {   
                switch (type) {
                    case "devis":
                         const lastDevis = await Devis.aggregate([
                        {
                            $addFields : {
                                numeroDevis : { $toInt : "$numDevis"}
                         }
                        },
                        { $sort: { numeroDevis: -1 } },
                        { $limit: 1 }
                        ])
                        lastNumber = lastDevis[0]?.numeroDevis|| 0
                        
                        break;
                    case "fac":
                        const lastFaC = await FaC.aggregate([
                        {
                            $addFields : {
                                numeroFaC : { $toInt : "$numFaC"}
                            }
                        },
                        { $sort: { numeroFaC: -1 } },
                        { $limit: 1 }
                        ])
                        lastNumber = lastFaC[0]?.numeroFaC|| 0
                        break;
                        case "faf":
                        const lastFaF = await FaF.aggregate([
                        {
                            $addFields : {
                                numeroFaF : { $toInt : "$numFaF"}
                            }
                        },
                        { $sort: { numeroFaF: -1 } },
                        { $limit: 1 }
                        ])
                        lastNumber = lastFaF[0]?.numeroFaF|| 0
                        break;
                        case "commande":
                        const lastCommande = await Commande.aggregate([
                        {
                            $addFields : {
                                numeroCommande : { $toInt : "$numCommande"}
                            }
                        },
                        { $sort: { numeroCommande: -1 } },
                        { $limit: 1 }
                        ])
                        lastNumber = lastCommande[0]?.numeroCommande|| 0
                        break;
                    default:
                        break;
                }
               return lastNumber + 1
            
        } catch (error) {
            console.error(error);
            return 1
        }
     })
     //Récupérer toutes les devis selon le mois
     ipcMain.handle("getDocumentByMonth", async (e, date, type)=>{
        try {   
            switch (type) {
                case "devis":
                    datas = await Devis.find({date : {$regex: `${date}`, $options: "i" }})
                    break;
                case "fac":
                    datas = await FaC.find({date : {$regex: `${date}`, $options: "i" }})
                    break;
                case "faf":
                    datas = await FaF.find({date : {$regex: `${date}`, $options: "i" }})
                    break;
                case "commande":
                    datas = await Commande.find({date : {$regex: `${date}`, $options: "i" }})
                    break;
                default:
                    break;
                    
            }
                return datas
        } catch (error) {
            console.error(error);
        }
     })
     //Ajouter un document dans la BDD
      ipc.on("addDocumentToDb", async (e, datas, type)=>{
        //Fonction pour avoir le prix moyen
        async function moyennePrixAddItem(itemFaf, itemBdd) {
            const totalQty = parseFloat(itemBdd.qty) + parseFloat(itemFaf.qty) 
            const totalArticle = (parseFloat(itemFaf.prix) * parseFloat(itemFaf.qty)) + (parseFloat(itemBdd.prix) * parseFloat(itemBdd.qty))
            const moyenne =  Number.parseFloat(totalArticle / totalQty).toFixed(2)
            await Item.updateOne({ref : itemFaf.ref},{$inc: {qty: itemFaf.qty}, $set: {prix : moyenne}})
        }
        
         try {   
            switch (type) {
                case "devis":
                    newDevis = new Devis(datas)
                    await newDevis.save()
                    .then(()=>console.log("Devis ajoutée"))
                    .catch(error=>console.log(error))
                    break;
                case "faf":
                    try {
                        //Ajout des articles dans la BDD
                        for (const item of datas.items){
                            const getItemToAdd = await Item.findOne({ref : item.ref})
                            if(getItemToAdd){
                                moyennePrixAddItem(item, getItemToAdd)
                                console.log('article modifié');
                            }else{
                                newItem = new Item(item)
                                await newItem.save()
                                console.log("article ajouté")   
                            }
                            }
                            //Ajout facture fournisseur dans la BDD
                            newFaF = new FaF(datas)
                            await newFaF.save()
                            console.log("FaF ajoutée")
                        } catch (error) {
                            console.error(error)
                        }
                    break;
                case "fac":
                        try {
                            //Ajout facture client dans la BDD
                            newFaC = new FaC(datas)
                            await newFaC.save()
                            console.log("FaC ajoutée")
                        } catch (error) {
                            console.error(error)
                        }
                    break;
                    case "commande":
                        try {
                            //Ajout commande fournisseur dans la BDD
                            newCommande = new Commande(datas)
                            await newCommande.save()
                            console.log("Commande ajoutée")
                        } catch (error) {
                            console.error(error)
                        }
                    break;
                default:
                    break;
                    
            }
        } catch (error) {
            console.error(error);
        }
        
     })

     //Récupérer un document
     ipcMain.handle("viewDocument", async (e, id, type)=>{
         switch (type) {
            case "devis":
                try {
                  const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                  const datas = await Devis.findOne({_id : objectId})  
                  return datas
                } catch (error) {
                    console.error(error)
                }
                break;
            case "fac":
                try {
                  const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                  const datas = await FaC.findOne({_id : objectId})  
                  return datas
                } catch (error) {
                    console.error(error)
                }
                
                break;
            case "commande":
                try {
                  const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                  const datas = await Commande.findOne({_id : objectId})  
                  return datas
                } catch (error) {
                    console.error(error)
                }
                
                break;
            case "faf":
                try {
                  const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                  const datas = await FaF.findOne({_id : objectId})  
                  return datas
                } catch (error) {
                    console.error(error)
                }
                break;
         
            default:
                break;
         }

     })

      //Récupérer un devis
     ipcMain.handle("viewDevis", async (event, id)=>{
        try {   
            const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
            const datas = await Devis.findOne({_id : objectId})
            return datas
        } catch (error) {
            console.error(error);
        }
     })

     //Récupérer une facture fournisseur
     ipcMain.handle("viewFaF", async (event, id)=>{
        try {   
            const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
            const datas = await FaF.findOne({_id : objectId})
            return datas
        } catch (error) {
            console.error(error);
        }
     })

      //Supprimer document
     ipc.on("deleteDocumentToDb", async (event, id, type)=>{
         async function moyennePrixRemoveItem(itemFaf, itemBdd) {
            const totalQty = parseFloat(itemBdd.qty) - parseFloat(itemFaf.qty) 
            const totalArticle = (parseFloat(itemBdd.prix) * parseFloat(itemBdd.qty)) - (parseFloat(itemFaf.prix) * parseFloat(itemFaf.qty))
            const moyenne = totalQty === 0 ? 0 : Number.parseFloat(totalArticle / totalQty).toFixed(2)
            await Item.updateOne({ref : itemFaf.ref},{$inc: {qty: -itemFaf.qty}, $set: {prix : moyenne}})
        }
        try {
            switch (type) {
                //Suppression facture fournisseur
                case "faf":
                    try {
                        const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                        const datas = await FaF.findOne({_id : objectId})
                        let readyTodelete = true
                        for(const item of datas.items) {
                            const getItemToRemove = await Item.findOne({ref : item.ref})
                                if (getItemToRemove.qty < item.qty) {
                                console.log(`probleme stock sur la reference ${item.ref}`);
                                console.log("L'état du stock ne permet pas la suppression de la facture");
                                readyTodelete = false 
                                }
                                }
                                if (readyTodelete === true) {
                                     for(const item of datas.items){
                                     const getItemToRemove = await Item.findOne({ref : item.ref})
                                     moyennePrixRemoveItem(item, getItemToRemove)
                                     console.log("article supprimé");
                                     }
                                     await FaF.deleteOne({_id : objectId})
                                    console.log("facture fournisseur supprimée")
                                }
                                return readyTodelete
                                } catch (error) {
                                    console.error(error)
                                }
                    break;
                //Suppression facture client
                case "fac":
                        try {
                        const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                        const datas = await FaC.findOne({_id : objectId})
                        for(const item of datas.items) {
                            await Item.updateOne({ref : item.ref}, {$inc :{qty : item.qty}})
                            .then(()=>(console.log("article modifié")))
                            .catch((error)=>(console.error(error)))
                            }
                            await FaC.deleteOne({_id : objectId})
                            console.log("facture client supprimée")
                            } catch (error) {
                                console.error(error)
                            }
                    break;
                case "commande":
                        try {
                            const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                            await Commande.deleteOne({_id : objectId})
                            console.log("commande supprimée");
                                
                        } catch (error) {
                            console.error(error);
                        }
                    break;
                    case "devis":
                        try {
                            const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
                            await Devis.deleteOne({_id : objectId})
                            console.log("devis supprimé");
                                
                        } catch (error) {
                            console.error(error);
                        }
                    break;
                default:
                    break;
                        }
        } catch (error) {
            console.error(error)  
        }
     })
      
     //Recuperer les infos d'un article
     ipcMain.handle("viewItem", async (event, ref)=>{
        try {   
            const datas = await Item.findOne({ref : ref})
            return datas
        } catch (error) {
            console.error(error);
        }
     })
     //Modifier un article
     ipc.on("updateItem", async(e, itemToUpdate, addOn)=>{
        switch (addOn) {
            case true:
                await Item.updateOne({ref : itemToUpdate.ref}, {$inc :{qty :  itemToUpdate.qty}})
                .then(()=>(console.log("article modifié")))
                .catch((error)=>(console.error(error)))
                break;
            case false:
                await Item.updateOne({ref : itemToUpdate.ref}, {$inc :{qty : - itemToUpdate.qty}})
                .then(()=>(console.log("article modifié")))
                .catch((error)=>(console.error(error)))
                break;
            default:
                break;
        }
        
     })

     ipc.handle("getItems", async()=>{
      try {
            const items = await Item.find()
            return items
        } catch (error) {
            console.error(error);
        }
     })
    
     //Récupérer toutes les lignes du livre des comptes selon le mois
     ipcMain.handle("getLinesByMonth", async (e, date)=>{
        try {   
            const datas = await Line.find({date : {$regex: `${date}`, $options: "i" }})
            return datas
        } catch (error) {
            console.error(error);
        }
     })
     //Ajout d'une ligne dans les ecritures du livre des comptes
     ipc.on("addLineToDb", async (e, data)=>{
        const newLine = new Line(data)
        await newLine.save()
        .then(()=>console.log("Ligne ajoutée"))
        .catch(error=>console.log(error))
     })
      //Récupérer toutes les lignes du livre des comptes 
     ipcMain.handle("getLines", async ()=>{
        try {
            const datas = await Line.find()
            return datas
        } catch (error) {
            console.error(error);
        }
     })
     //Supprimer une ligne du livre des comptes
     ipc.on("deleteLine",(event, id)=>{
       const objectId =  mongoose.Types.ObjectId.createFromHexString(id);
       Line.deleteOne({_id : objectId})
       .then(()=>(console.log("ligne supprimée")))
       .catch((error)=>(console.error(error)))

     })

     //Export liste PDF
     ipc.on("exportPdf", (event, data)=>{
        //chemin du fichier
        var filePath = path.join(__dirname, "./export.pdf")
        //option du PDF
        var options = {
            marginType :1,
            pageSize: "A4",
            printBackground: true,
            printSelectionOnly: false,
            landscape: false
        }
        //Réalisation export + manipulation fichier
        win.webContents.printToPDF(options)
        .then((datas)=>{
            fs.writeFile(filePath, datas, error, function(error){
                if (error) {
                    console.error(error)
                }else{
                    shell.showItemInFolder(filePath)
                    console.log("PDF generated successfully") 
                }
                })
            })
        .catch((error)=>console.error(error))
        })
     }

//A appliquer quand electron est pret
 app.whenReady()
 .then(()=>{
    createWindow()
    //Quand l'appli est ouverte
    app.on("activate", ()=>{
        if(BrowserWindow.getAllWindows().length === 0){
            createWindow()
        }
    })
    //Quand l'appli est fermée
    app.on("window-all-closed", () => {
        if (process.platform !== 'darwin') {
          app.quit()
        }
      })
 })

 //Gestion des demandes IPC
 //Top Menu

 