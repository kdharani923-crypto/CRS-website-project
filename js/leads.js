/**
 * js/leads.js
 * Lead Management: CRUD, search/filter, stage strip, and Qualified Lead -> Customer conversion.
 */

(function (global) {
  const STAGES = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];

  function showFormError(msg) {
    const el = document.getElementById('leadFormError');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function renderLeadStageStrip(leads) {
    const strip = document.getElementById('leadStageStrip');
    if (!strip) return;
    const { formatCurrency, getLeadBadgeClass } = global.CRMUI;

    strip.innerHTML = STAGES.map((stage) => {
      const items = leads.filter((l) => l.status === stage);
      const sum = items.reduce((acc, l) => acc + (Number(l.value) || 0), 0);
      return `
        <div class="stage-card">
          <div class="stage-card-top">
            <span class="badge ${getLeadBadgeClass(stage)}">${stage}</span>
          </div>
          <strong>${items.length}</strong>
          <span class="stage-val">${formatCurrency(sum)} pipeline</span>
        </div>
      `;
    }).join('');
  }

  function renderLeadsTable() {
    const tbody = document.getElementById('leadsTableBody');
    if (!tbody) return;

    const allLeads = global.CRMStorage.getCollection('leads');
    renderLeadStageStrip(allLeads);

    const query = document.getElementById('leadSearchInput')?.value || '';
    const statusFilter = document.getElementById('leadStatusFilter')?.value || 'all';
    const sourceFilter = document.getElementById('leadSourceFilter')?.value || 'all';

    let list = global.CRMStorage.searchRecords('leads', query, ['id', 'name', 'email', 'phone', 'company']);
    if (statusFilter !== 'all') list = list.filter((l) => l.status === statusFilter);
    if (sourceFilter !== 'all') list = list.filter((l) => l.source === sourceFilter);

    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const { escapeHtml, formatDate, formatCurrency, getLeadBadgeClass } = global.CRMUI;
    const canDelete = global.CRMAuth.canDeleteRecords();

    if (list.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="8">
            <div class="empty-state">
              <i class="fa-solid fa-bullseye"></i>
              <h4>No leads found</h4>
              <p>Try clearing your filters or add a new sales lead.</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = list
      .map((lead) => {
        const isConverted = lead.status === 'Converted';
        const isQualified = lead.status === 'Qualified';
        return `
        <tr>
          <td><span class="code-id">${escapeHtml(lead.id)}</span></td>
          <td>
            <div class="cell-primary">${escapeHtml(lead.name)}</div>
            <div class="cell-secondary">${escapeHtml(lead.email)} &bull; ${escapeHtml(lead.phone)}</div>
          </td>
          <td>${escapeHtml(lead.company)}</td>
          <td><span class="badge badge-neutral">${escapeHtml(lead.source)}</span></td>
          <td><strong>${formatCurrency(lead.value)}</strong></td>
          <td><span class="badge ${getLeadBadgeClass(lead.status)}">${escapeHtml(lead.status)}</span></td>
          <td>${formatDate(lead.createdAt)}</td>
          <td class="text-right">
            <div class="row-actions">
              ${
                isQualified
                  ? `<button type="button" class="btn btn-sm btn-success-soft convert-lead-btn" data-id="${escapeHtml(lead.id)}" title="Convert qualified lead to customer">
                      <i class="fa-solid fa-arrow-right-arrow-left"></i> Convert
                    </button>`
                  : isConverted
                  ? `<span class="badge badge-success" title="Already converted to ${escapeHtml(lead.convertedCustomerId || 'Customer')}"><i class="fa-solid fa-check"></i> Customer</span>`
                  : ''
              }
              <button type="button" class="action-icon-btn edit-lead-btn" data-id="${escapeHtml(lead.id)}" title="Edit lead">
                <i class="fa-regular fa-pen-to-square"></i>
              </button>
              ${
                canDelete
                  ? `<button type="button" class="action-icon-btn danger del-lead-btn" data-id="${escapeHtml(lead.id)}" title="Delete lead">
                      <i class="fa-regular fa-trash-can"></i>
                    </button>`
                  : ''
              }
            </div>
          </td>
        </tr>
      `;
      })
      .join('');

    tbody.querySelectorAll('.convert-lead-btn').forEach((btn) => {
      btn.addEventListener('click', () => convertLeadToCustomer(btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('.edit-lead-btn').forEach((btn) => {
      btn.addEventListener('click', () => openLeadModal(btn.getAttribute('data-id')));
    });
    tbody.querySelectorAll('.del-lead-btn').forEach((btn) => {
      btn.addEventListener('click', () => confirmDeleteLead(btn.getAttribute('data-id')));
    });
  }

  function openLeadModal(leadId = null) {
    showFormError('');
    const form = document.getElementById('leadForm');
    form.reset();

    if (leadId) {
      const lead = global.CRMStorage.getRecordById('leads', leadId);
      if (!lead) return;
      document.getElementById('leadModalTitle').textContent = `Edit Lead (${lead.id})`;
      document.getElementById('leadIdInput').value = lead.id;
      document.getElementById('leadNameInput').value = lead.name;
      document.getElementById('leadCompanyInput').value = lead.company;
      document.getElementById('leadEmailInput').value = lead.email;
      document.getElementById('leadPhoneInput').value = lead.phone;
      document.getElementById('leadSourceInput').value = lead.source;
      document.getElementById('leadStatusInput').value = lead.status;
      document.getElementById('leadValueInput').value = lead.value;
      document.getElementById('leadNotesInput').value = lead.notes || '';
    } else {
      document.getElementById('leadModalTitle').textContent = 'Add New Sales Lead';
      document.getElementById('leadIdInput').value = '';
      document.getElementById('leadSourceInput').value = 'Website';
      document.getElementById('leadStatusInput').value = 'New';
      document.getElementById('leadValueInput').value = '5000';
    }

    global.CRMUI.openModal('leadModal');
  }

  function convertLeadToCustomer(leadId) {
    const lead = global.CRMStorage.getRecordById('leads', leadId);
    if (!lead) return;

    // Prevent duplicate conversion
    if (lead.status === 'Converted' || lead.convertedCustomerId) {
      global.CRMUI.showToast('This lead has already been converted to a customer.', 'warning');
      return;
    }

    if (lead.status !== 'Qualified') {
      global.CRMUI.showToast('Only Qualified leads can be converted into customers.', 'warning');
      return;
    }

    // Prevent duplicate customer email
    const existingCustomers = global.CRMStorage.getCollection('customers');
    const existingMatch = existingCustomers.find(
      (c) => c.email.toLowerCase() === lead.email.toLowerCase()
    );
    if (existingMatch) {
      global.CRMUI.showToast(
        `Cannot convert: a customer with email "${lead.email}" already exists (${existingMatch.id}).`,
        'error'
      );
      return;
    }

    global.CRMUI.showConfirm({
      title: 'Convert Qualified Lead',
      message: `Convert "${lead.name}" (${lead.company}, ${global.CRMUI.formatCurrency(lead.value)}) into an Active Customer?`,
      confirmText: 'Convert to Customer',
      confirmClass: 'btn-primary',
      onConfirm: () => {
        const createdCustomer = global.CRMStorage.addRecord('customers', {
          name: lead.name,
          email: lead.email.toLowerCase(),
          phone: lead.phone,
          company: lead.company,
          status: 'Active',
          notes: `Converted from Lead ${lead.id} (${lead.source}, ${global.CRMUI.formatCurrency(lead.value)}). ${lead.notes || ''}`.trim()
        });

        global.CRMStorage.updateRecord('leads', lead.id, {
          status: 'Converted',
          convertedCustomerId: createdCustomer.id,
          convertedAt: new Date().toISOString()
        });

        global.CRMStorage.addRecord('interactions', {
          customerId: createdCustomer.id,
          type: 'Meeting',
          date: new Date().toISOString(),
          description: `Lead ${lead.id} converted to Customer ${createdCustomer.id} (${global.CRMUI.formatCurrency(lead.value)} deal value).`
        });

        global.CRMApp.refreshAllViews();
        global.CRMUI.showToast(
          `Lead converted! "${createdCustomer.name}" added as ${createdCustomer.id}.`,
          'success'
        );
      }
    });
  }

  function confirmDeleteLead(leadId) {
    if (!global.CRMAuth.canDeleteRecords()) {
      global.CRMUI.showToast('Your role does not have permission to delete leads.', 'warning');
      return;
    }
    const lead = global.CRMStorage.getRecordById('leads', leadId);
    if (!lead) return;

    global.CRMUI.showConfirm({
      title: 'Delete Lead',
      message: `Are you sure you want to delete lead "${lead.name}" (${lead.company})?`,
      confirmText: 'Delete Lead',
      onConfirm: () => {
        global.CRMStorage.deleteRecord('leads', leadId);
        global.CRMApp.refreshAllViews();
        global.CRMUI.showToast(`Lead "${lead.name}" deleted.`, 'info');
      }
    });
  }

  function bindLeadEvents() {
    document.getElementById('addLeadBtn').addEventListener('click', () => openLeadModal());

    ['leadSearchInput', 'leadStatusFilter', 'leadSourceFilter'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener(id === 'leadSearchInput' ? 'input' : 'change', renderLeadsTable);
      }
    });

    document.getElementById('leadForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('leadIdInput').value.trim();
      const name = document.getElementById('leadNameInput').value.trim();
      const company = document.getElementById('leadCompanyInput').value.trim();
      const email = document.getElementById('leadEmailInput').value.trim().toLowerCase();
      const phone = document.getElementById('leadPhoneInput').value.trim();
      const source = document.getElementById('leadSourceInput').value;
      const status = document.getElementById('leadStatusInput').value;
      const value = Number(document.getElementById('leadValueInput').value);
      const notes = document.getElementById('leadNotesInput').value.trim();

      if (!name) return showFormError('Lead name is required.');
      if (!company) return showFormError('Company name is required.');
      if (!global.CRMUI.isValidEmail(email)) return showFormError('Please enter a valid email address.');
      if (!global.CRMUI.isValidPhone(phone)) return showFormError('Please enter a valid phone number.');
      if (Number.isNaN(value) || value < 0) return showFormError('Deal value must be 0 or greater.');

      if (id) {
        global.CRMStorage.updateRecord('leads', id, { name, company, email, phone, source, status, value, notes });
        global.CRMUI.showToast(`Lead "${name}" updated.`, 'success');
      } else {
        global.CRMStorage.addRecord('leads', { name, company, email, phone, source, status, value, notes });
        global.CRMUI.showToast(`Lead "${name}" added.`, 'success');
      }

      global.CRMUI.closeModal('leadModal');
      global.CRMApp.refreshAllViews();
    });
  }

  global.CRMLeads = {
    renderLeadsTable,
    openLeadModal,
    bindLeadEvents
  };
})(window);
