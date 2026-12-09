(() => {
const dict = {
en: {
"Assistant de contrôle des opérations logistiques":"Logistics operations control assistant",
"Opérations enregistrées":"Recorded operations","Doublons détectés":"Duplicates detected","À vérifier":"Needs review","Opérations correctes":"Correct operations",
"Enregistrer une opération":"Register an operation","Règles de contrôle : même camion + même date = doublon ; livraison le lendemain du chargement = à vérifier ; les autres opérations sont considérées comme correctes à ce stade.":"Rules: same truck and same date = duplicate; delivery the day after loading = needs review.",
"Matricule du camion *":"Truck registration *","Date de chargement *":"Loading date *","Date de livraison":"Delivery date","Origine":"Origin","Destination":"Destination","Client":"Client","Ajouter l'opération":"Add operation",
"Registre des opérations":"Operations register","Exporter en CSV":"Export CSV","Effacer les données":"Clear data","Version de démonstration : les données sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées en ligne.":"Demo version: data is stored in this device's browser. It is not synchronized online yet.",
"Aucune opération enregistrée. Ajoutez votre première opération ci-dessus.":"No operations recorded. Add your first operation above.","Doublon":"Duplicate","Correct":"Correct","Supprimer":"Delete",
"Matricule":"Truck","Chargement":"Loading","Livraison":"Delivery","Trajet":"Route","Contrôle":"Check","La date de livraison ne peut pas précéder la date de chargement.":"Delivery date cannot be earlier than loading date."
},
es: {
"Assistant de contrôle des opérations logistiques":"Asistente de control de operaciones logísticas",
"Opérations enregistrées":"Operaciones registradas","Doublons détectés":"Duplicados detectados","À vérifier":"Por revisar","Opérations correctes":"Operaciones correctas",
"Enregistrer une opération":"Registrar una operación","Règles de contrôle : même camion + même date = doublon ; livraison le lendemain du chargement = à vérifier ; les autres opérations sont considérées comme correctes à ce stade.":"Reglas: mismo camión y fecha = duplicado; entrega al día siguiente de la carga = por revisar.",
"Matricule du camion *":"Matrícula del camión *","Date de chargement *":"Fecha de carga *","Date de livraison":"Fecha de entrega","Origine":"Origen","Destination":"Destino","Client":"Cliente","Ajouter l'opération":"Añadir operación",
"Registre des opérations":"Registro de operaciones","Exporter en CSV":"Exportar CSV","Effacer les données":"Borrar datos","Version de démonstration : les données sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées en ligne.":"Versión de demostración: los datos se guardan en este navegador y aún no se sincronizan en línea.",
"Aucune opération enregistrée. Ajoutez votre première opération ci-dessus.":"No hay operaciones registradas. Añada su primera operación arriba.","Doublon":"Duplicado","Correct":"Correcto","Supprimer":"Eliminar",
"Matricule":"Matrícula","Chargement":"Carga","Livraison":"Entrega","Trajet":"Ruta","Contrôle":"Control","La date de livraison ne peut pas précéder la date de chargement.":"La entrega no puede ser anterior a la carga."
},
pt: {
"Assistant de contrôle des opérations logistiques":"Assistente de controlo de operações logísticas",
"Opérations enregistrées":"Operações registadas","Doublons détectés":"Duplicados detetados","À vérifier":"A verificar","Opérations correctes":"Operações corretas",
"Enregistrer une opération":"Registar uma operação","Règles de contrôle : même camion + même date = doublon ; livraison le lendemain du chargement = à vérifier ; les autres opérations sont considérées comme correctes à ce stade.":"Regras: mesmo camião e mesma data = duplicado; entrega no dia seguinte ao carregamento = verificar.",
"Matricule du camion *":"Matrícula do camião *","Date de chargement *":"Data de carregamento *","Date de livraison":"Data de entrega","Origine":"Origem","Destination":"Destino","Client":"Cliente","Ajouter l'opération":"Adicionar operação",
"Registre des opérations":"Registo de operações","Exporter en CSV":"Exportar CSV","Effacer les données":"Apagar dados","Version de démonstration : les données sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées en ligne.":"Demonstração: os dados ficam guardados neste navegador e ainda não são sincronizados online.",
"Aucune opération enregistrée. Ajoutez votre première opération ci-dessus.":"Nenhuma operação registada. Adicione a primeira operação acima.","Doublon":"Duplicado","Correct":"Correto","Supprimer":"Eliminar",
"Matricule":"Matrícula","Chargement":"Carregamento","Livraison":"Entrega","Trajet":"Percurso","Contrôle":"Controlo","La date de livraison ne peut pas précéder la date de chargement.":"A entrega não pode ser anterior ao carregamento."
},
de: {
"Assistant de contrôle des opérations logistiques":"Assistent zur Kontrolle logistischer Abläufe",
"Opérations enregistrées":"Erfasste Vorgänge","Doublons détectés":"Erkannte Duplikate","À vérifier":"Zu prüfen","Opérations correctes":"Korrekte Vorgänge",
"Enregistrer une opération":"Vorgang erfassen","Règles de contrôle : même camion + même date = doublon ; livraison le lendemain du chargement = à vérifier ; les autres opérations sont considérées comme correctes à ce stade.":"Regeln: gleicher Lkw und gleiches Datum = Duplikat; Lieferung am Folgetag = prüfen.",
"Matricule du camion *":"Lkw-Kennzeichen *","Date de chargement *":"Ladedatum *","Date de livraison":"Lieferdatum","Origine":"Abfahrtsort","Destination":"Zielort","Client":"Kunde","Ajouter l'opération":"Vorgang hinzufügen",
"Registre des opérations":"Vorgangsregister","Exporter en CSV":"CSV exportieren","Effacer les données":"Daten löschen","Version de démonstration : les données sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées en ligne.":"Demoversion: Daten werden in diesem Browser gespeichert und noch nicht online synchronisiert.",
"Aucune opération enregistrée. Ajoutez votre première opération ci-dessus.":"Keine Vorgänge erfasst. Fügen Sie oben den ersten Vorgang hinzu.","Doublon":"Duplikat","Correct":"Korrekt","Supprimer":"Löschen",
"Matricule":"Kennzeichen","Chargement":"Beladung","Livraison":"Lieferung","Trajet":"Route","Contrôle":"Prüfung","La date de livraison ne peut pas précéder la date de chargement.":"Das Lieferdatum darf nicht vor dem Ladedatum liegen."
},
zh: {
"Assistant de contrôle des opérations logistiques":"物流运营检查助手",
"Opérations enregistrées":"已记录的操作","Doublons détectés":"检测到重复项","À vérifier":"需要检查","Opérations correctes":"正确的操作",
"Enregistrer une opération":"登记操作","Règles de contrôle : même camion + même date = doublon ; livraison le lendemain du chargement = à vérifier ; les autres opérations sont considérées comme correctes à ce stade.":"规则：同一车辆和日期 = 重复；装货次日交付 = 需要检查。",
"Matricule du camion *":"卡车车牌号 *","Date de chargement *":"装货日期 *","Date de livraison":"交货日期","Origine":"起点","Destination":"目的地","Client":"客户","Ajouter l'opération":"添加操作",
"Registre des opérations":"操作记录","Exporter en CSV":"导出 CSV","Effacer les données":"清除数据","Version de démonstration : les données sont conservées dans le navigateur de cet appareil. Elles ne sont pas encore synchronisées en ligne.":"演示版本：数据保存在此设备的浏览器中，尚未在线同步。",
"Aucune opération enregistrée. Ajoutez votre première opération ci-dessus.":"暂无操作记录。请在上方添加第一条记录。","Doublon":"重复","Correct":"正确","Supprimer":"删除",
"Matricule":"车牌号","Chargement":"装货","Livraison":"交货","Trajet":"路线","Contrôle":"检查","La date de livraison ne peut pas précéder la date de chargement.":"交货日期不能早于装货日期。"
}
};
let lang = localStorage.getItem("logiControlLanguage") || "fr";
const original = new WeakMap();
function translateNode(node) {
 if(node.nodeType===Node.TEXT_NODE) {
   const p=node.parentElement;
   if(!p || ["SCRIPT","STYLE","OPTION"].includes(p.tagName)) return;
   if(!original.has(node)) original.set(node,node.nodeValue);
   const raw=original.get(node);
   const base=raw.trim();
   if(!base) return;
   const translated=(dict[lang]||{})[base];
   node.nodeValue=translated ? raw.replace(base,translated) : raw;
 }
}
function apply() {
 document.documentElement.lang=lang;
 document.querySelectorAll("body *").forEach(el=>{
   if(el.tagName==="INPUT") {
     const key=el.id==="truck"?"Ex. CI456EF":el.id==="origin"?"Ex. Ghana":el.id==="destination"?"Ex. Côte d’Ivoire":el.id==="client"?"Nom du client":null;
     if(key && dict[lang]) {
       const ph={en:{"Ex. CI456EF":"e.g. CI456EF","Ex. Ghana":"e.g. Ghana","Ex. Côte d’Ivoire":"e.g. Ivory Coast","Nom du client":"Client name"},es:{"Ex. CI456EF":"Ej. CI456EF","Ex. Ghana":"Ej. Ghana","Ex. Côte d’Ivoire":"Ej. Costa de Marfil","Nom du client":"Nombre del cliente"},pt:{"Ex. CI456EF":"Ex. CI456EF","Ex. Ghana":"Ex. Gana","Ex. Côte d’Ivoire":"Ex. Costa do Marfim","Nom du client":"Nome do cliente"},de:{"Ex. CI456EF":"z. B. CI456EF","Ex. Ghana":"z. B. Ghana","Ex. Côte d’Ivoire":"z. B. Elfenbeinküste","Nom du client":"Kundenname"},zh:{"Ex. CI456EF":"例如 CI456EF","Ex. Ghana":"例如加纳","Ex. Côte d’Ivoire":"例如科特迪瓦","Nom du client":"客户名称"}};
       if(ph[lang]&&ph[lang][key])el.placeholder=ph[lang][key];
     }
   }
   if(el.childNodes.length) el.childNodes.forEach(translateNode);
 });
}
const selector=document.getElementById("language");
if(selector) {
 selector.value=lang;
 selector.addEventListener("change",()=>{lang=selector.value;localStorage.setItem("logiControlLanguage",lang);apply();});
}
apply();
new MutationObserver(()=>apply()).observe(document.body,{childList:true,subtree:true});
})();