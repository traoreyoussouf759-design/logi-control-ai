/* LogiControl AI — Supabase Auth and workspace selection.
 * The publishable key is designed for browser use; RLS remains mandatory.
 * Never place service_role or secret keys in this file.
 */
(() => {
  "use strict";
  const SUPABASE_URL = "https://hxvlpkkmxkxjrzmcnegj.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9kfxmKARN7OEZ9lGmfqtGw_ATdtsEhy";
  window.LOGI_MAP_CONFIG = { geocodingEndpoint: SUPABASE_URL + '/functions/v1/logi-map-proxy/geocode', routingEndpoint: SUPABASE_URL + '/functions/v1/logi-map-proxy/route', apikey: SUPABASE_PUBLISHABLE_KEY };
  const $ = (id) => document.getElementById(id);
  const status = $("authStatus");
  const workspaceArea = $("workspaceArea");
  if (!window.supabase || !window.supabase.createClient || !status) {
    if (status) status.textContent = "Le module de connexion n'a pas pu être chargé. Rechargez la page avec une connexion Internet.";
    return;
  }

  const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
  });
  window.logiSupabase = client;
  let currentUser = null;
  let workspaces = [];

  function show(message, error = false) {
    status.hidden = false;
    status.textContent = message;
    status.style.background = error ? "#fef2f2" : "#eff6ff";
    status.style.color = error ? "#991b1b" : "#1e40af";
  }

  async function loadWorkspaces() {
    if (!currentUser) return;
    const { data: memberships, error: memberError } = await client
      .from("workspace_members")
      .select("workspace_id, role")
      .eq("user_id", currentUser.id);
    if (memberError) throw memberError;

    const ids = (memberships || []).map(row => row.workspace_id);
    if (!ids.length) {
      workspaces = [];
    } else {
      const { data, error } = await client
        .from("workspaces")
        .select("id, name")
        .in("id", ids)
        .order("name");
      if (error) throw error;
      workspaces = (data || []).map(ws => ({
        ...ws,
        role: memberships.find(m => m.workspace_id === ws.id)?.role || "member"
      }));
    }

    const select = $("workspaceSelect");
    const saved = localStorage.getItem("logiControlActiveWorkspace");
    select.innerHTML = '<option value="">Choisir un espace</option>';
    workspaces.forEach(ws => {
      const option = document.createElement("option");
      option.value = ws.id;
      option.textContent = ws.name + " — " + ws.role;
      select.appendChild(option);
    });
    const active = workspaces.some(ws => ws.id === saved) ? saved : (workspaces[0]?.id || "");
    select.value = active;
    updateActiveWorkspace();
  }

  function updateActiveWorkspace() {
    const id = $("workspaceSelect").value;
    const ws = workspaces.find(item => item.id === id);
    if (ws) {
      localStorage.setItem("logiControlActiveWorkspace", ws.id);
      $("workspaceStatus").textContent = "Espace actif : " + ws.name + " (rôle : " + ws.role + "). Les opérations locales peuvent être chargées ou synchronisées explicitement avec cet espace.";
      window.logiActiveWorkspace = { id: ws.id, name: ws.name, role: ws.role };
    } else {
      localStorage.removeItem("logiControlActiveWorkspace");
      $("workspaceStatus").textContent = "Aucun espace sélectionné. Créez un espace ou demandez à son propriétaire de vous inviter.";
      window.logiActiveWorkspace = null;
      if (docRows) docRows.replaceChildren();
      docMessage("Connectez-vous et sélectionnez un espace.");
    }
    if (typeof loadDocuments === "function") loadDocuments().catch(error => docMessage(error.message, true));
  }

  async function refreshAccount() {
    const { data: { session }, error } = await client.auth.getSession();
    if (error) throw error;
    currentUser = session?.user || null;
    if (!currentUser) {
      workspaceArea.hidden = true;
      $("authForm").hidden = false;
      window.logiActiveWorkspace = null;
      if (docRows) docRows.replaceChildren();
      docMessage("Connectez-vous et sélectionnez un espace.");
      show("Vous n'êtes pas connecté. Connectez-vous ou créez un compte.");
      return;
    }
    $("authForm").hidden = true;
    workspaceArea.hidden = false;
    show("Connecté : " + currentUser.email);
    await loadWorkspaces();
    await loadDocuments();
  }

  $("authForm").addEventListener("submit", async event => {
    event.preventDefault();
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    $("signInButton").disabled = true;
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await refreshAccount();
    } catch (error) {
      show(error.message || "Connexion impossible.", true);
    } finally {
      $("signInButton").disabled = false;
    }
  });

  $("signUpButton").addEventListener("click", async () => {
    const email = $("authEmail").value.trim();
    const password = $("authPassword").value;
    if (!email || password.length < 8) {
      show("Saisissez un e-mail valide et un mot de passe d'au moins 8 caractères.", true);
      return;
    }
    $("signUpButton").disabled = true;
    try {
      const { data, error } = await client.auth.signUp({ email, password });
      if (error) throw error;
      if (data.session) await refreshAccount();
      else show("Compte créé. Vérifiez votre boîte e-mail pour confirmer l'inscription, puis connectez-vous.");
    } catch (error) {
      show(error.message || "Création du compte impossible.", true);
    } finally {
      $("signUpButton").disabled = false;
    }
  });

  $("createWorkspaceButton").addEventListener("click", async () => {
    const name = $("workspaceName").value.trim();
    if (name.length < 2 || name.length > 120) {
      show("Le nom de l'espace doit contenir entre 2 et 120 caractères.", true);
      return;
    }
    $("createWorkspaceButton").disabled = true;
    try {
      const { data, error } = await client.rpc("create_workspace", { workspace_name: name });
      if (error) throw error;
      $("workspaceName").value = "";
      await loadWorkspaces();
      $("workspaceSelect").value = data;
      updateActiveWorkspace();
      show("Espace créé avec succès.");
    } catch (error) {
      show(error.message || "Impossible de créer cet espace.", true);
    } finally {
      $("createWorkspaceButton").disabled = false;
    }
  });

  $("workspaceSelect").addEventListener("change", () => { updateActiveWorkspace(); loadDocuments().catch(error => docMessage(error.message, true)); });
  $("refreshWorkspacesButton").addEventListener("click", async () => {
    try { await loadWorkspaces(); show("Liste des espaces actualisée."); }
    catch (error) { show(error.message || "Impossible de charger les espaces.", true); }
  });
  $("signOutButton").addEventListener("click", async () => {
    const { error } = await client.auth.signOut();
    if (error) show(error.message, true);
    else {
      localStorage.removeItem("logiControlActiveWorkspace");
      await refreshAccount();
    }
  });

  function makeUuid() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, ch => {
      const r = Math.random() * 16 | 0;
      return (ch === "x" ? r : (r & 3 | 8)).toString(16);
    });
  }

  $("loadCloudOperationsButton").addEventListener("click", async () => {
    const active = window.logiActiveWorkspace;
    if (!currentUser || !active) return show("Connectez-vous et sélectionnez un espace avant de charger ses opérations.", true);
    if (operations.length && !window.confirm("Charger les opérations en ligne remplacera la liste actuellement affichée sur cet appareil. Les heures détaillées qui ne sont pas encore synchronisées seront également perdues. Exportez d'abord une copie CSV si vous souhaitez les conserver. Continuer ?")) return;
    $("loadCloudOperationsButton").disabled = true;
    try {
      const { data, error } = await client.from("operations")
        .select("id, truck, loading_date, delivery_date, origin, destination, client")
        .eq("workspace_id", active.id)
        .order("loading_date", { ascending: false });
      if (error) throw error;
      operations = (data || []).map(row => ({
        id: row.id,
        cloudWorkspaceId: active.id,
        truck: row.truck,
        date: row.loading_date,
        delivery: row.delivery_date || "",
        origin: row.origin || "",
        destination: row.destination || "",
        client: row.client || ""
      }));
      save();
      show((data || []).length + " opération(s) chargée(s) depuis l'espace " + active.name + ".");
    } catch (error) {
      show(error.message || "Impossible de charger les opérations.", true);
    } finally {
      $("loadCloudOperationsButton").disabled = false;
    }
  });

  $("syncLocalOperationsButton").addEventListener("click", async () => {
    const active = window.logiActiveWorkspace;
    if (!currentUser || !active) return show("Connectez-vous et sélectionnez un espace avant la synchronisation.", true);
    if (!["owner", "admin", "manager", "operator"].includes(active.role)) return show("Votre rôle ne permet pas d'ajouter des opérations dans cet espace.", true);
    const pending = operations.map((item, index) => ({ item, index })).filter(entry => !entry.item.id);
    if (!pending.length) return show("Aucune nouvelle opération locale à envoyer.");
    if (pending.some(({ item }) => item.loadingTime || item.deliveryTime || Number.isFinite(item.roadDistanceKm) || item.originPoint || item.destinationPoint || item.routeGeometry)) {
      return show("Synchronisation suspendue : les heures exactes, coordonnées ou métriques cartographiques ne sont pas encore prises en charge par la base. Exportez une copie CSV et attendez l'évolution de la base après sauvegarde.", true);
    }
    if (!window.confirm("Envoyer " + pending.length + " nouvelle(s) opération(s) vers l'espace « " + active.name + " » ? Cette action ajoute des données à l'espace partagé.")) return;
    $("syncLocalOperationsButton").disabled = true;
    try {
      const rows = pending.map(({ item, index }) => ({
        id: makeUuid(),
        workspace_id: active.id,
        truck: item.truck,
        loading_date: item.date,
        delivery_date: item.delivery || null,
        origin: item.origin || null,
        destination: item.destination || null,
        client: item.client || null,
        control_status: statusFor(item, index),
        created_by: currentUser.id
      }));
      const { error } = await client.from("operations").insert(rows);
      if (error) throw error;
      pending.forEach((entry, i) => {
        entry.item.id = rows[i].id;
        entry.item.cloudWorkspaceId = active.id;
      });
      save();
      show(rows.length + " nouvelle(s) opération(s) enregistrée(s) dans l'espace " + active.name + ".");
    } catch (error) {
      show(error.message || "La synchronisation a échoué. Les données locales sont conservées.", true);
    } finally {
      $("syncLocalOperationsButton").disabled = false;
    }
  });

  window.logiCloudUpdateOperation = async (item, index) => {
    if (item.loadingTime || item.deliveryTime || Number.isFinite(item.roadDistanceKm) || item.originPoint || item.destinationPoint || item.routeGeometry) {
      throw new Error("Modification cloud suspendue pour cette ligne : les heures exactes, coordonnées ou métriques cartographiques ne sont pas encore prises en charge par la base. Les données locales sont conservées.");
    }
    const active = window.logiActiveWorkspace;
    if (!currentUser || !active || item.cloudWorkspaceId !== active.id) {
      throw new Error("Cette opération n'appartient pas à l'espace actif. Rechargez les opérations de cet espace.");
    }
    if (!["owner", "admin", "manager", "operator"].includes(active.role)) {
      throw new Error("Votre rôle ne permet pas de modifier les opérations.");
    }
    const payload = {
      truck: item.truck,
      loading_date: item.date,
      delivery_date: item.delivery || null,
      origin: item.origin || null,
      destination: item.destination || null,
      client: item.client || null,
      control_status: statusFor(item, index)
    };
    const { data, error } = await client.from("operations")
      .update(payload)
      .eq("id", item.id)
      .eq("workspace_id", active.id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Modification refusée ou opération introuvable. Vérifiez vos droits dans cet espace.");
    return true;
  };

  window.logiCloudDeleteOperation = async (item) => {
    const active = window.logiActiveWorkspace;
    if (!currentUser || !active || item.cloudWorkspaceId !== active.id) {
      throw new Error("Cette opération n'appartient pas à l'espace actif. Rechargez les opérations de cet espace.");
    }
    if (!["owner", "admin", "manager"].includes(active.role)) {
      throw new Error("Seuls le propriétaire, l'administrateur ou le responsable peuvent supprimer une opération.");
    }
    const { data, error } = await client.from("operations")
      .delete()
      .eq("id", item.id)
      .eq("workspace_id", active.id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) throw new Error("Suppression refusée ou opération introuvable.");
    return true;
  };

  const docRows = $("documentRows");
  const docStatus = $("documentStatus");
  function docMessage(message, error = false) { if (!docStatus) return; docStatus.textContent = message; docStatus.style.background = error ? "#fef2f2" : "#eff6ff"; docStatus.style.color = error ? "#991b1b" : "#1e40af"; }
  const docLabels = { commercial_invoice:"Facture commerciale", transport_invoice:"Facture de transport", packing_list:"Liste de colisage", bill_of_lading:"Connaissement (BL)", delivery_note:"Bon de livraison", proof_of_delivery:"Preuve de livraison", customs_declaration:"Déclaration en douane", transit_document:"Document de transit", other:"Autre" };
  function docSize(n) { return n < 1048576 ? Math.max(1,Math.round(n/1024))+" Ko" : (n/1048576).toFixed(1)+" Mo"; }
  async function loadDocuments() {
    const active = window.logiActiveWorkspace;
    if (!docRows) return;
    if (!currentUser || !active) { docRows.replaceChildren(); docMessage("Connectez-vous et sélectionnez un espace."); return; }
    const {data,error} = await client.from("logistics_documents").select("id,workspace_id,document_type,original_filename,file_size_bytes,storage_path,extraction_status,created_at").eq("workspace_id",active.id).order("created_at",{ascending:false});
    if (error) throw error;
    docRows.replaceChildren();
    if (!data || !data.length) { const tr=docRows.insertRow(); const td=tr.insertCell(); td.colSpan=6; td.className="empty"; td.textContent="Aucun document dans cet espace."; docMessage("Aucun document enregistré."); return; }
    data.forEach(doc => {
      const tr=docRows.insertRow(); tr.insertCell().textContent=doc.original_filename; tr.insertCell().textContent=docLabels[doc.document_type]||doc.document_type; tr.insertCell().textContent=docSize(Number(doc.file_size_bytes)); tr.insertCell().textContent=doc.extraction_status==="pending"?"En attente d’extraction":doc.extraction_status; tr.insertCell().textContent=new Date(doc.created_at).toLocaleDateString("fr-FR");
      const actions=tr.insertCell(); const open=document.createElement("button"); open.type="button"; open.className="secondary"; open.textContent="Ouvrir"; open.style.cssText="margin:0;padding:7px 10px";
      open.addEventListener("click",async()=>{open.disabled=true;try{const {data:signed,error}=await client.storage.from("logistics-documents").createSignedUrl(doc.storage_path,60);if(error)throw error;const a=document.createElement("a");a.href=signed.signedUrl;a.target="_blank";a.rel="noopener noreferrer";document.body.appendChild(a);a.click();a.remove();}catch(err){docMessage(err.message||"Ouverture impossible.",true);}finally{open.disabled=false;}}); actions.appendChild(open);
      if (["owner","admin","manager"].includes(active.role)) { const del=document.createElement("button"); del.type="button"; del.className="danger"; del.textContent="Supprimer"; del.style.cssText="margin:0 0 0 6px;padding:7px 10px"; del.addEventListener("click",async()=>{if(!window.confirm("Supprimer définitivement ce document ?"))return;del.disabled=true;try{const {data:removed,error:dbError}=await client.from("logistics_documents").delete().eq("id",doc.id).eq("workspace_id",active.id).select("id").maybeSingle();if(dbError)throw dbError;if(!removed)throw new Error("Suppression refusée ou document introuvable.");const {error:storageError}=await client.storage.from("logistics-documents").remove([doc.storage_path]);await loadDocuments();if(storageError)docMessage("Fiche supprimée ; nettoyage du fichier à effectuer par un administrateur.",true);}catch(err){docMessage(err.message||"Suppression impossible.",true);del.disabled=false;}});actions.appendChild(del); }
    }); docMessage(data.length+" document(s) chargé(s) depuis "+active.name+".");
  }
  $("uploadDocumentButton")?.addEventListener("click",async()=>{
    const active=window.logiActiveWorkspace, input=$("documentFile"), file=input&&input.files[0];
    if(!currentUser||!active)return docMessage("Connectez-vous et sélectionnez un espace.",true);
    if(!["owner","admin","manager","operator"].includes(active.role))return docMessage("Votre rôle ne permet pas de déposer un document.",true);
    if(!file)return docMessage("Choisissez un fichier.",true);
    if(file.size<1||file.size>20*1024*1024)return docMessage("Le fichier doit peser au maximum 20 Mo.",true);
    const ext=(file.name.split(".").pop()||"").toLowerCase(), mime={pdf:"application/pdf",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",csv:"text/csv",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}[ext];
    if(!mime)return docMessage("Format refusé. Utilisez PDF, JPG, PNG, WEBP, CSV, XLS ou XLSX.",true);
    const button=$("uploadDocumentButton"); button.disabled=true;
    try { const id=makeUuid(), safeName=file.name.normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g,"_").slice(-150)||("document."+ext), path=active.id+"/"+id+"/"+safeName;
      const {error:uploadError}=await client.storage.from("logistics-documents").upload(path,file,{contentType:mime,upsert:false}); if(uploadError)throw uploadError;
      const {error:rowError}=await client.from("logistics_documents").insert({id,workspace_id:active.id,document_type:$("documentType").value,original_filename:file.name,mime_type:mime,file_size_bytes:file.size,storage_path:path,extraction_status:"pending",extracted_fields:{},uploaded_by:currentUser.id});
      if(rowError){await client.storage.from("logistics-documents").remove([path]);throw rowError;} input.value="";docMessage("Document déposé. Son contenu n’a pas encore été extrait automatiquement.");await loadDocuments();
    } catch(err){docMessage(err.message||"Le dépôt a échoué.",true);} finally{button.disabled=false;}
  });
  $("refreshDocumentsButton")?.addEventListener("click",()=>loadDocuments().catch(err=>docMessage(err.message,true)));
  // L'interface est actualisée explicitement après connexion/déconnexion et au démarrage.
  // Éviter un second chargement concurrent depuis onAuthStateChange, qui peut lancer
  // des requêtes PostgREST pendant une rotation du jeton de session.
  refreshAccount().catch(error => show(error.message || "Initialisation du compte impossible.", true));
})();
