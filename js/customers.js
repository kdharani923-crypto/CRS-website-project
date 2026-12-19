/**
 * js/customers.js
 * Customer Management (table, search, filter, sort, pagination, CRUD, duplicate email check)
 * and Customer Detail View (profile, contact & company info, interaction timeline).
 */

(function (global) {
  const PAGE_SIZE = 7;
  let currentPage = 1;
  let activeDetailCustomerId = null;

  function showFormError(msg) {
    const el = document.getElementById('customerFormError');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function getFilteredAndSortedCustomers() {
    const query = document.getElementById('customerSearchInput')?.value || '';
    const status = document.getElementById('customerStatusFilter')?.value || 'all';
    const sortBy = document.getElementById('customerSortSelect')?.value || 'newest';

    let list = global.CRMStorage.searchRecords('customers', query, ['id', 'name', 'email', 'phone', 'company']);

    if (status !== 'all') {
      list = list.filter((c) => c.status === status);
    }

    list.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'name_asc':
          return a.name.localeCompare(b.name);
        case 'name_desc':
          return b.name.localeCompare(a.name);
        case 'company_asc':
          return (a.company || '').localeCompare(b.company || '');
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return list;
  }

  function renderCustomersTable() {
    const tbody = document.getElementById('customersTableBody');
    const paginationEl = document.getElementById('customersPagination');
    if (!tbody || !paginationEl) return;

    const filtered = getFilteredAndSortedCustomers();
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE);
    const { escapeHtml, formatDate } = global.CRMUI;
    const canDelete = global.CRMAuth.canDeleteRecords();

    if (pageItems.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            <div class="empty-state">
              <i class="fa-solid fa-users-slash"></i>
              <h4>No customers found</h4>
              <p>Try adjusting your search/filter criteria or add a new customer.</p>
            </div>
          </td>
        </tr>
      `;
      paginationEl.innerHTML = `<span class="pagination-info">Showing 0 of 0 customers</span>`;
      return;
    }

    tbody.innerHTML = pageItems
      .map(
        (cust) => `
      <tr>
        <td><span class="code-id">${escapeHtml(cust.id)}</span></td>
        <td>
          <div class="cell-primary">${escapeHtml(cust.name)}</div>
          ${cust.notes ? `<div class="cell-secondary">${escapeHtml(cust.notes.slice(0, 48))}${cust.notes.length > 48 ? '...' : ''}</div>` : ''}
        </td>
        <td>
          <div>${escapeHtml(cust.email)}</div>
          <div class="cell-secondary">${escapeHtml(cust.phone)}</div>
        </td>
        <td>${escapeHtml(cust.company)}</td>
        <td>
          <span class="badge ${cust.status === 'Active' ? 'badge-success' : 'badge-neutral'}">
            ${escapeHtml(cust.status)}
          </span>
        </td>
        <td>${formatDate(cust.createdAt)}</td>
        <td class="text-right">
          <div class="row-actions">
            <button type="button" class="action-icon-btn view-cust-btn" data-id="${escapeHtml(cust.id)}" title="View customer details">
              <i class="fa-regular fa-eye"></i>
            </button>
            <button type="button" class="action-icon-btn edit-cust-btn" data-id="${escapeHtml(cust.id)}" title="Edit customer">
              <i class="fa-regular fa-pen-to-square"></i>
            </button>
            ${
              canDelete
                ? `<button type="button" class="action-icon-btn danger delete-cust-btn" data-id="${escapeHtml(cust.id)}" title="Delete customer">
                    <i class="fa-regular fa-trash-can"></i>
                  </button>`
                : ''
            }
          </div>
        </td>
      </tr>
    `
      )
      .join('');

    renderPagination(paginationEl, total, totalPages, startIndex, pageItems.length);

    tbody.querySelectorAll('.view-cust-btn').forEach((btn) => {
      btn.addEventListener('click', () => openCustomerDetail(btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('.edit-cust-btn').forEach((btn) => {
      btn.addEventListener('click', () => openCustomerModal(btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('.delete-cust-btn').forEach((btn) => {
      btn.addEventListener('click', () => confirmDeleteCustomer(btn.getAttribute('data-id')));
    });
  }

  function renderPagination(container, total, totalPages, startIndex, countOnPage) {
    const startDisplay = startIndex + 1;
    const endDisplay = startIndex + countOnPage;

    let pagesHtml = '';
    for (let p = 1; p <= totalPages; p++) {
      pagesHtml += `<button type="button" class="page-btn ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</button>`;
    }

    container.innerHTML = `
      <span class="pagination-info">Showing ${startDisplay}–${endDisplay} of ${total} customer${total === 1 ? '' : 's'}</span>
      <div class="pagination-buttons">
        <button type="button" class="page-btn" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>
          <i class="fa-solid fa-chevron-left"></i>
        </button>
        ${pagesHtml}
        <button type="button" class="page-btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>
          <i class="fa-solid fa-chevron-right"></i>
        </button>
      </div>
    `;

    container.querySelectorAll('.page-btn[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = parseInt(btn.getAttribute('data-page'), 10);
        if (next >= 1 && next <= totalPages) {
          currentPage = next;
          renderCustomersTable();
        }
      });
    });
  }

  function openCustomerModal(customerId = null) {
    showFormError('');
    const form = document.getElementById('customerForm');
    form.reset();

    if (customerId) {
      const cust = global.CRMStorage.getRecordById('customers', customerId);
      if (!cust) return;
      document.getElementById('customerModalTitle').textContent = `Edit Customer (${cust.id})`;
      document.getElementById('custIdInput').value = cust.id;
      document.getElementById('custNameInput').value = cust.name;
      document.getElementById('custCompanyInput').value = cust.company;
      document.getElementById('custEmailInput').value = cust.email;
      document.getElementById('custPhoneInput').value = cust.phone;
      document.getElementById('custStatusInput').value = cust.status;
      document.getElementById('custNotesInput').value = cust.notes || '';
    } else {
      document.getElementById('customerModalTitle').textContent = 'Add New Customer';
      document.getElementById('custIdInput').value = '';
      document.getElementById('custStatusInput').value = 'Active';
    }

    global.CRMUI.openModal('customerModal');
  }

  function confirmDeleteCustomer(customerId) {
    if (!global.CRMAuth.canDeleteRecords()) {
      global.CRMUI.showToast('Your role does not have permission to delete customers.', 'warning');
      return;
    }
    const cust = global.CRMStorage.getRecordById('customers', customerId);
    if (!cust) return;

    const linkedCount = global.CRMStorage.getCollection('interactions').filter(
      (i) => i.customerId === customerId
    ).length;

    const extraMsg = linkedCount > 0 ? ` This will also remove ${linkedCount} linked interaction record(s).` : '';

    global.CRMUI.showConfirm({
      title: 'Delete Customer',
      message: `Are you sure you want to permanently delete "${cust.name}" (${cust.company})?${extraMsg}`,
      confirmText: 'Delete Customer',
      onConfirm: () => {
        global.CRMStorage.deleteRecord('customers', customerId);
        global.CRMApp.refreshAllViews();
        if (activeDetailCustomerId === customerId) {
          activeDetailCustomerId = null;
          global.CRMApp.navigateTo('customers');
        }
        global.CRMUI.showToast(`Customer "${cust.name}" deleted.`, 'info');
      }
    });
  }

  function openCustomerDetail(customerId) {
    const cust = global.CRMStorage.getRecordById('customers', customerId);
    if (!cust) {
      global.CRMUI.showToast('Customer record not found.', 'error');
      return;
    }
    activeDetailCustomerId = customerId;
    global.CRMApp.navigateTo('customer-detail');
    renderCustomerDetail();
  }

  function renderCustomerDetail() {
    if (!activeDetailCustomerId) return;
    const cust = global.CRMStorage.getRecordById('customers', activeDetailCustomerId);
    if (!cust) return;

    const profileEl = document.getElementById('customerDetailProfile');
    const actionsEl = document.getElementById('customerDetailActions');
    const timelineEl = document.getElementById('customerDetailTimeline');
    const { escapeHtml, formatDate, formatDateTime, getInitials, getInteractionBadge } = global.CRMUI;
    const canDelete = global.CRMAuth.canDeleteRecords();

    actionsEl.innerHTML = `
      <button type="button" class="btn btn-secondary btn-sm" id="detailEditCustBtn">
        <i class="fa-regular fa-pen-to-square"></i> Edit Customer
      </button>
      ${
        canDelete
          ? `<button type="button" class="btn btn-outline-danger btn-sm" id="detailDeleteCustBtn">
              <i class="fa-regular fa-trash-can"></i> Delete
            </button>`
          : ''
      }
    `;

    profileEl.innerHTML = `
      <div class="profile-hero">
        <div class="avatar-lg">${escapeHtml(getInitials(cust.name))}</div>
        <div>
          <span class="code-id">${escapeHtml(cust.id)}</span>
          <h2 style="font-size:18px; margin-top:4px;">${escapeHtml(cust.name)}</h2>
          <span class="badge ${cust.status === 'Active' ? 'badge-success' : 'badge-neutral'}" style="margin-top:4px;">
            ${escapeHtml(cust.status)}
          </span>
        </div>
      </div>

      <div class="detail-info-list">
        <div class="detail-info-item">
          <label>Company</label>
          <p><i class="fa-regular fa-building text-muted"></i> ${escapeHtml(cust.company)}</p>
        </div>
        <div class="detail-info-item">
          <label>Email Address</label>
          <p><i class="fa-regular fa-envelope text-muted"></i> ${escapeHtml(cust.email)}</p>
        </div>
        <div class="detail-info-item">
          <label>Phone Number</label>
          <p><i class="fa-solid fa-phone text-muted"></i> ${escapeHtml(cust.phone)}</p>
        </div>
        <div class="detail-info-item">
          <label>Customer Since</label>
          <p><i class="fa-regular fa-calendar text-muted"></i> ${formatDate(cust.createdAt)}</p>
        </div>
        <div class="detail-info-item">
          <label>Account Notes</label>
          <p>${cust.notes ? escapeHtml(cust.notes) : '<span class="text-muted">No notes added.</span>'}</p>
        </div>
      </div>
    `;

    document.getElementById('detailEditCustBtn')?.addEventListener('click', () => openCustomerModal(cust.id));
    document.getElementById('detailDeleteCustBtn')?.addEventListener('click', () => confirmDeleteCustomer(cust.id));

    const interactions = global.CRMStorage.getCollection('interactions')
      .filter((i) => i.customerId === cust.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    if (interactions.length === 0) {
      timelineEl.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-calendar-xmark"></i>
          <h4>No interactions recorded</h4>
          <p>Click "Add Interaction" to log a call, email, or meeting with ${escapeHtml(cust.name)}.</p>
        </div>
      `;
      return;
    }

    timelineEl.innerHTML = interactions
      .map((item) => {
        const badge = getInteractionBadge(item.type);
        return `
        <div class="timeline-item">
          <div class="timeline-icon ${badge.bgClass}">
            <i class="fa-solid ${badge.icon}"></i>
          </div>
          <div class="timeline-content">
            <div class="timeline-header">
              <div class="timeline-title">
                <span class="badge ${badge.badgeClass}">${escapeHtml(item.type)}</span>
                <span class="text-muted">${formatDateTime(item.date)}</span>
              </div>
              <div class="row-actions">
                <button type="button" class="action-icon-btn detail-edit-int" data-id="${escapeHtml(item.id)}" title="Edit interaction">
                  <i class="fa-regular fa-pen-to-square"></i>
                </button>
                ${
                  canDelete
                    ? `<button type="button" class="action-icon-btn danger detail-del-int" data-id="${escapeHtml(item.id)}" title="Delete interaction">
                        <i class="fa-regular fa-trash-can"></i>
                      </button>`
                    : ''
                }
              </div>
            </div>
            <p class="timeline-desc">${escapeHtml(item.description)}</p>
          </div>
        </div>
      `;
      })
      .join('');

    timelineEl.querySelectorAll('.detail-edit-int').forEach((btn) => {
      btn.addEventListener('click', () => global.CRMInteractions.openInteractionModal(btn.getAttribute('data-id')));
    });
    timelineEl.querySelectorAll('.detail-del-int').forEach((btn) => {
      btn.addEventListener('click', () => global.CRMInteractions.confirmDeleteInteraction(btn.getAttribute('data-id')));
    });
  }

  function bindCustomerEvents() {
    document.getElementById('addCustomerBtn').addEventListener('click', () => openCustomerModal());

    ['customerSearchInput', 'customerStatusFilter', 'customerSortSelect'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener(id === 'customerSearchInput' ? 'input' : 'change', () => {
          currentPage = 1;
          renderCustomersTable();
        });
      }
    });

    document.getElementById('backToCustomersBtn').addEventListener('click', () => {
      activeDetailCustomerId = null;
      global.CRMApp.navigateTo('customers');
    });

    document.getElementById('detailAddInteractionBtn').addEventListener('click', () => {
      global.CRMInteractions.openInteractionModal(null, activeDetailCustomerId);
    });

    const detailEmailBtn = document.getElementById('detailSimulateEmailBtn');
    if (detailEmailBtn) {
      detailEmailBtn.addEventListener('click', () => {
        global.CRMInteractions.openEmailModal(activeDetailCustomerId);
      });
    }

    document.getElementById('customerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('custIdInput').value.trim();
      const name = document.getElementById('custNameInput').value.trim();
      const company = document.getElementById('custCompanyInput').value.trim();
      const email = document.getElementById('custEmailInput').value.trim().toLowerCase();
      const phone = document.getElementById('custPhoneInput').value.trim();
      const status = document.getElementById('custStatusInput').value;
      const notes = document.getElementById('custNotesInput').value.trim();

      if (!name) return showFormError('Customer name is required.');
      if (!company) return showFormError('Company name is required.');
      if (!global.CRMUI.isValidEmail(email)) return showFormError('Please enter a valid email address.');
      if (!global.CRMUI.isValidPhone(phone)) return showFormError('Please enter a valid phone number (7–15 digits).');

      // Prevent duplicate customer email addresses
      const existing = global.CRMStorage.getCollection('customers');
      const duplicate = existing.some((c) => c.id !== id && c.email.toLowerCase() === email);
      if (duplicate) {
        return showFormError(`A customer with email "${email}" already exists. Duplicate customer emails are not allowed.`);
      }

      if (id) {
        global.CRMStorage.updateRecord('customers', id, { name, company, email, phone, status, notes });
        global.CRMUI.showToast(`Customer "${name}" updated.`, 'success');
      } else {
        global.CRMStorage.addRecord('customers', { name, company, email, phone, status, notes });
        global.CRMUI.showToast(`Customer "${name}" added.`, 'success');
      }

      global.CRMUI.closeModal('customerModal');
      global.CRMApp.refreshAllViews();
      if (activeDetailCustomerId) renderCustomerDetail();
    });
  }

  global.CRMCustomers = {
    renderCustomersTable,
    openCustomerModal,
    openCustomerDetail,
    renderCustomerDetail,
    bindCustomerEvents
  };
})(window);
