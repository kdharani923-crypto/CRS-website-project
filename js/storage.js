/**
 * js/storage.js
 * Centralized LocalStorage persistence and reusable CRUD/search functions.
 * Maintains separate arrays for: customers, leads, interactions, users.
 */

(function (global) {
  const KEYS = {
    customers: 'alcott_crm_customers',
    leads: 'alcott_crm_leads',
    interactions: 'alcott_crm_interactions',
    users: 'alcott_crm_users',
    session: 'alcott_crm_session',
    theme: 'alcott_crm_theme',
    initialized: 'alcott_crm_initialized'
  };

  // Separate in-memory collections synced with LocalStorage
  const store = {
    customers: [],
    leads: [],
    interactions: [],
    users: []
  };

  function saveData(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Failed to save to LocalStorage:', err);
      return false;
    }
  }

  function loadData(key, fallback = []) {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.error('Failed to parse LocalStorage key:', key, err);
      return fallback;
    }
  }

  function initializeStore() {
    const alreadyInit = localStorage.getItem(KEYS.initialized);
    if (!alreadyInit) {
      store.customers = global.CRMSeedData.getDefaultCustomers();
      store.leads = global.CRMSeedData.getDefaultLeads();
      store.interactions = global.CRMSeedData.getDefaultInteractions();
      store.users = global.CRMSeedData.getDefaultUsers();

      saveData(KEYS.customers, store.customers);
      saveData(KEYS.leads, store.leads);
      saveData(KEYS.interactions, store.interactions);
      saveData(KEYS.users, store.users);
      localStorage.setItem(KEYS.initialized, 'true');
    } else {
      store.customers = loadData(KEYS.customers, []);
      store.leads = loadData(KEYS.leads, []);
      store.interactions = loadData(KEYS.interactions, []);
      store.users = loadData(KEYS.users, global.CRMSeedData.getDefaultUsers());
      // Ensure users array is never completely empty so login always works
      if (!Array.isArray(store.users) || store.users.length === 0) {
        store.users = global.CRMSeedData.getDefaultUsers();
        saveData(KEYS.users, store.users);
      }
    }
  }

  function getCollection(name) {
    if (!store[name]) {
      throw new Error(`Unknown CRM collection: ${name}`);
    }
    return store[name];
  }

  function saveCollection(name) {
    const key = KEYS[name];
    if (!key) throw new Error(`Unknown collection key: ${name}`);
    return saveData(key, store[name]);
  }

  function generateNextId(collectionName, prefix, startNumber) {
    const list = getCollection(collectionName);
    let maxNum = startNumber - 1;
    list.forEach((item) => {
      if (item.id && typeof item.id === 'string') {
        const match = item.id.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      }
    });
    return `${prefix}-${maxNum + 1}`;
  }

  function addRecord(collectionName, record) {
    const list = getCollection(collectionName);
    const idMeta = {
      customers: ['CUST', 1001],
      leads: ['LEAD', 2001],
      interactions: ['INT', 3001],
      users: ['USR', 101]
    };
    const [prefix, startNum] = idMeta[collectionName] || ['REC', 1];
    const newRecord = {
      ...record,
      id: record.id || generateNextId(collectionName, prefix, startNum),
      createdAt: record.createdAt || new Date().toISOString()
    };
    list.unshift(newRecord);
    saveCollection(collectionName);
    return newRecord;
  }

  function updateRecord(collectionName, id, updates) {
    const list = getCollection(collectionName);
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return null;
    list[index] = { ...list[index], ...updates, updatedAt: new Date().toISOString() };
    saveCollection(collectionName);
    return list[index];
  }

  function deleteRecord(collectionName, id) {
    const list = getCollection(collectionName);
    const index = list.findIndex((item) => item.id === id);
    if (index === -1) return false;
    list.splice(index, 1);
    saveCollection(collectionName);

    // Cascade delete interactions when a customer is removed to prevent orphan records
    if (collectionName === 'customers') {
      store.interactions = store.interactions.filter((int) => int.customerId !== id);
      saveCollection('interactions');
    }
    return true;
  }

  function searchRecords(collectionName, query, fields) {
    const list = getCollection(collectionName);
    const term = (query || '').trim().toLowerCase();
    if (!term) return [...list];
    return list.filter((item) =>
      fields.some((field) => {
        const val = item[field];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(term);
      })
    );
  }

  function getRecordById(collectionName, id) {
    return getCollection(collectionName).find((item) => item.id === id) || null;
  }

  function clearDemoData() {
    store.customers = [];
    store.leads = [];
    store.interactions = [];
    saveCollection('customers');
    saveCollection('leads');
    saveCollection('interactions');
    localStorage.setItem(KEYS.initialized, 'true');
  }

  function restoreDemoData() {
    store.customers = global.CRMSeedData.getDefaultCustomers();
    store.leads = global.CRMSeedData.getDefaultLeads();
    store.interactions = global.CRMSeedData.getDefaultInteractions();
    saveCollection('customers');
    saveCollection('leads');
    saveCollection('interactions');
    localStorage.setItem(KEYS.initialized, 'true');
  }

  function exportAllData() {
    return {
      app: 'AlcottCRM',
      taskId: 'WD-CRM-001',
      exportedAt: new Date().toISOString(),
      version: 1,
      data: {
        customers: [...store.customers],
        leads: [...store.leads],
        interactions: [...store.interactions]
      }
    };
  }

  function importAllData(payload) {
    if (!payload || typeof payload !== 'object') {
      return { ok: false, error: 'Invalid JSON file format.' };
    }
    const source = payload.data && typeof payload.data === 'object' ? payload.data : payload;
    const { customers, leads, interactions } = source;

    if (!Array.isArray(customers) || !Array.isArray(leads) || !Array.isArray(interactions)) {
      return {
        ok: false,
        error: 'Backup must contain arrays for "customers", "leads", and "interactions".'
      };
    }

    store.customers = customers;
    store.leads = leads;
    store.interactions = interactions;
    saveCollection('customers');
    saveCollection('leads');
    saveCollection('interactions');
    localStorage.setItem(KEYS.initialized, 'true');

    return {
      ok: true,
      counts: {
        customers: customers.length,
        leads: leads.length,
        interactions: interactions.length
      }
    };
  }

  function getTheme() {
    return localStorage.getItem(KEYS.theme) || 'light';
  }

  function setTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    localStorage.setItem(KEYS.theme, normalized);
    document.documentElement.setAttribute('data-theme', normalized);
    return normalized;
  }

  function getSession() {
    return loadData(KEYS.session, null);
  }

  function setSession(user) {
    if (!user) {
      localStorage.removeItem(KEYS.session);
      return;
    }
    saveData(KEYS.session, { userId: user.id });
  }

  global.CRMStorage = {
    KEYS,
    store,
    initializeStore,
    saveData,
    loadData,
    getCollection,
    addRecord,
    updateRecord,
    deleteRecord,
    searchRecords,
    getRecordById,
    clearDemoData,
    restoreDemoData,
    exportAllData,
    importAllData,
    getTheme,
    setTheme,
    getSession,
    setSession
  };
})(window);
