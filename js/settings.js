/**
 * js/settings.js
 * Settings view: Dark/Light theme persistence, storage summary, clear & restore demo data.
 */

(function (global) {
  function applyTheme(theme) {
    const applied = global.CRMStorage.setTheme(theme);
    const toggleBtn = document.getElementById('themeToggleBtn');
    if (toggleBtn) {
      toggleBtn.innerHTML =
        applied === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    }

    const lightBtn = document.getElementById('lightModeBtn');
    const darkBtn = document.getElementById('darkModeBtn');
    if (lightBtn && darkBtn) {
      lightBtn.className = `btn btn-sm ${applied === 'light' ? 'btn-primary' : 'btn-secondary'}`;
      darkBtn.className = `btn btn-sm ${applied === 'dark' ? 'btn-primary' : 'btn-secondary'}`;
    }

    // Re-render dashboard charts so axis/legend colors match the active theme
    if (global.CRMDashboard) {
      global.CRMDashboard.renderDashboard();
    }
  }

  function renderSettings() {
    applyTheme(global.CRMStorage.getTheme());
    const customers = global.CRMStorage.getCollection('customers').length;
    const leads = global.CRMStorage.getCollection('leads').length;
    const interactions = global.CRMStorage.getCollection('interactions').length;
    const users = global.CRMStorage.getCollection('users').length;

    const summaryEl = document.getElementById('storageRecordSummary');
    if (summaryEl) {
      summaryEl.textContent = `${customers} customers, ${leads} leads, ${interactions} interactions, ${users} users`;
    }
    global.CRMAuth.applyRolePermissionsToUI();
  }

  function bindSettingsEvents() {
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      const next = global.CRMStorage.getTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      global.CRMUI.showToast(`Switched to ${next} mode`, 'info');
    });

    document.getElementById('lightModeBtn').addEventListener('click', () => {
      applyTheme('light');
      global.CRMUI.showToast('Light mode enabled', 'info');
    });

    document.getElementById('darkModeBtn').addEventListener('click', () => {
      applyTheme('dark');
      global.CRMUI.showToast('Dark mode enabled', 'info');
    });

    document.getElementById('exportJsonBtn').addEventListener('click', () => {
      if (!global.CRMAuth.canExportReports()) {
        global.CRMUI.showToast('JSON export is available to Admin and Manager roles.', 'warning');
        return;
      }
      const payload = global.CRMStorage.exportAllData();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.setAttribute('download', `alcott-crm-backup-${stamp}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      global.CRMUI.showToast('JSON backup downloaded successfully.', 'success');
    });

    const importInput = document.getElementById('importJsonInput');
    document.getElementById('importJsonBtn').addEventListener('click', () => {
      if (!global.CRMAuth.canManageSystem()) {
        global.CRMUI.showToast('Only Admin users can import backup data.', 'warning');
        return;
      }
      importInput.value = '';
      importInput.click();
    });

    importInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        let parsed;
        try {
          parsed = JSON.parse(String(reader.result || ''));
        } catch (err) {
          global.CRMUI.showToast('Could not parse JSON file. Please check the file contents.', 'error');
          return;
        }
        global.CRMUI.showConfirm({
          title: 'Import Backup Data',
          message: `Importing "${file.name}" will replace your current customers, leads, and interactions in LocalStorage. Continue?`,
          confirmText: 'Import Data',
          confirmClass: 'btn-primary',
          onConfirm: () => {
            const res = global.CRMStorage.importAllData(parsed);
            if (!res.ok) {
              global.CRMUI.showToast(res.error, 'error');
              return;
            }
            global.CRMApp.refreshAllViews();
            renderSettings();
            global.CRMUI.showToast(
              `Imported ${res.counts.customers} customers, ${res.counts.leads} leads, and ${res.counts.interactions} interactions.`,
              'success'
            );
          }
        });
      };
      reader.readAsText(file);
    });

    document.getElementById('clearDataBtn').addEventListener('click', () => {
      if (!global.CRMAuth.canManageSystem()) {
        global.CRMUI.showToast('Only Admin users can clear system data.', 'warning');
        return;
      }
      global.CRMUI.showConfirm({
        title: 'Clear All Demo Data',
        message: 'This will permanently delete all customers, leads, and interactions from LocalStorage. Your user accounts will remain intact.',
        confirmText: 'Clear All Data',
        onConfirm: () => {
          global.CRMStorage.clearDemoData();
          global.CRMApp.refreshAllViews();
          renderSettings();
          global.CRMUI.showToast('All CRM data cleared from LocalStorage.', 'info');
        }
      });
    });

    document.getElementById('restoreDemoBtn').addEventListener('click', () => {
      if (!global.CRMAuth.canManageSystem()) {
        global.CRMUI.showToast('Only Admin users can restore demo data.', 'warning');
        return;
      }
      global.CRMUI.showConfirm({
        title: 'Restore Demo Dataset',
        message: 'Replace current customers, leads, and interactions with the default Data Alcott Systems demo dataset?',
        confirmText: 'Restore Demo Data',
        confirmClass: 'btn-primary',
        onConfirm: () => {
          global.CRMStorage.restoreDemoData();
          global.CRMApp.refreshAllViews();
          renderSettings();
          global.CRMUI.showToast('Demo dataset restored.', 'success');
        }
      });
    });
  }

  global.CRMSettings = {
    applyTheme,
    renderSettings,
    bindSettingsEvents
  };
})(window);
