/**
 * js/ui.js
 * Shared UI utilities: escaping, date/currency formatters, toasts, modals, confirm dialog, CSV export.
 */

(function (global) {
  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  function formatDateTime(isoString) {
    if (!isoString) return '—';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function toDateTimeLocalValue(isoString) {
    const d = isoString ? new Date(isoString) : new Date();
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function formatCurrency(value) {
    const num = Number(value) || 0;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(num);
  }

  function getInitials(name) {
    if (!name) return 'U';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function isValidPhone(phone) {
    const digits = String(phone || '').replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const iconMap = {
      success: 'fa-circle-check text-success',
      error: 'fa-circle-exclamation text-danger',
      warning: 'fa-triangle-exclamation text-warning',
      info: 'fa-circle-info'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fa-solid ${iconMap[type] || iconMap.info}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 3400);
  }

  function openModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const el = document.getElementById(modalId);
    if (el) el.classList.add('hidden');
  }

  let confirmCallback = null;

  function showConfirm({ title = 'Confirm Action', message, confirmText = 'Confirm', confirmClass = 'btn-danger', onConfirm }) {
    document.getElementById('confirmModalTitle').textContent = title;
    document.getElementById('confirmModalMessage').textContent = message;
    const okBtn = document.getElementById('confirmModalOkBtn');
    okBtn.textContent = confirmText;
    okBtn.className = `btn ${confirmClass}`;
    confirmCallback = onConfirm;
    openModal('confirmModal');
  }

  function initModals() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeModal(btn.getAttribute('data-close-modal'));
      });
    });

    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          backdrop.classList.add('hidden');
        }
      });
    });

    const okBtn = document.getElementById('confirmModalOkBtn');
    if (okBtn) {
      okBtn.addEventListener('click', () => {
        closeModal('confirmModal');
        if (typeof confirmCallback === 'function') {
          const cb = confirmCallback;
          confirmCallback = null;
          cb();
        }
      });
    }
  }

  function downloadCSV(filename, headers, rows) {
    const escapeCell = (cell) => {
      const str = cell === null || cell === undefined ? '' : String(cell);
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(','))
    ];
    const blob = new Blob([csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function getInteractionBadge(type) {
    switch (type) {
      case 'Call':
        return { icon: 'fa-phone', badgeClass: 'badge-indigo', bgClass: 'badge-indigo' };
      case 'Email':
        return { icon: 'fa-envelope', badgeClass: 'badge-info', bgClass: 'badge-info' };
      case 'Meeting':
        return { icon: 'fa-handshake', badgeClass: 'badge-success', bgClass: 'badge-success' };
      default:
        return { icon: 'fa-comment', badgeClass: 'badge-neutral', bgClass: 'badge-neutral' };
    }
  }

  function getLeadBadgeClass(status) {
    switch (status) {
      case 'New': return 'badge-info';
      case 'Contacted': return 'badge-warning';
      case 'Qualified': return 'badge-indigo';
      case 'Converted': return 'badge-success';
      case 'Lost': return 'badge-danger';
      default: return 'badge-neutral';
    }
  }

  global.CRMUI = {
    escapeHtml,
    formatDate,
    formatDateTime,
    toDateTimeLocalValue,
    formatCurrency,
    getInitials,
    isValidEmail,
    isValidPhone,
    showToast,
    openModal,
    closeModal,
    showConfirm,
    initModals,
    downloadCSV,
    getInteractionBadge,
    getLeadBadgeClass
  };
})(window);
