/**
 * js/auth.js
 * Simulated authentication, registration, role-based UI permissions, and user profile/team management.
 * Note: Client-side LocalStorage simulation only — not secure production authentication.
 */

(function (global) {
  let currentUser = null;

  function getCurrentUser() {
    if (currentUser) return currentUser;
    const session = global.CRMStorage.getSession();
    if (session && session.userId) {
      const user = global.CRMStorage.getRecordById('users', session.userId);
      if (user) {
        currentUser = user;
        return currentUser;
      }
    }
    return null;
  }

  function hasRole(...roles) {
    const user = getCurrentUser();
    return Boolean(user && roles.includes(user.role));
  }

  function canDeleteRecords() {
    return hasRole('Admin', 'Manager');
  }

  function canExportReports() {
    return hasRole('Admin', 'Manager');
  }

  function canManageSystem() {
    return hasRole('Admin');
  }

  function showAuthError(elId, msg) {
    const el = document.getElementById(elId);
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function updateUserChrome() {
    const user = getCurrentUser();
    if (!user) return;
    const initials = global.CRMUI.getInitials(user.name);
    document.getElementById('sidebarAvatar').textContent = initials;
    document.getElementById('sidebarUserName').textContent = user.name;
    document.getElementById('sidebarUserRole').textContent = user.role;

    document.getElementById('topbarAvatar').textContent = initials;
    document.getElementById('topbarUserName').textContent = user.name;
    document.getElementById('topbarUserRole').textContent = user.role;

    applyRolePermissionsToUI();
  }

  function applyRolePermissionsToUI() {
    const exportCustBtn = document.getElementById('exportCustomersCsvBtn');
    const exportLeadBtn = document.getElementById('exportLeadsCsvBtn');
    const exportJsonBtn = document.getElementById('exportJsonBtn');
    if (exportCustBtn) exportCustBtn.disabled = !canExportReports();
    if (exportLeadBtn) exportLeadBtn.disabled = !canExportReports();
    if (exportJsonBtn) exportJsonBtn.disabled = !canExportReports();

    const clearBtn = document.getElementById('clearDataBtn');
    const restoreBtn = document.getElementById('restoreDemoBtn');
    const importJsonBtn = document.getElementById('importJsonBtn');
    if (clearBtn) clearBtn.disabled = !canManageSystem();
    if (restoreBtn) restoreBtn.disabled = !canManageSystem();
    if (importJsonBtn) importJsonBtn.disabled = !canManageSystem();

    const teamCard = document.getElementById('teamManagementCard');
    if (teamCard) {
      teamCard.classList.toggle('hidden', !canManageSystem());
    }
  }

  function renderProfileView() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById('profName').value = user.name || '';
    document.getElementById('profEmail').value = user.email || '';
    document.getElementById('profTitle').value = user.title || '';
    document.getElementById('profPassword').value = '';

    const badge = document.getElementById('profileRoleBadge');
    badge.textContent = user.role;
    badge.className = `badge ${user.role === 'Admin' ? 'badge-indigo' : user.role === 'Manager' ? 'badge-success' : 'badge-warning'}`;

    renderUsersDirectory();
  }

  function renderUsersDirectory() {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody || !canManageSystem()) return;

    const users = global.CRMStorage.getCollection('users');
    const me = getCurrentUser();
    const { escapeHtml } = global.CRMUI;

    tbody.innerHTML = users
      .map((u) => {
        const isSelf = me && me.id === u.id;
        return `
          <tr>
            <td>
              <div class="cell-primary">${escapeHtml(u.name)} ${isSelf ? '<span class="badge badge-indigo">You</span>' : ''}</div>
              <div class="cell-secondary">${escapeHtml(u.id)}</div>
            </td>
            <td>${escapeHtml(u.email)}</td>
            <td>${escapeHtml(u.title || 'Team Member')}</td>
            <td>
              <select class="user-role-select" data-user-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled title="Cannot change your own active role here"' : ''}>
                <option value="Admin" ${u.role === 'Admin' ? 'selected' : ''}>Admin</option>
                <option value="Manager" ${u.role === 'Manager' ? 'selected' : ''}>Manager</option>
                <option value="Agent" ${u.role === 'Agent' ? 'selected' : ''}>Agent</option>
              </select>
            </td>
            <td class="text-right">
              <button type="button" class="action-icon-btn danger delete-user-btn" data-user-id="${escapeHtml(u.id)}" ${isSelf ? 'disabled title="Cannot delete signed-in user"' : 'title="Delete user"'}>
                <i class="fa-solid fa-trash"></i>
              </button>
            </td>
          </tr>
        `;
      })
      .join('');

    tbody.querySelectorAll('.user-role-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        const uid = sel.getAttribute('data-user-id');
        global.CRMStorage.updateRecord('users', uid, { role: sel.value });
        global.CRMUI.showToast(`Updated role to ${sel.value}`, 'success');
      });
    });

    tbody.querySelectorAll('.delete-user-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const uid = btn.getAttribute('data-user-id');
        const target = global.CRMStorage.getRecordById('users', uid);
        if (!target) return;
        global.CRMUI.showConfirm({
          title: 'Remove User Account',
          message: `Remove simulated user "${target.name}" (${target.email})?`,
          confirmText: 'Remove User',
          onConfirm: () => {
            global.CRMStorage.deleteRecord('users', uid);
            renderUsersDirectory();
            global.CRMUI.showToast('User removed from simulated directory', 'info');
          }
        });
      });
    });
  }

  function login(email, password) {
    const users = global.CRMStorage.getCollection('users');
    const normalized = String(email || '').trim().toLowerCase();
    const matched = users.find((u) => u.email.toLowerCase() === normalized && u.password === password);
    if (!matched) {
      return { ok: false, error: 'Invalid email or password. Use one of the demo accounts or register.' };
    }
    currentUser = matched;
    global.CRMStorage.setSession(matched);
    return { ok: true, user: matched };
  }

  function register({ name, email, role, password }) {
    if (!name.trim()) return { ok: false, error: 'Full name is required.' };
    if (!global.CRMUI.isValidEmail(email)) return { ok: false, error: 'Please enter a valid email address.' };
    if (!password || password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

    const users = global.CRMStorage.getCollection('users');
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) return { ok: false, error: 'An account with this email already exists.' };

    const newUser = global.CRMStorage.addRecord('users', {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: ['Admin', 'Manager', 'Agent'].includes(role) ? role : 'Agent',
      title: `${role} User`
    });
    currentUser = newUser;
    global.CRMStorage.setSession(newUser);
    return { ok: true, user: newUser };
  }

  function logout() {
    currentUser = null;
    global.CRMStorage.setSession(null);
    document.getElementById('appShell').classList.add('hidden');
    document.getElementById('authScreen').classList.remove('hidden');
    global.CRMUI.showToast('Signed out of AlcottCRM', 'info');
  }

  function bindAuthEvents(onAuthenticated) {
    // Tabs
    document.querySelectorAll('.auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const mode = tab.getAttribute('data-auth-tab');
        document.getElementById('loginForm').classList.toggle('hidden', mode !== 'login');
        document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
        showAuthError('loginError', '');
        showAuthError('registerError', '');
      });
    });

    // Demo credential quick-fill buttons
    document.querySelectorAll('.demo-cred-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        // Switch to login tab
        document.querySelector('.auth-tab[data-auth-tab="login"]').click();
        document.getElementById('loginEmail').value = btn.getAttribute('data-email');
        document.getElementById('loginPassword').value = btn.getAttribute('data-password');
        showAuthError('loginError', '');
      });
    });

    // Login submit
    document.getElementById('loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('loginEmail').value;
      const password = document.getElementById('loginPassword').value;
      const res = login(email, password);
      if (!res.ok) {
        showAuthError('loginError', res.error);
        return;
      }
      showAuthError('loginError', '');
      onAuthenticated(res.user);
      global.CRMUI.showToast(`Welcome back, ${res.user.name} (${res.user.role})`, 'success');
    });

    // Register submit
    document.getElementById('registerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = register({
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        role: document.getElementById('regRole').value,
        password: document.getElementById('regPassword').value
      });
      if (!res.ok) {
        showAuthError('registerError', res.error);
        return;
      }
      showAuthError('registerError', '');
      document.getElementById('registerForm').reset();
      onAuthenticated(res.user);
      global.CRMUI.showToast(`Account created! Signed in as ${res.user.role}`, 'success');
    });

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);

    // Profile form save
    document.getElementById('profileForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const user = getCurrentUser();
      if (!user) return;
      const name = document.getElementById('profName').value.trim();
      const email = document.getElementById('profEmail').value.trim().toLowerCase();
      const title = document.getElementById('profTitle').value.trim();
      const password = document.getElementById('profPassword').value;

      if (!name) {
        global.CRMUI.showToast('Name cannot be empty', 'error');
        return;
      }
      if (!global.CRMUI.isValidEmail(email)) {
        global.CRMUI.showToast('Please enter a valid email address', 'error');
        return;
      }
      const duplicate = global.CRMStorage.getCollection('users').some(
        (u) => u.id !== user.id && u.email.toLowerCase() === email
      );
      if (duplicate) {
        global.CRMUI.showToast('That email is already used by another user', 'error');
        return;
      }

      const updates = { name, email, title };
      if (password) {
        if (password.length < 6) {
          global.CRMUI.showToast('New password must be at least 6 characters', 'error');
          return;
        }
        updates.password = password;
      }

      currentUser = global.CRMStorage.updateRecord('users', user.id, updates);
      updateUserChrome();
      renderProfileView();
      global.CRMUI.showToast('Profile preferences saved', 'success');
    });
  }

  global.CRMAuth = {
    getCurrentUser,
    hasRole,
    canDeleteRecords,
    canExportReports,
    canManageSystem,
    updateUserChrome,
    applyRolePermissionsToUI,
    renderProfileView,
    logout,
    bindAuthEvents
  };
})(window);
