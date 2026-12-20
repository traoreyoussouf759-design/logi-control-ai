/* LogiControl AI — Supabase Auth and workspace selection.
 * The publishable key is designed for browser use; RLS remains mandatory.
 * Never place service_role or secret keys in this file.
 */
(() => {
  "use strict";
  const SUPABASE_URL = "https://hxvlpkkmxkxjrzmcnegj.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_9kfxmKARN7OEZ9lGmfqtGw_ATdtsEhy";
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
      $("workspaceStatus").textContent = "Espace actif : " + ws.name + " (rôle : " + ws.role + "). Les opérations restent en mode démonstration local tant que la synchronisation métier n'est pas activée.";
      window.logiActiveWorkspace = { id: ws.id, name: ws.name, role: ws.role };
    } else {
      localStorage.removeItem("logiControlActiveWorkspace");
      $("workspaceStatus").textContent = "Aucun espace sélectionné. Créez un espace ou demandez à son propriétaire de vous inviter.";
      window.logiActiveWorkspace = null;
    }
  }

  async function refreshAccount() {
    const { data: { session }, error } = await client.auth.getSession();
    if (error) throw error;
    currentUser = session?.user || null;
    if (!currentUser) {
      workspaceArea.hidden = true;
      $("authForm").hidden = false;
      show("Vous n'êtes pas connecté. Connectez-vous ou créez un compte.");
      return;
    }
    $("authForm").hidden = true;
    workspaceArea.hidden = false;
    show("Connecté : " + currentUser.email);
    await loadWorkspaces();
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

  $("workspaceSelect").addEventListener("change", updateActiveWorkspace);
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
    if (operations.length && !window.confirm("Charger les opérations en ligne remplacera la liste actuellement affichée sur cet appareil. Continuer ?")) return;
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

  client.auth.onAuthStateChange((_event, session) => {
    currentUser = session?.user || null;
    if (!currentUser) {
      workspaceArea.hidden = true;
      $("authForm").hidden = false;
      show("Vous n'êtes pas connecté. Connectez-vous ou créez un compte.");
    } else {
      $("authForm").hidden = true;
      workspaceArea.hidden = false;
      show("Connecté : " + currentUser.email);
      // Defer data calls to avoid running Supabase requests inside the auth callback.
      setTimeout(() => loadWorkspaces().catch(error => show(error.message, true)), 0);
    }
  });

  refreshAccount().catch(error => show(error.message || "Initialisation du compte impossible.", true));
})();
