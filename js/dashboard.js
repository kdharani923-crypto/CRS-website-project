/**
 * js/dashboard.js
 * Dashboard metrics, Chart.js visualizations, activity summary, and recent customer activities.
 */

(function (global) {
  let growthChartInstance = null;
  let leadChartInstance = null;

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    return {
      text: isDark ? '#CBD5E1' : '#4B5563',
      grid: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(107, 114, 128, 0.14)',
      surface: isDark ? '#1E293B' : '#FFFFFF'
    };
  }

  function renderDashboard() {
    const customers = global.CRMStorage.getCollection('customers');
    const leads = global.CRMStorage.getCollection('leads');
    const interactions = global.CRMStorage.getCollection('interactions');

    const totalCustomers = customers.length;
    const activeCustomers = customers.filter((c) => c.status === 'Active').length;
    const inactiveCustomers = customers.filter((c) => c.status === 'Inactive').length;
    const totalLeads = leads.length;
    const convertedLeads = leads.filter((l) => l.status === 'Converted').length;
    const totalInteractions = interactions.length;

    const conversionRate = totalLeads > 0 ? Math.round((convertedLeads / totalLeads) * 100) : 0;

    renderKpis({
      totalCustomers,
      activeCustomers,
      inactiveCustomers,
      totalLeads,
      convertedLeads,
      totalInteractions,
      conversionRate
    });

    renderCustomerGrowthChart(customers);
    renderLeadStatusChart(leads);
    renderActivitySummary(interactions);
    renderRecentActivities(interactions, customers);
  }

  function renderKpis(stats) {
    const container = document.getElementById('dashboardKpis');
    if (!container) return;

    const cards = [
      {
        label: 'Total Customers',
        value: stats.totalCustomers,
        foot: 'All stored accounts',
        icon: 'fa-users',
        bg: 'var(--primary-soft)',
        color: 'var(--primary)'
      },
      {
        label: 'Active Customers',
        value: stats.activeCustomers,
        foot: `${stats.totalCustomers ? Math.round((stats.activeCustomers / stats.totalCustomers) * 100) : 0}% of total`,
        icon: 'fa-user-check',
        bg: 'var(--success-soft)',
        color: 'var(--success)'
      },
      {
        label: 'Inactive Customers',
        value: stats.inactiveCustomers,
        foot: 'Require re-engagement',
        icon: 'fa-user-clock',
        bg: 'var(--warning-soft)',
        color: 'var(--warning)'
      },
      {
        label: 'Total Leads',
        value: stats.totalLeads,
        foot: 'Active & historical',
        icon: 'fa-bullseye',
        bg: 'var(--info-soft)',
        color: 'var(--info)'
      },
      {
        label: 'Converted Leads',
        value: stats.convertedLeads,
        foot: `${stats.conversionRate}% conversion rate`,
        icon: 'fa-trophy',
        bg: 'var(--success-soft)',
        color: 'var(--success)'
      },
      {
        label: 'Total Interactions',
        value: stats.totalInteractions,
        foot: 'Calls, emails & meetings',
        icon: 'fa-comments',
        bg: 'var(--primary-soft)',
        color: 'var(--primary)'
      }
    ];

    container.innerHTML = cards
      .map(
        (c) => `
      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">${c.label}</span>
          <div class="kpi-icon" style="background:${c.bg}; color:${c.color};">
            <i class="fa-solid ${c.icon}"></i>
          </div>
        </div>
        <div class="kpi-value">${c.value}</div>
        <div class="kpi-foot">${c.foot}</div>
      </div>
    `
      )
      .join('');
  }

  function renderCustomerGrowthChart(customers) {
    const canvas = document.getElementById('customerGrowthChart');
    if (!canvas || typeof Chart === 'undefined') return;

    // Build last 6 calendar months dynamically from stored createdAt dates
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        count: 0
      });
    }

    customers.forEach((cust) => {
      const d = new Date(cust.createdAt);
      if (Number.isNaN(d.getTime())) return;
      const bucket = months.find((m) => m.year === d.getFullYear() && m.month === d.getMonth());
      if (bucket) bucket.count += 1;
    });

    const colors = getThemeColors();
    if (growthChartInstance) growthChartInstance.destroy();

    growthChartInstance = new Chart(canvas, {
      type: 'line',
      data: {
        labels: months.map((m) => m.label),
        datasets: [
          {
            label: 'New Customers',
            data: months.map((m) => m.count),
            borderColor: '#4F46E5',
            backgroundColor: 'rgba(79, 70, 229, 0.14)',
            borderWidth: 2.5,
            tension: 0.32,
            fill: true,
            pointBackgroundColor: '#4F46E5',
            pointRadius: 4,
            pointHoverRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            ticks: { color: colors.text },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              precision: 0,
              color: colors.text
            },
            grid: { color: colors.grid }
          }
        }
      }
    });
  }

  function renderLeadStatusChart(leads) {
    const canvas = document.getElementById('leadStatusChart');
    const badge = document.getElementById('leadTotalBadge');
    if (badge) badge.textContent = `${leads.length} Lead${leads.length === 1 ? '' : 's'}`;
    if (!canvas || typeof Chart === 'undefined') return;

    const stages = ['New', 'Contacted', 'Qualified', 'Converted', 'Lost'];
    const counts = stages.map((st) => leads.filter((l) => l.status === st).length);
    const colors = getThemeColors();

    if (leadChartInstance) leadChartInstance.destroy();

    leadChartInstance = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: stages,
        datasets: [
          {
            data: counts,
            backgroundColor: ['#0284C7', '#F59E0B', '#4F46E5', '#16A34A', '#DC2626'],
            borderColor: colors.surface,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: colors.text,
              padding: 14,
              usePointStyle: true,
              boxWidth: 8
            }
          }
        }
      }
    });
  }

  function renderActivitySummary(interactions) {
    const container = document.getElementById('activitySummaryContainer');
    if (!container) return;

    const calls = interactions.filter((i) => i.type === 'Call').length;
    const emails = interactions.filter((i) => i.type === 'Email').length;
    const meetings = interactions.filter((i) => i.type === 'Meeting').length;

    const rows = [
      {
        title: 'Phone Calls',
        subtitle: 'Direct voice follow-ups & check-ins',
        count: calls,
        icon: 'fa-phone',
        bg: 'var(--primary-soft)',
        color: 'var(--primary)'
      },
      {
        title: 'Emails Sent / Received',
        subtitle: 'Proposals, onboarding & support threads',
        count: emails,
        icon: 'fa-envelope',
        bg: 'var(--info-soft)',
        color: 'var(--info)'
      },
      {
        title: 'Meetings & Demos',
        subtitle: 'Reviews, workshops & executive calls',
        count: meetings,
        icon: 'fa-handshake',
        bg: 'var(--success-soft)',
        color: 'var(--success)'
      }
    ];

    container.innerHTML = rows
      .map(
        (r) => `
      <div class="activity-summary-item">
        <div class="activity-summary-icon" style="background:${r.bg}; color:${r.color};">
          <i class="fa-solid ${r.icon}"></i>
        </div>
        <div class="activity-summary-meta">
          <strong>${r.title}</strong>
          <span>${r.subtitle}</span>
        </div>
        <div class="activity-summary-count">${r.count}</div>
      </div>
    `
      )
      .join('');
  }

  function renderRecentActivities(interactions, customers) {
    const container = document.getElementById('recentActivitiesList');
    if (!container) return;

    const { escapeHtml, formatDateTime, getInteractionBadge } = global.CRMUI;
    const sorted = [...interactions]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    if (sorted.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-comments"></i>
          <h4>No activities logged yet</h4>
          <p>Log a phone call, email, or meeting to track customer engagement.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = sorted
      .map((item) => {
        const cust = customers.find((c) => c.id === item.customerId);
        const custName = cust ? cust.name : 'Unknown Customer';
        const badge = getInteractionBadge(item.type);
        return `
        <div class="recent-activity-row">
          <div class="timeline-icon ${badge.bgClass}">
            <i class="fa-solid ${badge.icon}"></i>
          </div>
          <div class="recent-activity-body">
            <div class="recent-activity-top">
              <span class="recent-activity-customer" data-cust-id="${escapeHtml(item.customerId)}">
                ${escapeHtml(custName)}
              </span>
              <span class="recent-activity-date">${formatDateTime(item.date)}</span>
            </div>
            <p class="recent-activity-desc">${escapeHtml(item.description)}</p>
          </div>
        </div>
      `;
      })
      .join('');

    container.querySelectorAll('.recent-activity-customer').forEach((el) => {
      el.addEventListener('click', () => {
        const cid = el.getAttribute('data-cust-id');
        if (cid && global.CRMCustomers) {
          global.CRMCustomers.openCustomerDetail(cid);
        }
      });
    });
  }

  function bindDashboardEvents() {
    const btn = document.getElementById('dashAddInteractionBtn');
    if (btn) {
      btn.addEventListener('click', () => {
        global.CRMInteractions.openInteractionModal();
      });
    }
  }

  global.CRMDashboard = {
    renderDashboard,
    bindDashboardEvents
  };
})(window);
