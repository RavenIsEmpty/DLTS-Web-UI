// Main script for DLTS Dashboard processing dynamic data
document.addEventListener('DOMContentLoaded', function () {
    console.log('DLTS Dashboard Loaded');

    const dataManager = window.dataManager;
    const currentPath = window.location.pathname.split('/').pop();

    // --- AUTH GUARD ---
    if (!dataManager.isAuthenticated() && currentPath !== 'login.html') {
        window.location.href = 'login.html';
        return;
    }

    // --- UPDATE PROFILE ---
    updateProfileUI();


    // --- DASHBOARD (index.html) ---
    if (currentPath === 'index.html' || currentPath === '') {
        renderDashboardStats();
        renderRecentShipments();
        setupColumnFiltering(renderRecentShipments);
    }

    // --- SHIPMENT (shipment.html) ---
    if (currentPath === 'shipment.html') {
        renderShipmentList();
        setupShipmentForm();
        setupColumnFiltering(renderShipmentList);
    }

    // --- USERS (users.html) ---
    if (currentPath === 'users.html') {
        renderUserList();
        setupUserForm();
        setupUserSearch();
    }

    // --- BRANCHES (branches.html) ---
    if (currentPath === 'branches.html') {
        renderBranchList();
        setupBranchForm();
        setupBranchSearch();
    }

    // --- REPORT (report.html) ---
    if (currentPath === 'report.html' || currentPath.startsWith('report')) {
        renderReportData();
    }

    // --- COMMON HELPERS ---

    function renderDashboardStats() {
        const stats = dataManager.getStats();
        const statCards = document.querySelectorAll('.stat-card');

        if (statCards.length >= 5) {
            statCards[0].querySelector('.value').textContent = stats.total;
            statCards[1].querySelector('.value').textContent = stats.onRoute;
            statCards[2].querySelector('.value').textContent = stats.inTransit;
            statCards[3].querySelector('.value').textContent = stats.delivered;
            statCards[4].querySelector('.value').textContent = stats.cancelled;
        }
    }

    function renderRecentShipments(activeFilters = {}) {
        let shipments = dataManager.getShipments();

        // Apply filters
        if (Object.keys(activeFilters).length > 0) {
            shipments = shipments.filter(s => {
                return Object.entries(activeFilters).every(([col, val]) => {
                    if (!val) return true;
                    const cellVal = String(s[col] || '').toLowerCase();
                    return cellVal.includes(val.toLowerCase());
                });
            });
        }

        shipments = shipments.slice(0, 5);
        const tbody = document.querySelector('table tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        if (shipments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4">No shipments found matching filters</td></tr>';
            return;
        }

        shipments.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="update-status.html" class="text-decoration-none">${s.id}</a></td>
                <td>${s.sender}</td>
                <td>${s.receiver}</td>
                <td><span class="status-badge ${getStatusClass(s.status)}">• ${s.status}</span></td>
                <td>${s.itemName}</td>
                <td>${s.serviceType}</td>
                <td>$ ${s.fee}</td>
                <td>${s.date} <span class="text-danger small">${s.time}</span></td>
                <td>${s.destination}</td>
                <td>Brayat bek <button class="btn-action-delete float-end" onclick="deleteAndRefresh('${s.id}')"><i class="bi bi-x-lg"></i></button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    function renderShipmentList(activeFilters = {}) {
        let shipments = dataManager.getShipments();
        const tbody = document.querySelector('table tbody');
        if (!tbody) return;

        // Apply filters
        if (Object.keys(activeFilters).length > 0) {
            shipments = shipments.filter(s => {
                return Object.entries(activeFilters).every(([col, val]) => {
                    if (!val) return true;
                    const cellVal = String(s[col] || '').toLowerCase();
                    return cellVal.includes(val.toLowerCase());
                });
            });
        }

        tbody.innerHTML = '';
        if (shipments.length === 0) {
            tbody.innerHTML = '<tr><td colspan="12" class="text-center py-4">No shipments found matching filters</td></tr>';
            return;
        }

        shipments.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="update-status.html" class="text-decoration-none">${s.id}</a></td>
                <td>${s.itemId || '-'}</td>
                <td>${s.sender}</td>
                <td>${s.receiver}</td>
                <td>${s.itemName}</td>
                <td>${s.itemType}</td>
                <td>$ ${s.fee}</td>
                <td>${s.serviceType}</td>
                <td>${s.date}</td>
                <td>${s.destination}</td>
                <td>${s.status}</td>
                <td><button class="btn-action-delete" onclick="deleteAndRefresh('${s.id}')"><i class="bi bi-x-lg"></i></button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    function setupColumnFiltering(renderCallback = renderShipmentList) {
        const popup = document.getElementById('columnFilterPopup');
        const filterInput = document.getElementById('columnFilterInput');
        const applyBtn = document.getElementById('applyBtnFilter');
        const clearBtn = document.getElementById('clearBtnFilter');
        const filterNameSpan = document.getElementById('filterColumnName');

        let currentColumn = '';
        let activeFilters = {};

        document.querySelectorAll('.filter-icon').forEach(icon => {
            icon.addEventListener('click', function (e) {
                e.stopPropagation();
                const rect = icon.getBoundingClientRect();
                const col = icon.dataset.column;
                const colLabel = icon.parentElement.textContent.trim();

                currentColumn = col;
                filterNameSpan.textContent = colLabel;
                filterInput.value = activeFilters[col] || '';

                // Position popup
                popup.style.top = (rect.bottom + window.scrollY + 5) + 'px';
                popup.style.left = (rect.left + window.scrollX - 200) + 'px';
                popup.classList.remove('d-none');
                filterInput.focus();
            });
        });

        applyBtn.addEventListener('click', () => {
            if (currentColumn) {
                const val = filterInput.value.trim();
                if (val) {
                    activeFilters[currentColumn] = val;
                } else {
                    delete activeFilters[currentColumn];
                }
                renderCallback(activeFilters);
                popup.classList.add('d-none');
            }
        });

        clearBtn.addEventListener('click', () => {
            if (currentColumn) {
                delete activeFilters[currentColumn];
                filterInput.value = '';
                renderCallback(activeFilters);
                popup.classList.add('d-none');
            }
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (!popup.contains(e.target) && !e.target.classList.contains('filter-icon')) {
                popup.classList.add('d-none');
            }
        });

        // Handle Enter key
        filterInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyBtn.click();
        });
    }

    function setupShipmentForm() {
        const form = document.querySelector('#createShipmentModal form');
        const saveAndPrintBtn = document.getElementById('save_and_print');

        if (saveAndPrintBtn && form) {
            saveAndPrintBtn.addEventListener('click', function () {
                const selects = form.querySelectorAll('select');
                const inputs = form.querySelectorAll('input');

                const newShipment = {
                    id: 'KH-' + Math.floor(Math.random() * 9000000 + 1000000) + '-AB' + Math.floor(Math.random() * 9),
                    itemId: Math.floor(Math.random() * 10000).toString().padStart(4, '0'),
                    serviceType: selects[0].value || 'Normal',
                    itemType: selects[1].value || 'Parcel',
                    sender: inputs[0].value,
                    receiver: inputs[1].value,
                    itemName: inputs[2].value,
                    itemValue: inputs[3].value,
                    fee: selects[2].value || '1.5',
                    status: selects[3] ? selects[3].value : 'Created',
                    weight: inputs[5].value,
                    date: new Date().toISOString().split('T')[0],
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    destination: (selects[4] ? selects[4].value : 'Phnom Penh') + ' - ' + (selects[5] ? selects[5].value : 'Siem Reap')
                };

                dataManager.addShipment(newShipment);
                renderShipmentList();

                // Update Print Preview Modal Content
                const printContainer = document.querySelector('.print-preview-container');
                if (printContainer) {
                    printContainer.querySelector('.info-value').textContent = ': ' + newShipment.id;
                    const infoValues = printContainer.querySelectorAll('.info-value');
                    if (infoValues.length >= 3) {
                        infoValues[1].textContent = ': ' + newShipment.itemValue + ' $';
                        infoValues[2].textContent = ': ' + newShipment.date;
                    }

                    const cells = printContainer.querySelectorAll('td');
                    if (cells.length >= 10) {
                        cells[1].textContent = newShipment.itemType;
                        cells[3].textContent = newShipment.receiver;
                        cells[5].textContent = 'Phnom Penh'; // Origin
                        cells[7].textContent = newShipment.destination.split(' - ')[1] || newShipment.destination;
                        cells[9].textContent = newShipment.fee + '$';
                    }

                    const totalCell = printContainer.querySelector('.total-row td:last-child');
                    if (totalCell) totalCell.textContent = newShipment.fee + '$';

                    // Update QR Code
                    const qrImg = printContainer.querySelector('.qr-placeholder');
                    if (qrImg) {
                        qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${newShipment.id}`;
                    }
                }

                // Hide current modal
                const createModal = bootstrap.Modal.getInstance(document.getElementById('createShipmentModal'));
                if (createModal) createModal.hide();

                // Show print preview modal
                const printModal = new bootstrap.Modal(document.getElementById('printPreviewModal'));
                printModal.show();
            });
        }
    }

    function renderUserList() {
        const users = dataManager.getUsers();
        const tbody = document.querySelector('table tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        users.forEach(u => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${u.id}</td>
                <td>
                    <div class="d-flex align-items-center">
                        <img src="https://ui-avatars.com/api/?name=${u.name.replace(' ', '+')}&background=random" class="staff-avatar" alt="Avatar">
                        <div class="fw-bold">${u.name}</div>
                    </div>
                </td>
                <td><span class="badge ${u.role === 'Driver' ? 'bg-info' : u.role === 'Manager' ? 'bg-warning' : 'bg-secondary'} text-dark">${u.role}</span></td>
                <td>${u.branch}</td>
                <td>${u.phone}</td>
                <td>${u.email}</td>
                <td class="text-center"><span class="${u.status === 'Active' ? 'status-active' : 'status-inactive'}">${u.status}</span></td>
                <td>
                    <div class="d-flex justify-content-end gap-2">
                        <button class="btn-edit" onclick="openEditUser('${u.id}')"><i class="bi bi-pencil-fill"></i> Edit</button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    function setupUserSearch() {
        const searchInput = document.getElementById('staffSearchInput');
        const suggestionBox = document.getElementById('staffSuggestions');
        if (!searchInput || !suggestionBox) return;

        searchInput.addEventListener('input', function () {
            const query = this.value.toLowerCase().trim();
            const users = dataManager.getUsers();
            suggestionBox.innerHTML = '';

            if (!query) {
                suggestionBox.style.display = 'none';
                // Show all rows
                document.querySelectorAll('table tbody tr').forEach(r => r.style.display = '');
                return;
            }

            // Filter matching names
            const matches = users.filter(u => u.name.toLowerCase().includes(query));

            if (matches.length === 0) {
                suggestionBox.style.display = 'none';
                // Hide all rows
                document.querySelectorAll('table tbody tr').forEach(r => r.style.display = 'none');
                return;
            }

            // Build suggestion items
            matches.forEach(u => {
                const li = document.createElement('li');
                li.textContent = u.name;
                li.style.cssText = 'padding:8px 14px; cursor:pointer; font-size:0.9rem; color:#1f2937;';
                li.addEventListener('mouseenter', () => li.style.background = '#f3f4f6');
                li.addEventListener('mouseleave', () => li.style.background = 'white');
                li.addEventListener('click', () => {
                    searchInput.value = u.name;
                    suggestionBox.style.display = 'none';
                    // Filter table rows to only this name
                    document.querySelectorAll('table tbody tr').forEach(row => {
                        const nameCell = row.querySelector('td:nth-child(2)');
                        if (!nameCell) return;
                        row.style.display = nameCell.textContent.toLowerCase().includes(u.name.toLowerCase()) ? '' : 'none';
                    });
                });
                suggestionBox.appendChild(li);
            });

            suggestionBox.style.display = 'block';

            // Also filter the table rows live
            document.querySelectorAll('table tbody tr').forEach(row => {
                const nameCell = row.querySelector('td:nth-child(2)');
                if (!nameCell) return;
                row.style.display = nameCell.textContent.toLowerCase().includes(query) ? '' : 'none';
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function (e) {
            if (!searchInput.contains(e.target) && !suggestionBox.contains(e.target)) {
                suggestionBox.style.display = 'none';
            }
        });
    }

    function setupUserForm() {
        const saveBtn = document.querySelector('#addStaffModal .btn-success');
        const form = document.getElementById('addStaffForm');
        const modalEl = document.getElementById('addStaffModal');
        const modalTitle = document.getElementById('addStaffModalLabel');
        const originalIdInput = document.getElementById('editUserOriginalId');

        // Reset to Add mode when modal is closed
        if (modalEl) {
            modalEl.addEventListener('hidden.bs.modal', function () {
                form.reset();
                modalTitle.textContent = 'Create new staff';
                saveBtn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Save';
                originalIdInput.value = '';
            });
        }

        if (saveBtn && form) {
            saveBtn.addEventListener('click', function () {
                const formData = new FormData(form);

                const name = formData.get('staffName') || '';
                const phone = formData.get('staffPhone') || '';
                const email = formData.get('staffEmail') || '';
                const branch = formData.get('staffBranch') || '';
                const username = formData.get('staffUsername') || '';
                const role = formData.get('staffRole') || '';
                const password = formData.get('staffPassword') || '';
                const confirmPassword = formData.get('staffConfirmPassword') || '';
                const originalId = originalIdInput.value;

                if (!name || !phone || !branch || !role) {
                    alert('Please fill in all required fields (Name, Phone, Branch, Role).');
                    return;
                }

                if (password && password !== confirmPassword) {
                    alert('Passwords do not match!');
                    return;
                }

                const checkedStatus = form.querySelector('input[name="staffStatus"]:checked');
                const status = checkedStatus
                    ? checkedStatus.parentElement.querySelector('.label-text').textContent.trim()
                    : 'Active';

                const userData = { name, phone, email, branch, username, role, status };
                if (password) userData.password = password;

                if (originalId) {
                    dataManager.updateUser(originalId, userData);
                } else {
                    userData.id = 'STF-' + Math.floor(Math.random() * 900 + 100);
                    dataManager.addUser(userData);
                }

                renderUserList();
                bootstrap.Modal.getInstance(modalEl).hide();
                form.reset();
            });
        }
    }

    window.openEditUser = function (id) {
        const user = dataManager.getUserById(id);
        if (!user) return;

        const form = document.getElementById('addStaffForm');
        const modalEl = document.getElementById('addStaffModal');
        const modalTitle = document.getElementById('addStaffModalLabel');
        const saveBtn = document.querySelector('#addStaffModal .btn-success');
        const originalIdInput = document.getElementById('editUserOriginalId');

        modalTitle.textContent = 'Edit Staff';
        saveBtn.innerHTML = '<i class="bi bi-check-lg me-2"></i>Update';
        originalIdInput.value = id;

        form.elements['staffName'].value = user.name || '';
        form.elements['staffPhone'].value = user.phone || '';
        form.elements['staffEmail'].value = user.email || '';
        form.elements['staffBranch'].value = user.branch || '';
        form.elements['staffUsername'].value = user.username || '';
        form.elements['staffRole'].value = user.role || '';

        // Set status radio button
        const radios = form.querySelectorAll('input[name="staffStatus"]');
        radios.forEach(r => {
            const label = r.parentElement.querySelector('.label-text').textContent.trim();
            r.checked = (label === user.status);
        });

        new bootstrap.Modal(modalEl).show();
    };

    function renderBranchList() {
        const branches = dataManager.getBranches();

        const mainContent = document.querySelector('.main-content');
        if (!mainContent) return;

        // Group branches by province
        const grouped = {};
        branches.forEach(b => {
            const province = b.province || 'Phnom Penh';
            if (!grouped[province]) grouped[province] = [];
            grouped[province].push(b);
        });

        // Clear existing table containers
        const existingTables = mainContent.querySelectorAll('.table-container');
        existingTables.forEach(t => t.remove());

        for (const province in grouped) {
            const tableDiv = document.createElement('div');
            tableDiv.className = 'table-container overflow-hidden mb-4 bg-white';
            tableDiv.innerHTML = `
                <div class="province-header">${province}</div>
                <div class="table-responsive">
                    <table class="table table-hover align-middle mb-0 table-custom">
                        <thead>
                            <tr>
                                <th>Branch code</th>
                                <th>Branch Type</th>
                                <th>Branch Name</th>
                                <th>Phone number</th>
                                <th>ID No</th>
                                <th class="text-center">Status</th>
                                <th style="min-width: 200px;">Address</th>
                                <th class="text-end">Action</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            `;

            const tbody = tableDiv.querySelector('tbody');
            grouped[province].forEach(b => {
                const tr = document.createElement('tr');
                const statusClass = b.status === 'Active' ? 'status-active' : 'status-inactive';
                tr.innerHTML = `
                    <td class="fw-medium">${b.code}</td>
                    <td>${b.type}</td>
                    <td>${b.name}</td>
                    <td>${b.phone}</td>
                    <td>${b.idNo}</td>
                    <td class="text-center">
                        <span class="status-badge-custom ${statusClass}">${b.status}</span>
                    </td>
                    <td>
                        <div class="address-col" title="${b.address}">${b.address}</div>
                    </td>
                    <td class="text-end pe-4">
                        <button class="btn-edit" onclick="openEditBranch('${b.code}')">
                            <i class="bi bi-pencil-fill"></i> Edit
                        </button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
            mainContent.appendChild(tableDiv);
        }
    }

    window.openEditBranch = function (code) {
        const branch = dataManager.getBranchByCode(code);
        if (!branch) return;

        const form = document.getElementById('addBranchForm');
        const modalEl = document.getElementById('addBranchModal');
        const modalTitle = document.getElementById('addBranchModalLabel');
        const saveBtn = document.getElementById('saveBranchBtn');
        const originalCodeInput = document.getElementById('editBranchOriginalCode');

        modalTitle.textContent = 'Edit Branch';
        saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Update';
        originalCodeInput.value = code;

        form.elements['branchName'].value = branch.name;
        form.elements['branchCode'].value = branch.code;
        form.elements['phoneNumber'].value = branch.phone;
        form.elements['status'].value = branch.status;
        form.elements['branchType'].value = branch.type || '';
        form.elements['province'].value = branch.province || 'Phnom Penh';
        form.elements['district'].value = branch.district || '';
        form.elements['commune'].value = branch.commune || '';
        form.elements['village'].value = branch.village || '';
        form.elements['coordinates'].value = branch.coordinates || '';

        const modal = new bootstrap.Modal(modalEl);
        modal.show();
    };

    function setupBranchForm() {
        const saveBtn = document.getElementById('saveBranchBtn');
        const form = document.getElementById('addBranchForm');
        const modalEl = document.getElementById('addBranchModal');
        const modalTitle = document.getElementById('addBranchModalLabel');
        const originalCodeInput = document.getElementById('editBranchOriginalCode');

        modalEl.addEventListener('hidden.bs.modal', function () {
            form.reset();
            modalTitle.textContent = 'Add New Branch';
            saveBtn.innerHTML = '<i class="bi bi-check-lg"></i> Save';
            originalCodeInput.value = '';
        });

        if (saveBtn && form) {
            saveBtn.addEventListener('click', function () {
                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                const formData = new FormData(form);
                const originalCode = originalCodeInput.value;

                const branchData = {
                    name: formData.get('branchName'),
                    code: formData.get('branchCode'),
                    phone: formData.get('phoneNumber'),
                    status: formData.get('status'),
                    type: formData.get('branchType') || 'Transit',
                    province: formData.get('province'),
                    district: formData.get('district'),
                    commune: formData.get('commune'),
                    village: formData.get('village'),
                    address: `${formData.get('village')}, ${formData.get('commune')}, ${formData.get('district')}, ${formData.get('province')}`,
                    idNo: Math.floor(Math.random() * 100000000).toString().padStart(8, '0'),
                    coordinates: formData.get('coordinates')
                };

                if (originalCode) {
                    dataManager.updateBranch(originalCode, branchData);
                } else {
                    dataManager.addBranch(branchData);
                }

                renderBranchList();
                bootstrap.Modal.getInstance(modalEl).hide();
                form.reset();
            });
        }
    }

    function setupBranchSearch() {
        const searchInput = document.getElementById('branchSearchInput');
        const suggestionBox = document.getElementById('branchSuggestions');
        if (!searchInput || !suggestionBox) return;

        searchInput.addEventListener('input', function () {
            const query = this.value.toLowerCase().trim();
            const branches = dataManager.getBranches();
            suggestionBox.innerHTML = '';

            if (!query) {
                suggestionBox.style.display = 'none';
                // Show all table rows
                document.querySelectorAll('.table-container tbody tr').forEach(r => r.style.display = '');
                return;
            }

            const matches = branches.filter(b => b.name.toLowerCase().includes(query));

            if (matches.length === 0) {
                suggestionBox.style.display = 'none';
                document.querySelectorAll('.table-container tbody tr').forEach(r => r.style.display = 'none');
                return;
            }

            // Build suggestion items
            matches.forEach(b => {
                const li = document.createElement('li');
                li.textContent = b.name;
                li.style.cssText = 'padding:8px 14px; cursor:pointer; font-size:0.9rem; color:#1f2937;';
                li.addEventListener('mouseenter', () => li.style.background = '#f3f4f6');
                li.addEventListener('mouseleave', () => li.style.background = 'white');
                li.addEventListener('click', () => {
                    searchInput.value = b.name;
                    suggestionBox.style.display = 'none';
                    // Filter rows to matched branch name
                    document.querySelectorAll('.table-container tbody tr').forEach(row => {
                        const nameCell = row.querySelector('td:nth-child(3)');
                        if (!nameCell) return;
                        row.style.display = nameCell.textContent.toLowerCase().includes(b.name.toLowerCase()) ? '' : 'none';
                    });
                });
                suggestionBox.appendChild(li);
            });

            suggestionBox.style.display = 'block';

            // Live-filter rows
            document.querySelectorAll('.table-container tbody tr').forEach(row => {
                const nameCell = row.querySelector('td:nth-child(3)');
                if (!nameCell) return;
                row.style.display = nameCell.textContent.toLowerCase().includes(query) ? '' : 'none';
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function (e) {
            if (!searchInput.contains(e.target) && !suggestionBox.contains(e.target)) {
                suggestionBox.style.display = 'none';
            }
        });
    }

    function renderReportData() {
        const shipments = dataManager.getShipments();
        const tbody = document.querySelector('.table-custom tbody');
        if (!tbody) return;

        // Group by branch (destination prefix)
        const grouped = {};
        shipments.forEach(s => {
            const branch = s.destination.split('-')[0].trim();
            if (!grouped[branch]) grouped[branch] = [];
            grouped[branch].push(s);
        });

        tbody.innerHTML = '';
        for (const branch in grouped) {
            // Header
            const headerTr = document.createElement('tr');
            headerTr.className = 'table-group-header';
            headerTr.innerHTML = `<td colspan="7" class="branch-header">${branch}</td>`;
            tbody.appendChild(headerTr);

            let totalBranchPrice = 0;
            grouped[branch].forEach(s => {
                totalBranchPrice += parseFloat(s.fee);
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><a href="#" class="text-primary text-decoration-none">${s.id}</a></td>
                    <td>${s.sender}</td>
                    <td>${s.receiver}</td>
                    <td>${s.itemName}</td>
                    <td>${s.date}</td>
                    <td>$ ${s.fee}</td>
                    <td>${s.destination}</td>
                `;
                tbody.appendChild(tr);
            });

            // Summary
            const summaryTr = document.createElement('tr');
            summaryTr.className = 'group-summary-row';
            summaryTr.innerHTML = `
                <td colspan="4" class="ps-3" style="color: #f97316;">Total : ${grouped[branch].length} shipment</td>
                <td colspan="3" class="text-end pe-4" style="color: #f97316;">Amount price : $ ${totalBranchPrice.toFixed(2)}</td>
            `;
            tbody.appendChild(summaryTr);
        }
    }

    function getStatusClass(status) {
        if (status === 'On route') return 'status-on-route';
        if (status === 'In Transit') return 'status-in-transit';
        return 'bg-secondary text-white';
    }

    // Global delete helper
    window.deleteAndRefresh = function (id) {
        if (confirm('Are you sure you want to delete this shipment?')) {
            dataManager.deleteShipment(id);
            if (currentPath === 'index.html' || currentPath === '') {
                renderDashboardStats();
                renderRecentShipments();
            } else if (currentPath === 'shipment.html') {
                renderShipmentList();
            }
        }
    };

    window.deleteUserAndRefresh = function (id) {
        // Implementation for user deletion could be added here
        alert('Delete user: ' + id);
    };

    function updateProfileUI() {
        const user = dataManager.getCurrentUser();
        if (!user) return;

        const userNameEl = document.querySelector('.user-profile .fw-bold');
        const userSubEl = document.querySelector('.user-profile div:last-child div');
        const avatarEl = document.querySelector('.user-avatar');

        if (userNameEl) {
            // Update "Hello," or Name
            const helloText = document.querySelector('.user-profile .text-end .fw-bold');
            if (helloText) helloText.textContent = 'Hello, ' + user.name.split(' ')[0];
            if (userSubEl) userSubEl.textContent = user.name;
        }

        if (avatarEl) {
            avatarEl.src = `https://ui-avatars.com/api/?name=${user.name.replace(' ', '+')}&background=0D8ABC&color=fff`;

            // Add logout functionality on avatar click or add a logout button
            avatarEl.style.cursor = 'pointer';
            avatarEl.title = 'Click to logout';
            avatarEl.addEventListener('click', () => {
                if (confirm('Do you want to logout?')) {
                    dataManager.logout();
                }
            });
        }
    }
});
