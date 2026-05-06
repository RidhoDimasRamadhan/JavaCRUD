/**
 * Shared utilities for the Aplikasi Data Pribadi frontend.
 * Exposed as the global `App` namespace.
 */
window.App = (function () {
    'use strict';

    const API = Object.freeze({
        persons: '/api/persons',
        countries: '/api/countries'
    });

    const MONTH_SHORT = Object.freeze([
        'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
        'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ]);

    /**
     * Format an ISO date (yyyy-MM-dd) as `dd-MMM-yy`. Returns '' for null/undefined.
     */
    function formatTanggal(isoDate) {
        if (!isoDate) return '';
        const d = new Date(isoDate + 'T00:00:00');
        if (isNaN(d.getTime())) return isoDate;
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = MONTH_SHORT[d.getMonth()];
        const yy = String(d.getFullYear()).slice(-2);
        return `${dd}-${mm}-${yy}`;
    }

    /**
     * Escape HTML so user-supplied strings are safe to inject as innerHTML.
     */
    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /**
     * Show a Bootstrap toast.
     * @param {string} message
     * @param {'success'|'danger'|'warning'|'info'} variant
     */
    function showToast(message, variant) {
        variant = variant || 'success';
        const id = 'toast-' + Date.now() + '-' + Math.floor(Math.random() * 1e6);
        const html = `
            <div id="${id}" class="toast text-bg-${variant} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">${escapeHtml(message)}</div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto"
                            data-bs-dismiss="toast" aria-label="Tutup"></button>
                </div>
            </div>`;
        $('.toast-container').append(html);
        const el = document.getElementById(id);
        const t = new bootstrap.Toast(el, { delay: 3000 });
        t.show();
        el.addEventListener('hidden.bs.toast', () => el.remove());
    }

    /**
     * Normalize an AJAX failure into { message, fieldErrors }.
     */
    function parseApiError(jqXHR) {
        try {
            const r = jqXHR.responseJSON || JSON.parse(jqXHR.responseText);
            if (r && r.details && typeof r.details === 'object') {
                return { message: r.message || 'Data tidak valid', fieldErrors: r.details };
            }
            return { message: (r && r.message) || 'Terjadi kesalahan', fieldErrors: null };
        } catch (e) {
            return { message: 'Terjadi kesalahan koneksi ke server', fieldErrors: null };
        }
    }

    return Object.freeze({
        API,
        formatTanggal,
        escapeHtml,
        showToast,
        parseApiError
    });
})();
