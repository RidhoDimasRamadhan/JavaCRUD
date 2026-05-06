/**
 * Monitoring page: list, search, and delete persons.
 */
(function ($, App) {
    'use strict';

    const { API, formatTanggal, escapeHtml, showToast, parseApiError } = App;

    const COLSPAN = 9;

    // ---------- API ----------

    function fetchPersons(filters) {
        return $.get(API.persons, {
            nik: filters.nik || '',
            nama: filters.nama || ''
        });
    }

    function deletePerson(nik) {
        return $.ajax({
            url: API.persons + '/' + encodeURIComponent(nik),
            method: 'DELETE'
        });
    }

    // ---------- Renderers (pure: input → HTML string) ----------

    function renderJenisKelaminBadge(jk, label) {
        const isFemale = jk === 'PEREMPUAN';
        const classes = isFemale
            ? 'bg-danger-subtle text-danger-emphasis border border-danger-subtle'
            : 'bg-primary-subtle text-primary-emphasis border border-primary-subtle';
        const icon = isFemale ? 'bi-gender-female' : 'bi-gender-male';
        return `
            <span class="badge rounded-pill ${classes} fw-medium">
                <i class="bi ${icon}"></i> ${escapeHtml(label || '')}
            </span>`;
    }

    function renderCountryBadge(name) {
        if (!name) return '';
        return `
            <span class="badge rounded-pill bg-light text-dark border fw-medium">
                <i class="bi bi-globe2 text-secondary"></i> ${escapeHtml(name)}
            </span>`;
    }

    function renderActionButtons(person) {
        const nikEnc = encodeURIComponent(person.nik);
        return `
            <div class="btn-group btn-group-sm" role="group" aria-label="Action">
                <a class="btn btn-outline-info"
                   href="form.html?mode=detail&nik=${nikEnc}"
                   title="Detail" aria-label="Detail">
                    <i class="bi bi-eye" aria-hidden="true"></i>
                </a>
                <a class="btn btn-outline-warning"
                   href="form.html?mode=edit&nik=${nikEnc}"
                   title="Edit" aria-label="Edit">
                    <i class="bi bi-pencil" aria-hidden="true"></i>
                </a>
                <button type="button" class="btn btn-outline-danger js-delete"
                        data-nik="${escapeHtml(person.nik)}"
                        data-nama="${escapeHtml(person.namaLengkap)}"
                        title="Hapus" aria-label="Hapus">
                    <i class="bi bi-trash" aria-hidden="true"></i>
                </button>
            </div>`;
    }

    function renderRow(person, index) {
        return `
            <tr>
                <td class="text-center text-muted">${index + 1}</td>
                <td class="font-monospace">${escapeHtml(person.nik)}</td>
                <td class="fw-semibold">${escapeHtml(person.namaLengkap)}</td>
                <td class="text-center fw-semibold">${person.umur ?? '-'}</td>
                <td>${formatTanggal(person.tanggalLahir)}</td>
                <td>${renderJenisKelaminBadge(person.jenisKelamin, person.jenisKelaminLabel)}</td>
                <td><small class="text-secondary">${escapeHtml(person.alamat)}</small></td>
                <td>${renderCountryBadge(person.negara)}</td>
                <td class="text-center">${renderActionButtons(person)}</td>
            </tr>`;
    }

    function renderLoadingRow() {
        return `
            <tr>
                <td colspan="${COLSPAN}" class="text-center py-5">
                    <div class="spinner-border text-primary" role="status" aria-hidden="true"></div>
                    <div class="text-muted mt-2">Memuat data...</div>
                </td>
            </tr>`;
    }

    function renderEmptyRow() {
        return `
            <tr>
                <td colspan="${COLSPAN}" class="text-center text-muted py-5">
                    <i class="bi bi-inbox display-5 text-secondary opacity-50 d-block mb-2" aria-hidden="true"></i>
                    <div class="fw-semibold">Data tidak ditemukan</div>
                    <small>Coba ubah kata kunci pencarian atau tambah data baru</small>
                </td>
            </tr>`;
    }

    function renderErrorRow() {
        return `
            <tr>
                <td colspan="${COLSPAN}" class="text-center text-danger py-5">
                    <i class="bi bi-exclamation-circle display-5 d-block mb-2" aria-hidden="true"></i>
                    <div class="fw-semibold">Gagal memuat data</div>
                </td>
            </tr>`;
    }

    // ---------- Page logic ----------

    const $tbody = $('#dataBody');
    const $rowCount = $('#rowCount');
    const $searchForm = $('#searchForm');
    const $btnConfirmDelete = $('#btnConfirmDelete');
    const $confirmDeleteText = $('#confirmDeleteText');
    const deleteModal = new bootstrap.Modal('#confirmDeleteModal');

    let pendingDelete = null;

    function loadData() {
        const filters = {
            nik: $('#filterNik').val().trim(),
            nama: $('#filterNama').val().trim()
        };

        $tbody.html(renderLoadingRow());
        $rowCount.text('');

        fetchPersons(filters)
            .done(function (rows) {
                if (!rows.length) {
                    $tbody.html(renderEmptyRow());
                    return;
                }
                $tbody.html(rows.map(renderRow).join(''));
                $rowCount.text(`Menampilkan ${rows.length} data`);
            })
            .fail(function () {
                $tbody.html(renderErrorRow());
            });
    }

    function handleDeleteClick(e) {
        e.preventDefault();
        pendingDelete = {
            nik: $(this).data('nik'),
            nama: $(this).data('nama')
        };
        $confirmDeleteText.html(
            'Apakah Anda yakin ingin menghapus data <strong>' +
            escapeHtml(pendingDelete.nama) + '</strong>?'
        );
        deleteModal.show();
    }

    function handleConfirmDelete() {
        if (!pendingDelete) return;

        const $btn = $btnConfirmDelete;
        const original = $btn.html();
        $btn.prop('disabled', true).html(
            '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Menghapus...'
        );

        deletePerson(pendingDelete.nik)
            .done(function () {
                showToast(`Data ${pendingDelete.nama} berhasil dihapus`, 'success');
                deleteModal.hide();
                pendingDelete = null;
                loadData();
            })
            .fail(function (xhr) {
                showToast(parseApiError(xhr).message, 'danger');
            })
            .always(function () {
                $btn.prop('disabled', false).html(original);
            });
    }

    // ---------- Bind events ----------

    $(function () {
        $searchForm.on('submit', function (e) {
            e.preventDefault();
            loadData();
        });

        $tbody.on('click', '.js-delete', handleDeleteClick);
        $btnConfirmDelete.on('click', handleConfirmDelete);

        loadData();
    });

})(jQuery, window.App);
