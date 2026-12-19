/**
 * js/reports.js
 * Reporting engine: 5 report views, date filtering, CSV exports, and print-friendly layout.
 */

(function (global) {
  let activeReport = 'customer-summary';

  function getDateRange() {
    const startVal = document.getElementById('reportStartDate')?.value;
    const endVal = document.getElementById('reportEndDate')?.value;
    const start = startVal ? new Date(`${startVal}T00:00:00`) : null;
    const end = endVal ? new Date(`${endVal}T23:59:59.999`) : null;
    return { start, end, startVal, endVal };
  }

  function filterByDate(records, dateField = 'createdAt') {
    const { start, end } = getDateRange();
    return records.filter((rec) => {
      const d = new Date(rec[dateField]);
      if (Number.isNaN(d.getTime())) return false;
      if (start && d < start) return false;
      if (end && d > end) return false;
      return true;
    });
  }

  function updatePrintMeta(title) {
    const meta = document.getElementById('printMetaText');
    if (!meta) return;
    const { startVal, endVal } = getDateRange();
    const rangeText =
      startVal || endVal
        ? `Date Range: ${startVal || 'Beginning'} to ${endVal || 'Present'}`
        : 'Date Range: All Time';
    meta.textContent = `${title} | ${rangeText} | Printed ${new Date().toLocaleString()}`;
  }

  function renderReports() {
    const container = document.getElementById('reportOutputContainer');
    if (!container) return;

    const customers = filterByDate(global.CRMStorage.getCollection('customers'), 'createdAt');
    const leads = filterByDate(global.CRMStorage.getCollection('leads'), 'createdAt');
    const interactions = filterByDate(global.CRMStorage.getCollection('interactions'), 'date');

    switch (activeReport) {
      case 'active-inactive':
        updatePrintMeta('Active & Inactive Customer Report');
        container.innerHTML = buildActiveInactiveReport(customers);
        break;
      case 'lead-status':
        updatePrintMeta('Lead Status Report');
        container.innerHTML = buildLeadStatusReport(leads);
        break;
      case 'converted-leads':
        updatePrintMeta('Converted Lead Report');
        container.innerHTML = buildConvertedLeadReport(leads);
        break;
      case 'activity-report':
        updatePrintMeta('Customer Activity Report');
        container.innerHTML = buildActivityReport(interactions);
        break;
      case 'customer-summary':
      default:
        updatePrintMeta('Customer Summary Report');
        container.innerHTML = buildCustomerSummaryReport(customers, interactions);
        break;
    }
  }

  function buildCustomerSummaryReport(customers, interactions) {
    const { escapeHtml, formatDate } = global.CRMUI;
    const activeCount = customers.filter((c) => c.status === 'Active').length;
    const inactiveCount = customers.filter((c) => c.status === 'Inactive').length;
    const companies = new Set(customers.map((c) => c.company).filter(Boolean)).size;

    const rows = customers
      .map((c) => {
        const touchCount = interactions.filter((i) => i.customerId === c.id).length;
        return `
        <tr>
          <td><span class="code-id">${escapeHtml(c.id)}</span></td>
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td>${escapeHtml(c.company)}</td>
          <td>${escapeHtml(c.email)}</td>
          <td><span class="badge ${c.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(c.status)}</span></td>
          <td>${touchCount}</td>
          <td>${formatDate(c.createdAt)}</td>
        </tr>
      `;
      })
      .join('');

    return `
      <div class="card-header">
        <div>
          <h3>Customer Summary Report</h3>
          <p class="card-subtitle">Comprehensive overview of stored customer accounts and engagement volume</p>
        </div>
      </div>
      <div class="report-summary-strip">
        <div class="report-stat-box"><span>Total Customers</span><strong>${customers.length}</strong></div>
        <div class="report-stat-box"><span>Active Accounts</span><strong class="text-success">${activeCount}</strong></div>
        <div class="report-stat-box"><span>Inactive Accounts</span><strong class="text-warning">${inactiveCount}</strong></div>
        <div class="report-stat-box"><span>Unique Companies</span><strong>${companies}</strong></div>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer Name</th>
              <th>Company</th>
              <th>Email</th>
              <th>Status</th>
              <th>Interactions</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="7" class="text-muted">No customer records match the selected date range.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function buildActiveInactiveReport(customers) {
    const { escapeHtml, formatDate } = global.CRMUI;
    const active = customers.filter((c) => c.status === 'Active');
    const inactive = customers.filter((c) => c.status === 'Inactive');
    const activePct = customers.length ? Math.round((active.length / customers.length) * 100) : 0;

    const renderGroupRows = (list) =>
      list
        .map(
          (c) => `
        <tr>
          <td><span class="code-id">${escapeHtml(c.id)}</span></td>
          <td><strong>${escapeHtml(c.name)}</strong></td>
          <td>${escapeHtml(c.company)}</td>
          <td>${escapeHtml(c.phone)}</td>
          <td><span class="badge ${c.status === 'Active' ? 'badge-success' : 'badge-neutral'}">${escapeHtml(c.status)}</span></td>
          <td>${formatDate(c.createdAt)}</td>
        </tr>
      `
        )
        .join('');

    return `
      <div class="card-header">
        <div>
          <h3>Active vs Inactive Customer Report</h3>
          <p class="card-subtitle">Retention breakdown highlighting active accounts vs dormant customers</p>
        </div>
      </div>
      <div class="report-summary-strip">
        <div class="report-stat-box"><span>Active Customers</span><strong class="text-success">${active.length}</strong></div>
        <div class="report-stat-box"><span>Inactive Customers</span><strong class="text-warning">${inactive.length}</strong></div>
        <div class="report-stat-box"><span>Active Retention Share</span><strong>${activePct}%</strong></div>
      </div>
      <h4 style="margin: 12px 0 8px;">Active Customers (${active.length})</h4>
      <div class="table-responsive mb-16">
        <table class="data-table compact-table">
          <thead><tr><th>ID</th><th>Name</th><th>Company</th><th>Phone</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>${renderGroupRows(active) || '<tr><td colspan="6" class="text-muted">No active customers in range.</td></tr>'}</tbody>
        </table>
      </div>
      <h4 style="margin: 16px 0 8px;">Inactive Customers (${inactive.length})</h4>
      <div class="table-responsive">
        <table class="data-table compact-table">
          <thead><tr><th>ID</th><th>Name</th><th>Company</th><th>Phone</th><th>Status</th><th>Created</th></tr></thead>
          <tbody>${renderGroupRows(inactive) || '<tr><td colspan="6" class="text-muted">No inactive customers in range.</td></tr>'}</tbody>
        </table>
      </div>
    `;
  }

  function buildLeadStatusReport(leads) {
    const { escapeHtml, formatCurrency, getLeadBadgeClass } = global.CRMUI;
    const stages = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
    const totalValue = leads.reduce((sum, l) => sum + (Number(l.value) || 0), 0);

    const rows = stages
      .map((stage) => {
        const items = leads.filter((l) => l.status === stage);
        const val = items.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
        const share = leads.length ? Math.round((items.length / leads.length) * 100) : 0;
        return `
        <tr>
          <td><span class="badge ${getLeadBadgeClass(stage)}">${escapeHtml(stage)}</span></td>
          <td><strong>${items.length}</strong></td>
          <td>${share}%</td>
          <td><strong>${formatCurrency(val)}</strong></td>
        </tr>
      `;
      })
      .join('');

    return `
      <div class="card-header">
        <div>
          <h3>Lead Status Report</h3>
          <p class="card-subtitle">Pipeline volume and projected deal value across all lead stages</p>
        </div>
      </div>
      <div class="report-summary-strip">
        <div class="report-stat-box"><span>Total Leads</span><strong>${leads.length}</strong></div>
        <div class="report-stat-box"><span>Total Pipeline Value</span><strong>${formatCurrency(totalValue)}</strong></div>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Lead Count</th>
              <th>Share of Leads</th>
              <th>Total Deal Value</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function buildConvertedLeadReport(leads) {
    const { escapeHtml, formatCurrency, formatDate } = global.CRMUI;
    const converted = leads.filter((l) => l.status === 'Converted');
    const convertedValue = converted.reduce((sum, l) => sum + (Number(l.value) || 0), 0);
    const rate = leads.length ? Math.round((converted.length / leads.length) * 100) : 0;

    const rows = converted
      .map(
        (l) => `
      <tr>
        <td><span class="code-id">${escapeHtml(l.id)}</span></td>
        <td><strong>${escapeHtml(l.name)}</strong></td>
        <td>${escapeHtml(l.company)}</td>
        <td>${escapeHtml(l.source)}</td>
        <td><strong>${formatCurrency(l.value)}</strong></td>
        <td>${l.convertedCustomerId ? `<span class="code-id">${escapeHtml(l.convertedCustomerId)}</span>` : '—'}</td>
        <td>${formatDate(l.convertedAt || l.createdAt)}</td>
      </tr>
    `
      )
      .join('');

    return `
      <div class="card-header">
        <div>
          <h3>Converted Lead Report</h3>
          <p class="card-subtitle">Won leads successfully converted into active customers</p>
        </div>
      </div>
      <div class="report-summary-strip">
        <div class="report-stat-box"><span>Converted Leads</span><strong class="text-success">${converted.length}</strong></div>
        <div class="report-stat-box"><span>Conversion Rate</span><strong>${rate}%</strong></div>
        <div class="report-stat-box"><span>Won Deal Value</span><strong>${formatCurrency(convertedValue)}</strong></div>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Lead ID</th>
              <th>Lead Name</th>
              <th>Company</th>
              <th>Source</th>
              <th>Deal Value</th>
              <th>Customer ID</th>
              <th>Converted Date</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="7" class="text-muted">No converted leads in selected date range.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function buildActivityReport(interactions) {
    const { escapeHtml, formatDateTime, getInteractionBadge } = global.CRMUI;
    const customers = global.CRMStorage.getCollection('customers');
    const calls = interactions.filter((i) => i.type === 'Call').length;
    const emails = interactions.filter((i) => i.type === 'Email').length;
    const meetings = interactions.filter((i) => i.type === 'Meeting').length;

    const sorted = [...interactions].sort((a, b) => new Date(b.date) - new Date(a.date));

    const rows = sorted
      .map((item) => {
        const cust = customers.find((c) => c.id === item.customerId);
        const badge = getInteractionBadge(item.type);
        return `
        <tr>
          <td><span class="code-id">${escapeHtml(item.id)}</span></td>
          <td><span class="badge ${badge.badgeClass}">${escapeHtml(item.type)}</span></td>
          <td><strong>${escapeHtml(cust ? cust.name : 'Unknown')}</strong></td>
          <td>${formatDateTime(item.date)}</td>
          <td>${escapeHtml(item.description)}</td>
        </tr>
      `;
      })
      .join('');

    return `
      <div class="card-header">
        <div>
          <h3>Customer Activity Report</h3>
          <p class="card-subtitle">Audit log of all recorded phone calls, emails, and meetings</p>
        </div>
      </div>
      <div class="report-summary-strip">
        <div class="report-stat-box"><span>Total Activities</span><strong>${interactions.length}</strong></div>
        <div class="report-stat-box"><span>Phone Calls</span><strong>${calls}</strong></div>
        <div class="report-stat-box"><span>Emails</span><strong>${emails}</strong></div>
        <div class="report-stat-box"><span>Meetings</span><strong>${meetings}</strong></div>
      </div>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Type</th>
              <th>Customer</th>
              <th>Date &amp; Time</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="5" class="text-muted">No activities match the selected date range.</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function exportCustomersCsv() {
    if (!global.CRMAuth.canExportReports()) {
      global.CRMUI.showToast('CSV export is available to Admin and Manager roles.', 'warning');
      return;
    }
    const customers = filterByDate(global.CRMStorage.getCollection('customers'), 'createdAt');
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Status', 'Notes', 'Created At'];
    const rows = customers.map((c) => [
      c.id,
      c.name,
      c.email,
      c.phone,
      c.company,
      c.status,
      c.notes || '',
      c.createdAt
    ]);
    global.CRMUI.downloadCSV('alcott-crm-customers.csv', headers, rows);
    global.CRMUI.showToast(`Exported ${customers.length} customer record(s) to CSV.`, 'success');
  }

  function exportLeadsCsv() {
    if (!global.CRMAuth.canExportReports()) {
      global.CRMUI.showToast('CSV export is available to Admin and Manager roles.', 'warning');
      return;
    }
    const leads = filterByDate(global.CRMStorage.getCollection('leads'), 'createdAt');
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Company', 'Source', 'Status', 'Value', 'Notes', 'Created At'];
    const rows = leads.map((l) => [
      l.id,
      l.name,
      l.email,
      l.phone,
      l.company,
      l.source,
      l.status,
      l.value,
      l.notes || '',
      l.createdAt
    ]);
    global.CRMUI.downloadCSV('alcott-crm-leads.csv', headers, rows);
    global.CRMUI.showToast(`Exported ${leads.length} lead record(s) to CSV.`, 'success');
  }

  function bindReportEvents() {
    document.querySelectorAll('#reportTabs .report-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('#reportTabs .report-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        activeReport = tab.getAttribute('data-report');
        renderReports();
      });
    });

    document.getElementById('reportStartDate').addEventListener('change', renderReports);
    document.getElementById('reportEndDate').addEventListener('change', renderReports);

    document.getElementById('reportResetDateBtn').addEventListener('click', () => {
      document.getElementById('reportStartDate').value = '';
      document.getElementById('reportEndDate').value = '';
      renderReports();
    });

    document.getElementById('exportCustomersCsvBtn').addEventListener('click', exportCustomersCsv);
    document.getElementById('exportLeadsCsvBtn').addEventListener('click', exportLeadsCsv);
    document.getElementById('printReportBtn').addEventListener('click', () => window.print());
  }

  global.CRMReports = {
    renderReports,
    bindReportEvents
  };
})(window);
