/**
 * js/app.js
 * Main application bootstrap, view router, sidebar & mobile navigation, and global search.
 */

(function (global) {
  const VIEW_META = {
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Real-time overview of customers, leads, and engagement'
    },
    customers: {
      title: 'Customers',
      subtitle: 'Manage customer accounts, contacts, and statuses'
    },
    'customer-detail': {
      title: 'Customer Profile',
      subtitle: 'Detailed account information and interaction history'
    },
    interactions: {
      title: 'Interactions & Activities',
      subtitle: 'Chronological timeline of calls, emails, and meetings'
    },
    leads: {
      title: 'Sales Leads',
      subtitle: 'Track pipeline opportunities and convert qualified leads'
    },
    reports: {
      title: 'Reports & Exports',
      subtitle: 'Filterable business summaries, CSV exports, and print layouts'
    },
    profile: {
      title: 'Profile & Team',
      subtitle: 'Account preferences, simulated role matrix, and user directory'
    },
    settings: {
      title: 'Settings',
      subtitle: 'Theme preferences, system information, and local storage controls'
    }
  };

  let currentView = 'dashboard';

  function updateSidebarCounts() {
    document.getElementById('navCustomerCount').textContent =
      global.CRMStorage.getCollection('customers').length;
    document.getElementById('navLeadCount').textContent =
      global.CRMStorage.getCollection('leads').length;
    document.getElementById('navInteractionCount').textContent =
      global.CRMStorage.getCollection('interactions').length;
  }

  function closeMobileSidebar() {
    document.getElementById('sidebar').classList.remove('mobile-open');
    document.getElementById('sidebarOverlay').classList.remove('active');
  }

  function navigateTo(viewName) {
    if (!VIEW_META[viewName]) viewName = 'dashboard';
    currentView = viewName;

    document.querySelectorAll('.view-section').forEach((sec) => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });

    const activeNavKey = viewName === 'customer-detail' ? 'customers' : viewName;
    document.querySelectorAll('.sidebar-nav .nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-view') === activeNavKey);
    });

    const meta = VIEW_META[viewName];
    document.getElementById('pageTitle').textContent = meta.title;
    document.getElementById('pageSubtitle').textContent = meta.subtitle;

    closeMobileSidebar();
    renderActiveView();
  }

  function renderActiveView() {
    switch (currentView) {
      case 'dashboard':
        global.CRMDashboard.renderDashboard();
        break;
      case 'customers':
        global.CRMCustomers.renderCustomersTable();
        break;
      case 'customer-detail':
        global.CRMCustomers.renderCustomerDetail();
        break;
      case 'interactions':
        global.CRMInteractions.renderInteractionsTimeline();
        break;
      case 'leads':
        global.CRMLeads.renderLeadsTable();
        break;
      case 'reports':
        global.CRMReports.renderReports();
        break;
      case 'profile':
        global.CRMAuth.renderProfileView();
        break;
      case 'settings':
        global.CRMSettings.renderSettings();
        break;
    }
  }

  function refreshAllViews() {
    updateSidebarCounts();
    global.CRMDashboard.renderDashboard();
    global.CRMCustomers.renderCustomersTable();
    global.CRMInteractions.renderInteractionsTimeline();
    global.CRMLeads.renderLeadsTable();
    global.CRMReports.renderReports();
    if (currentView === 'customer-detail') global.CRMCustomers.renderCustomerDetail();
    if (currentView === 'settings') global.CRMSettings.renderSettings();
    if (currentView === 'profile') global.CRMAuth.renderProfileView();
  }

  function enterApp() {
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('appShell').classList.remove('hidden');
    global.CRMAuth.updateUserChrome();
    updateSidebarCounts();
    navigateTo('dashboard');
  }

  function bindNavigationEvents() {
    // Sidebar nav items
    document.querySelectorAll('.sidebar-nav .nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.getAttribute('data-view'));
      });
    });

    // Quick internal navigation triggers (e.g. "View All" or "Edit Profile")
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateTo(btn.getAttribute('data-nav'));
      });
    });

    document.getElementById('topbarProfileBtn').addEventListener('click', () => {
      navigateTo('profile');
    });

    // Desktop sidebar collapse
    document.getElementById('sidebarCollapseBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('collapsed');
    });

    // Mobile hamburger drawer
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('sidebar').classList.add('mobile-open');
      document.getElementById('sidebarOverlay').classList.add('active');
    });

    document.getElementById('sidebarOverlay').addEventListener('click', closeMobileSidebar);

    // Topbar quick search routes to customers or leads seamlessly
    const globalSearch = document.getElementById('globalSearchInput');
    globalSearch.addEventListener('input', () => {
      const q = globalSearch.value;
      if (currentView === 'leads') {
        document.getElementById('leadSearchInput').value = q;
        global.CRMLeads.renderLeadsTable();
      } else {
        document.getElementById('customerSearchInput').value = q;
        if (currentView !== 'customers') {
          navigateTo('customers');
        } else {
          global.CRMCustomers.renderCustomersTable();
        }
      }
    });
  }

  function init() {
    global.CRMStorage.initializeStore();
    global.CRMSettings.applyTheme(global.CRMStorage.getTheme());
    global.CRMUI.initModals();

    bindNavigationEvents();
    global.CRMAuth.bindAuthEvents(() => enterApp());
    global.CRMDashboard.bindDashboardEvents();
    global.CRMCustomers.bindCustomerEvents();
    global.CRMInteractions.bindInteractionEvents();
    global.CRMLeads.bindLeadEvents();
    global.CRMReports.bindReportEvents();
    global.CRMSettings.bindSettingsEvents();

    const user = global.CRMAuth.getCurrentUser();
    if (user) {
      enterApp();
    } else {
      document.getElementById('authScreen').classList.remove('hidden');
      document.getElementById('appShell').classList.add('hidden');
    }
  }

  global.CRMApp = {
    navigateTo,
    refreshAllViews,
    updateSidebarCounts
  };

  document.addEventListener('DOMContentLoaded', init);
})(window);
