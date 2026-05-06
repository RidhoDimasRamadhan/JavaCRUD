/**
 * Form page: handles add / edit / detail modes for a Person record.
 * Mode is driven by the URL query parameter `?mode=add|edit|detail`.
 */
(function ($, App) {
    'use strict';

    const { API, showToast, parseApiError } = App;

    const MODE = Object.freeze({
        ADD: 'add',
        EDIT: 'edit',
        DETAIL: 'detail'
    });

    const MODE_CONFIG = Object.freeze({
        [MODE.ADD]: {
            title: 'Tambah Data Baru',
            submitText: 'Simpan',
            submitIcon: 'bi-check-lg',
            badgeClass: 'text-bg-success',
            badgeIcon: 'bi-plus-circle',
            badgeText: 'Tambah'
        },
        [MODE.EDIT]: {
            title: 'Edit Data Pribadi',
            submitText: 'Ubah',
            submitIcon: 'bi-pencil-square',
            badgeClass: 'text-bg-warning',
            badgeIcon: 'bi-pencil-square',
            badgeText: 'Edit'
        },
        [MODE.DETAIL]: {
            title: 'Detail Data Pribadi',
            submitText: '',
            submitIcon: '',
            badgeClass: 'text-bg-info',
            badgeIcon: 'bi-eye',
            badgeText: 'Detail'
        }
    });

    // ---------- API ----------

    function fetchCountries() {
        return $.get(API.countries);
    }

    function fetchPerson(nik) {
        return $.get(API.persons + '/' + encodeURIComponent(nik));
    }

    function savePerson(payload, nik) {
        const isEdit = !!nik;
        return $.ajax({
            url: isEdit ? API.persons + '/' + encodeURIComponent(nik) : API.persons,
            method: isEdit ? 'PUT' : 'POST',
            contentType: 'application/json',
            data: JSON.stringify(payload)
        });
    }

    // ---------- DOM ----------

    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode') || MODE.ADD;
    const nik = params.get('nik');

    const $form = $('#personForm');
    const $title = $('#formTitle');
    const $btnSubmit = $('#btnSubmit');
    const $modeBadge = $('#modeBadge');

    // ---------- Mode setup ----------

    function applyMode(currentMode) {
        const cfg = MODE_CONFIG[currentMode] || MODE_CONFIG[MODE.ADD];
        $title.text(cfg.title);
        $modeBadge
            .attr('class', `badge rounded-pill ${cfg.badgeClass} px-3 py-2`)
            .html(`<i class="bi ${cfg.badgeIcon}" aria-hidden="true"></i> ${cfg.badgeText}`);

        if (currentMode === MODE.EDIT) {
            $('#nik').prop('readonly', true);
        } else if (currentMode === MODE.DETAIL) {
            $form.find('input, textarea, select').prop('disabled', true);
            $btnSubmit.hide();
        }

        if (cfg.submitText) {
            $btnSubmit.html(
                `<i class="bi ${cfg.submitIcon}" aria-hidden="true"></i> <span>${cfg.submitText}</span>`
            );
        }
    }

    // ---------- Population ----------

    function populateCountries(countries) {
        const $select = $('#negara');
        countries.forEach(function (c) {
            $select.append(
                $('<option></option>').val(c.name).text(c.name)
            );
        });
    }

    function populatePerson(p) {
        $('#nik').val(p.nik);
        $('#namaLengkap').val(p.namaLengkap);
        if (p.jenisKelamin === 'PEREMPUAN') {
            $('#jkPerempuan').prop('checked', true);
        } else {
            $('#jkLaki').prop('checked', true);
        }
        $('#tanggalLahir').val(p.tanggalLahir || '');
        $('#alamat').val(p.alamat || '');
        $('#negara').val(p.negara || '');
    }

    // ---------- Validation feedback ----------

    function clearErrors() {
        $form.find('.is-invalid').removeClass('is-invalid');
        $form.find('[data-error-for]').text('');
    }

    function showFieldErrors(fieldErrors) {
        clearErrors();
        if (!fieldErrors) return;
        Object.entries(fieldErrors).forEach(function ([field, msg]) {
            $form.find(`[name="${field}"]`).first().addClass('is-invalid');
            $form.find(`[data-error-for="${field}"]`).text(msg);
        });
    }

    function setFieldError(field, message) {
        $form.find(`[name="${field}"]`).first().addClass('is-invalid');
        $form.find(`[data-error-for="${field}"]`).text(message);
    }

    function validateClient() {
        clearErrors();
        let ok = true;

        const nikVal = $('#nik').val().trim();
        const nama = $('#namaLengkap').val().trim();

        if (!nikVal) {
            setFieldError('nik', 'NIK wajib diisi');
            ok = false;
        } else if (!/^\d+$/.test(nikVal)) {
            setFieldError('nik', 'NIK harus berupa angka');
            ok = false;
        }

        if (!nama) {
            setFieldError('namaLengkap', 'Nama Lengkap wajib diisi');
            ok = false;
        }

        return ok;
    }

    // ---------- Submit ----------

    function buildPayload() {
        return {
            nik: $('#nik').val().trim(),
            namaLengkap: $('#namaLengkap').val().trim(),
            jenisKelamin: $form.find('input[name="jenisKelamin"]:checked').val(),
            tanggalLahir: $('#tanggalLahir').val() || null,
            alamat: $('#alamat').val(),
            negara: $('#negara').val() || null
        };
    }

    function handleSubmit(e) {
        e.preventDefault();
        if (mode === MODE.DETAIL) return;
        if (!validateClient()) return;

        const isEdit = mode === MODE.EDIT;
        const original = $btnSubmit.html();
        $btnSubmit.prop('disabled', true).html(
            '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span> Menyimpan...'
        );

        savePerson(buildPayload(), isEdit ? nik : null)
            .done(function () {
                showToast(isEdit ? 'Data berhasil diubah' : 'Data berhasil disimpan', 'success');
                setTimeout(() => { window.location.href = 'index.html'; }, 700);
            })
            .fail(function (xhr) {
                $btnSubmit.prop('disabled', false).html(original);
                const err = parseApiError(xhr);
                showFieldErrors(err.fieldErrors);
                showToast(err.message, 'danger');
            });
    }

    // ---------- Init ----------

    $(function () {
        applyMode(mode);

        fetchCountries()
            .done(function (countries) {
                populateCountries(countries);
                if (mode === MODE.EDIT || mode === MODE.DETAIL) {
                    if (!nik) {
                        showToast('Parameter NIK tidak ditemukan', 'danger');
                        return;
                    }
                    fetchPerson(nik)
                        .done(populatePerson)
                        .fail(xhr => showToast(parseApiError(xhr).message, 'danger'));
                }
            })
            .fail(xhr => showToast(parseApiError(xhr).message, 'danger'));

        $form.on('submit', handleSubmit);
    });

})(jQuery, window.App);
