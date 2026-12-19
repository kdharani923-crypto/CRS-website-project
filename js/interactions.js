/**
 * js/interactions.js
 * Interaction / Activity Management: Phone Calls, Emails, Meetings linked to customers.
 */

(function (global) {
  let activeTypeFilter = 'all';

  function showFormError(msg) {
    const el = document.getElementById('interactionFormError');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function populateCustomerSelect(selectedCustomerId = '') {
    const select = document.getElementById('intCustomerInput');
    if (!select) return;
    const customers = [...global.CRMStorage.getCollection('customers')].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const { escapeHtml } = global.CRMUI;

    if (customers.length === 0) {
      select.innerHTML = '<option value="">No customers available — add a customer first</option>';
      return;
    }

    select.innerHTML =
      '<option value="">Select a customer...</option>' +
      customers
        .map(
          (c) =>
            `<option value="${escapeHtml(c.id)}" ${c.id === selectedCustomerId ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.company)})</option>`
        )
        .join('');
  }

  function renderInteractionsTimeline() {
    const container = document.getElementById('interactionsTimeline');
    if (!container) return;

    const query = (document.getElementById('interactionSearchInput')?.value || '').trim().toLowerCase();
    const customers = global.CRMStorage.getCollection('customers');
    const interactions = [...global.CRMStorage.getCollection('interactions')].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    const filtered = interactions.filter((item) => {
      if (activeTypeFilter !== 'all' && item.type !== activeTypeFilter) return false;
      if (!query) return true;
      const cust = customers.find((c) => c.id === item.customerId);
      const custText = cust ? `${cust.name} ${cust.company}`.toLowerCase() : '';
      return (
        item.description.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query) ||
        custText.includes(query)
      );
    });

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-comments"></i>
          <h4>No interactions found</h4>
          <p>Log a call, email, or meeting or change your active filter.</p>
        </div>
      `;
      return;
    }

    const { escapeHtml, formatDateTime, getInteractionBadge } = global.CRMUI;
    const canDelete = global.CRMAuth.canDeleteRecords();

    container.innerHTML = filtered
      .map((item) => {
        const cust = customers.find((c) => c.id === item.customerId);
        const custLabel = cust ? `${cust.name} (${cust.company})` : 'Unknown Customer';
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
                <strong class="recent-activity-customer" data-cust-id="${escapeHtml(item.customerId)}">${escapeHtml(custLabel)}</strong>
                <span class="text-muted">${formatDateTime(item.date)}</span>
              </div>
              <div class="row-actions">
                <button type="button" class="action-icon-btn edit-int-btn" data-id="${escapeHtml(item.id)}" title="Edit interaction">
                  <i class="fa-regular fa-pen-to-square"></i>
                </button>
                ${
                  canDelete
                    ? `<button type="button" class="action-icon-btn danger del-int-btn" data-id="${escapeHtml(item.id)}" title="Delete interaction">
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

    container.querySelectorAll('.recent-activity-customer').forEach((el) => {
      el.addEventListener('click', () => {
        global.CRMCustomers.openCustomerDetail(el.getAttribute('data-cust-id'));
      });
    });

    container.querySelectorAll('.edit-int-btn').forEach((btn) => {
      btn.addEventListener('click', () => openInteractionModal(btn.getAttribute('data-id')));
    });

    container.querySelectorAll('.del-int-btn').forEach((btn) => {
      btn.addEventListener('click', () => confirmDeleteInteraction(btn.getAttribute('data-id')));
    });
  }

  function openInteractionModal(interactionId = null, preselectedCustomerId = '') {
    showFormError('');
    const customers = global.CRMStorage.getCollection('customers');
    if (customers.length === 0 && !interactionId) {
      global.CRMUI.showToast('Please add a customer before logging an interaction.', 'warning');
      return;
    }

    const form = document.getElementById('interactionForm');
    form.reset();

    if (interactionId) {
      const item = global.CRMStorage.getRecordById('interactions', interactionId);
      if (!item) return;
      document.getElementById('interactionModalTitle').textContent = `Edit Interaction (${item.id})`;
      document.getElementById('intIdInput').value = item.id;
      populateCustomerSelect(item.customerId);
      document.getElementById('intTypeInput').value = item.type;
      document.getElementById('intDateInput').value = global.CRMUI.toDateTimeLocalValue(item.date);
      document.getElementById('intDescInput').value = item.description;
    } else {
      document.getElementById('interactionModalTitle').textContent = 'Log Customer Interaction';
      document.getElementById('intIdInput').value = '';
      populateCustomerSelect(preselectedCustomerId);
      document.getElementById('intTypeInput').value = 'Call';
      document.getElementById('intDateInput').value = global.CRMUI.toDateTimeLocalValue();
    }

    global.CRMUI.openModal('interactionModal');
  }

  function confirmDeleteInteraction(interactionId) {
    if (!global.CRMAuth.canDeleteRecords()) {
      global.CRMUI.showToast('Your role does not have permission to delete interactions.', 'warning');
      return;
    }
    const item = global.CRMStorage.getRecordById('interactions', interactionId);
    if (!item) return;

    global.CRMUI.showConfirm({
      title: 'Delete Interaction',
      message: `Delete this ${item.type} interaction logged for ${global.CRMUI.formatDateTime(item.date)}?`,
      confirmText: 'Delete Interaction',
      onConfirm: () => {
        global.CRMStorage.deleteRecord('interactions', interactionId);
        global.CRMApp.refreshAllViews();
        global.CRMCustomers.renderCustomerDetail();
        global.CRMUI.showToast('Interaction deleted.', 'info');
      }
    });
  }

  function showEmailError(msg) {
    const el = document.getElementById('emailFormError');
    if (!el) return;
    if (!msg) {
      el.classList.add('hidden');
      el.textContent = '';
    } else {
      el.classList.remove('hidden');
      el.textContent = msg;
    }
  }

  function populateEmailCustomerSelect(selectedCustomerId = '') {
    const select = document.getElementById('emailCustomerInput');
    const toInput = document.getElementById('emailToInput');
    if (!select) return;
    const customers = [...global.CRMStorage.getCollection('customers')].sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    const { escapeHtml } = global.CRMUI;

    select.innerHTML =
      '<option value="">Select a customer...</option>' +
      customers
        .map(
          (c) =>
            `<option value="${escapeHtml(c.id)}" ${c.id === selectedCustomerId ? 'selected' : ''}>${escapeHtml(c.name)} (${escapeHtml(c.company)})</option>`
        )
        .join('');

    const matched = customers.find((c) => c.id === selectedCustomerId);
    if (toInput) toInput.value = matched ? matched.email : '';
  }

  function openEmailModal(preselectedCustomerId = '') {
    showEmailError('');
    const customers = global.CRMStorage.getCollection('customers');
    if (customers.length === 0) {
      global.CRMUI.showToast('Please add a customer before simulating an email.', 'warning');
      return;
    }
    const form = document.getElementById('emailForm');
    form.reset();
    populateEmailCustomerSelect(preselectedCustomerId);
    global.CRMUI.openModal('emailModal');
  }

  function bindInteractionEvents() {
    document.getElementById('addInteractionBtn').addEventListener('click', () => openInteractionModal());
    const openEmailBtn = document.getElementById('openEmailSimBtn');
    if (openEmailBtn) {
      openEmailBtn.addEventListener('click', () => openEmailModal());
    }

    const emailCustSelect = document.getElementById('emailCustomerInput');
    if (emailCustSelect) {
      emailCustSelect.addEventListener('change', () => {
        const cust = global.CRMStorage.getRecordById('customers', emailCustSelect.value);
        document.getElementById('emailToInput').value = cust ? cust.email : '';
      });
    }

    const emailForm = document.getElementById('emailForm');
    if (emailForm) {
      emailForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const customerId = document.getElementById('emailCustomerInput').value;
        const subject = document.getElementById('emailSubjectInput').value.trim();
        const body = document.getElementById('emailBodyInput').value.trim();
        const cust = global.CRMStorage.getRecordById('customers', customerId);

        if (!cust) return showEmailError('Please select a recipient customer.');
        if (!subject) return showEmailError('Please enter an email subject.');
        if (!body) return showEmailError('Please enter an email message.');

        const preview = body.length > 240 ? `${body.slice(0, 240)}...` : body;
        global.CRMStorage.addRecord('interactions', {
          customerId: cust.id,
          type: 'Email',
          date: new Date().toISOString(),
          description: `[Simulated Email] To: ${cust.email} | Subject: "${subject}" — ${preview}`
        });

        global.CRMUI.closeModal('emailModal');
        global.CRMApp.refreshAllViews();
        global.CRMCustomers.renderCustomerDetail();
        global.CRMUI.showToast(`Simulated email sent to ${cust.name} and logged.`, 'success');
      });
    }

    document.getElementById('interactionSearchInput').addEventListener('input', renderInteractionsTimeline);

    document.querySelectorAll('#interactionTypePills .pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('#interactionTypePills .pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        activeTypeFilter = pill.getAttribute('data-type');
        renderInteractionsTimeline();
      });
    });

    document.getElementById('interactionForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('intIdInput').value.trim();
      const customerId = document.getElementById('intCustomerInput').value;
      const type = document.getElementById('intTypeInput').value;
      const dateRaw = document.getElementById('intDateInput').value;
      const description = document.getElementById('intDescInput').value.trim();

      if (!customerId) return showFormError('Please select a customer.');
      if (!dateRaw) return showFormError('Please provide an interaction date and time.');
      if (!description) return showFormError('Please enter a description or summary.');

      const isoDate = new Date(dateRaw).toISOString();

      if (id) {
        global.CRMStorage.updateRecord('interactions', id, { customerId, type, date: isoDate, description });
        global.CRMUI.showToast('Interaction updated.', 'success');
      } else {
        global.CRMStorage.addRecord('interactions', { customerId, type, date: isoDate, description });
        global.CRMUI.showToast(`${type} logged successfully.`, 'success');
      }

      global.CRMUI.closeModal('interactionModal');
      global.CRMApp.refreshAllViews();
      global.CRMCustomers.renderCustomerDetail();
    });
  }

  global.CRMInteractions = {
    renderInteractionsTimeline,
    openInteractionModal,
    openEmailModal,
    confirmDeleteInteraction,
    bindInteractionEvents
  };
})(window);
