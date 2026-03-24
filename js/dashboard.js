// ==========================================
// Blockchain IoT Healthcare - Dashboard Logic
// ==========================================

document.addEventListener('DOMContentLoaded', async () => {
    // ===== Auth Check =====
    const currentUser = JSON.parse(localStorage.getItem('healthchain_user'));
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    // Set user info
    const userNameEl = document.querySelector('.user-info .name');
    const userRoleEl = document.querySelector('.user-info .role');
    const userAvatarEl = document.querySelector('.user-avatar');
    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (userRoleEl) userRoleEl.textContent = currentUser.role;
    if (userAvatarEl) userAvatarEl.textContent = currentUser.name.charAt(0).toUpperCase();

    // Fill settings with user info
    setInputVal('settingName', currentUser.name);
    setInputVal('settingEmail', currentUser.email);
    setInputVal('settingRole', currentUser.role);
    setInputVal('settingJoined', new Date(currentUser.loginTime).toLocaleDateString());

    // Seed blockchain
    await seedBlockchain();

    // Activity log - single unified array used across the whole dashboard
    const activityLog = [];
    function logActivity(icon, message) {
        const entry = { icon, message, time: new Date().toLocaleTimeString(), timestamp: new Date() };
        activityLog.unshift(entry);
        if (activityLog.length > 50) activityLog.pop();
        renderActivity();
    }
    logActivity('🔐', `${currentUser.name} logged in`);
    logActivity('🔗', 'Blockchain genesis block created');
    logActivity('📡', '4 IoT devices connected');
    logActivity('🏥', '5 patient records loaded');

    // ===== Navigation =====
    const navItems = document.querySelectorAll('.nav-item[data-page]');
    const pageSections = document.querySelectorAll('.page-section');
    const pageTitle = document.querySelector('.page-title');
    const sidebar = document.querySelector('.sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    const titles = {
        dashboard: '📊 Dashboard',
        patients: '🏥 Patient Records',
        devices: '📡 IoT Devices',
        analytics: '📈 Analytics',
        doctors: '👨‍⚕️ Doctor Consultation',
        diet: '🥗 Diet Plan',
        healthplan: '🎯 Health Plan',
        activity: '🏃 Activity Tracker',
        history: '📜 Health History',
        blockchain: '🔗 Blockchain Log',
        audit: '📋 Audit Trail',
        settings: '⚙️ Settings'
    };

    function navigateTo(page) {
        navItems.forEach(item => item.classList.remove('active'));
        pageSections.forEach(sec => sec.classList.remove('active'));

        const activeNav = document.querySelector(`.nav-item[data-page="${page}"]`);
        const activeSection = document.getElementById(`page-${page}`);

        if (activeNav) activeNav.classList.add('active');
        if (activeSection) activeSection.classList.add('active');
        if (pageTitle) pageTitle.textContent = titles[page] || 'Dashboard';

        // Close mobile sidebar
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('show');

        // Page-specific renders
        if (page === 'dashboard') startVitalsSimulation();
        if (page === 'patients') renderPatients();
        if (page === 'devices') renderDevices();
        if (page === 'analytics') renderAnalytics();
        if (page === 'blockchain') renderBlockchainLog();
        if (page === 'audit') renderAuditLog();
        if (page === 'settings') refreshSettings();
        if (page === 'doctors') renderDoctors();
        if (page === 'diet') { /* BMI calc and generate plan handle their own state */ }
        if (page === 'healthplan') renderHealthPlan();
        if (page === 'activity') renderActivityPage();
        if (page === 'history') renderHealthHistory();
    }

    navItems.forEach(item => {
        item.addEventListener('click', () => navigateTo(item.dataset.page));
    });

    // ===== Hamburger & Mobile Sidebar =====
    const hamburger = document.querySelector('.hamburger');
    hamburger?.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('show');
    });
    sidebarOverlay?.addEventListener('click', () => {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('show');
    });

    // ===== Logout =====
    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        localStorage.removeItem('healthchain_user');
        window.location.href = 'index.html';
    });

    // ===== SEARCH OVERLAY =====
    const searchBtn = document.getElementById('searchBtn');
    const searchOverlay = document.getElementById('searchOverlay');
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    const searchClose = document.getElementById('searchClose');

    searchBtn?.addEventListener('click', () => {
        searchOverlay.classList.add('show');
        setTimeout(() => searchInput.focus(), 200);
    });
    searchClose?.addEventListener('click', () => {
        searchOverlay.classList.remove('show');
        searchInput.value = '';
        searchResults.innerHTML = '<div class="search-empty">Type to search across all data...</div>';
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && searchOverlay.classList.contains('show')) {
            searchOverlay.classList.remove('show');
        }
        // Ctrl+K shortcut
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            searchOverlay.classList.add('show');
            setTimeout(() => searchInput.focus(), 200);
        }
    });

    searchInput?.addEventListener('input', () => {
        const q = searchInput.value.trim().toLowerCase();
        if (!q) {
            searchResults.innerHTML = '<div class="search-empty">Type to search across all data...</div>';
            return;
        }
        let html = '';
        // Search patients
        const matchedPatients = patients.filter(p =>
            p.name.toLowerCase().includes(q) ||
            p.id.toLowerCase().includes(q) ||
            p.condition.toLowerCase().includes(q)
        );
        if (matchedPatients.length) {
            html += '<div class="search-section"><div class="search-section-title">🏥 Patients</div>';
            matchedPatients.forEach(p => {
                html += `<div class="search-result-item" data-goto="patients"><span class="search-result-icon">👤</span><div><strong>${p.name}</strong> — ${p.condition}<br><small>${p.id} • ${p.gender} • Age ${p.age}</small></div></div>`;
            });
            html += '</div>';
        }
        // Search devices
        const matchedDevices = devices.filter(d =>
            d.name.toLowerCase().includes(q) ||
            d.id.toLowerCase().includes(q) ||
            d.type.toLowerCase().includes(q)
        );
        if (matchedDevices.length) {
            html += '<div class="search-section"><div class="search-section-title">📡 Devices</div>';
            matchedDevices.forEach(d => {
                html += `<div class="search-result-item" data-goto="devices"><span class="search-result-icon">${d.icon}</span><div><strong>${d.name}</strong><br><small>${d.id} • ${d.status}</small></div></div>`;
            });
            html += '</div>';
        }
        if (!html) html = '<div class="search-empty">No results found for "' + q + '"</div>';
        searchResults.innerHTML = html;

        // Click handlers for results
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.goto;
                searchOverlay.classList.remove('show');
                searchInput.value = '';
                navigateTo(page);
            });
        });
    });

    // ===== NOTIFICATION PANEL =====
    const notifBtn = document.getElementById('notifBtn');
    const notifPanel = document.getElementById('notifPanel');
    const notifDot = document.getElementById('notifDot');
    const notifClearAll = document.getElementById('notifClearAll');

    let notifications = [
        { id: 1, icon: '🚨', title: 'High Heart Rate Alert', desc: 'Patient P003 - HR exceeded 95 BPM', time: '2 min ago', read: false },
        { id: 2, icon: '🔋', title: 'Low Battery Warning', desc: 'IoT-GLU-006 battery at 12%', time: '8 min ago', read: false },
        { id: 3, icon: '📡', title: 'Device Offline', desc: 'IoT-GLU-006 lost connection', time: '15 min ago', read: false },
        { id: 4, icon: '🔗', title: 'Blockchain Record Added', desc: 'Patient P001 vitals recorded', time: '22 min ago', read: true },
        { id: 5, icon: '✅', title: 'Device Reconnected', desc: 'IoT-TEMP-005 back online', time: '35 min ago', read: true },
    ];

    function renderNotifications() {
        const body = document.getElementById('notifPanelBody');
        if (!body) return;
        const unread = notifications.filter(n => !n.read).length;
        notifDot.style.display = unread > 0 ? 'block' : 'none';

        body.innerHTML = notifications.length ? notifications.map(n => `
            <div class="notif-item ${n.read ? 'read' : ''}" data-id="${n.id}">
                <div class="notif-item-icon">${n.icon}</div>
                <div class="notif-item-content">
                    <div class="notif-item-title">${n.title}</div>
                    <div class="notif-item-desc">${n.desc}</div>
                    <div class="notif-item-time">${n.time}</div>
                </div>
                <button class="notif-dismiss" data-dismiss="${n.id}" title="Dismiss">✕</button>
            </div>
        `).join('') : '<div class="notif-empty">No notifications 🎉</div>';

        body.querySelectorAll('.notif-dismiss').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                notifications = notifications.filter(n => n.id !== parseInt(btn.dataset.dismiss));
                renderNotifications();
            });
        });
        body.querySelectorAll('.notif-item').forEach(item => {
            item.addEventListener('click', () => {
                const n = notifications.find(n => n.id === parseInt(item.dataset.id));
                if (n) n.read = true;
                renderNotifications();
            });
        });
    }

    notifBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('show');
    });
    notifClearAll?.addEventListener('click', () => {
        notifications = [];
        renderNotifications();
    });
    document.addEventListener('click', (e) => {
        if (!notifPanel.contains(e.target) && e.target !== notifBtn) {
            notifPanel.classList.remove('show');
        }
    });
    renderNotifications();

    // ===== EXPORT =====
    document.getElementById('exportBtn')?.addEventListener('click', () => {
        const data = {
            exportDate: new Date().toISOString(),
            user: currentUser,
            patients: patients,
            devices: devices,
            blockchainLength: healthchain.getChain().length
        };
        downloadJSON(data, 'healthchain_export.json');
        showToast('Data exported successfully!', 'success');
        logActivity('📥', 'Data exported to JSON');
    });

    document.getElementById('exportChainBtn')?.addEventListener('click', async () => {
        const chain = healthchain.getChain();
        const exported = [];
        for (const block of chain) {
            exported.push({
                index: block.index,
                timestamp: block.timestamp,
                data: block.data,
                hash: await block.hash,
                previousHash: block.previousHash
            });
        }
        downloadJSON(exported, 'blockchain_export.json');
        showToast('Blockchain exported!', 'success');
        logActivity('📥', 'Blockchain data exported');
    });

    document.getElementById('exportAuditBtn')?.addEventListener('click', () => {
        downloadJSON(activityLog, 'audit_trail.json');
        showToast('Audit trail exported!', 'success');
    });

    // ===== VITALS SIMULATION =====
    const vitals = {
        heartRate: { value: 72, min: 60, max: 100, prev: 72 },
        spo2: { value: 98, min: 94, max: 100, prev: 98 },
        systolic: { value: 120, min: 100, max: 140, prev: 120 },
        diastolic: { value: 80, min: 60, max: 90, prev: 80 },
        temperature: { value: 36.6, min: 36.0, max: 37.5, prev: 36.6 }
    };

    let heartRateHistory = [72, 74, 71, 73, 75, 72, 70, 74, 76, 73, 71, 72, 75, 77, 74, 72, 73, 71, 70, 72];
    let spo2History = [98, 97, 98, 99, 98, 97, 98, 98, 99, 97, 98, 98, 97, 99, 98, 97, 98, 99, 98, 98];
    let vitalInterval = null;
    let chartRange = 'live';

    function updateVitals() {
        // Store previous
        vitals.heartRate.prev = vitals.heartRate.value;
        vitals.spo2.prev = vitals.spo2.value;
        vitals.systolic.prev = vitals.systolic.value;
        vitals.temperature.prev = vitals.temperature.value;

        // Heart Rate
        vitals.heartRate.value += Math.round((Math.random() - 0.5) * 4);
        vitals.heartRate.value = clamp(vitals.heartRate.value, vitals.heartRate.min, vitals.heartRate.max);
        heartRateHistory.push(vitals.heartRate.value);
        if (heartRateHistory.length > 30) heartRateHistory.shift();

        // SpO2
        vitals.spo2.value += Math.round((Math.random() - 0.5) * 2);
        vitals.spo2.value = clamp(vitals.spo2.value, vitals.spo2.min, vitals.spo2.max);
        spo2History.push(vitals.spo2.value);
        if (spo2History.length > 30) spo2History.shift();

        // BP
        vitals.systolic.value += Math.round((Math.random() - 0.5) * 4);
        vitals.systolic.value = clamp(vitals.systolic.value, vitals.systolic.min, vitals.systolic.max);
        vitals.diastolic.value += Math.round((Math.random() - 0.5) * 3);
        vitals.diastolic.value = clamp(vitals.diastolic.value, vitals.diastolic.min, vitals.diastolic.max);

        // Temp
        vitals.temperature.value += (Math.random() - 0.5) * 0.2;
        vitals.temperature.value = clamp(vitals.temperature.value, vitals.temperature.min, vitals.temperature.max);

        // Update DOM
        animateValue('vital-hr', vitals.heartRate.value);
        animateValue('vital-spo2', vitals.spo2.value);
        setElText('vital-bp', `${vitals.systolic.value}/${vitals.diastolic.value}`);
        setElText('vital-temp', vitals.temperature.value.toFixed(1));

        // Update change indicators
        updateChangeIndicator('hr-change', vitals.heartRate.value, vitals.heartRate.prev, 'BPM');
        updateChangeIndicator('spo2-change', vitals.spo2.value, vitals.spo2.prev, '%');
        updateChangeIndicator('bp-change', vitals.systolic.value, vitals.systolic.prev, 'mmHg');
        updateChangeIndicator('temp-change', vitals.temperature.value, vitals.temperature.prev, '°C', true);

        // Generate dynamic alerts
        if (vitals.heartRate.value > 90) {
            addDynamicAlert('critical', `High Heart Rate: ${vitals.heartRate.value} BPM`);
        }
        if (vitals.spo2.value < 95) {
            addDynamicAlert('warning', `Low SpO₂ Level: ${vitals.spo2.value}%`);
        }

        drawHeartRateChart();
        drawSpo2Chart();
    }

    function updateChangeIndicator(id, current, prev, unit, isFloat = false) {
        const el = document.getElementById(id);
        if (!el) return;
        const diff = current - prev;
        const pct = prev ? ((diff / prev) * 100).toFixed(1) : 0;
        const arrow = el.querySelector('.change-arrow');
        const text = el.querySelector('.change-text');

        if (Math.abs(diff) < 0.1) {
            el.className = 'stat-change stable';
            if (arrow) arrow.textContent = '—';
            if (text) text.textContent = 'Stable';
        } else if (diff > 0) {
            el.className = 'stat-change up';
            if (arrow) arrow.textContent = '↑';
            if (text) text.textContent = `+${Math.abs(pct)}% from last`;
        } else {
            el.className = 'stat-change down';
            if (arrow) arrow.textContent = '↓';
            if (text) text.textContent = `-${Math.abs(pct)}% from last`;
        }
    }

    function startVitalsSimulation() {
        if (vitalInterval) clearInterval(vitalInterval);
        updateVitals();
        const rate = parseInt(document.getElementById('settingRefreshRate')?.value || 3000);
        vitalInterval = setInterval(updateVitals, rate);
    }

    // ===== Chart Time Range Buttons =====
    document.querySelectorAll('.card-action-btn[data-range]').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.querySelectorAll('.card-action-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const range = btn.dataset.range;
            const chartType = btn.dataset.chart || 'hr';

            if (chartType === 'hr') {
                chartRange = range;
                if (range === '1h') {
                    heartRateHistory = Array.from({ length: 60 }, () => 60 + Math.round(Math.random() * 35));
                } else if (range === '24h') {
                    heartRateHistory = Array.from({ length: 96 }, () => 58 + Math.round(Math.random() * 40));
                }
                drawHeartRateChart();
            } else if (chartType === 'spo2') {
                if (range === '1h') {
                    spo2History = Array.from({ length: 60 }, () => 95 + Math.round(Math.random() * 5));
                } else if (range === '24h') {
                    spo2History = Array.from({ length: 96 }, () => 94 + Math.round(Math.random() * 6));
                }
                drawSpo2Chart();
            }
        });
    });

    // ===== CHART DRAWING =====
    function drawChart(canvasId, data, color1, color2, fillColor) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const rect = canvas.parentElement.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;

        const w = canvas.width;
        const h = canvas.height;
        const padding = { top: 20, bottom: 30, left: 40, right: 20 };

        ctx.clearRect(0, 0, w, h);

        const minVal = Math.min(...data) - 3;
        const maxVal = Math.max(...data) + 3;
        const xStep = (w - padding.left - padding.right) / (data.length - 1);

        // Grid
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const y = padding.top + (h - padding.top - padding.bottom) * (i / 4);
            ctx.beginPath();
            ctx.moveTo(padding.left, y);
            ctx.lineTo(w - padding.right, y);
            ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.font = '10px Inter';
            ctx.textAlign = 'right';
            ctx.fillText(Math.round(maxVal - (maxVal - minVal) * (i / 4)), padding.left - 8, y + 4);
        }

        // Line gradient
        const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
        lineGrad.addColorStop(0, color1);
        lineGrad.addColorStop(0.5, color2);
        lineGrad.addColorStop(1, color1);

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2.5;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();

        const points = [];
        data.forEach((val, i) => {
            const x = padding.left + i * xStep;
            const y = padding.top + (1 - (val - minVal) / (maxVal - minVal)) * (h - padding.top - padding.bottom);
            points.push({ x, y });
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Fill
        const fillGrad = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
        fillGrad.addColorStop(0, fillColor);
        fillGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fillGrad;
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        points.forEach(p => ctx.lineTo(p.x, p.y));
        ctx.lineTo(points[points.length - 1].x, h - padding.bottom);
        ctx.lineTo(points[0].x, h - padding.bottom);
        ctx.closePath();
        ctx.fill();

        // Dot
        const last = points[points.length - 1];
        ctx.beginPath();
        ctx.arc(last.x, last.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = color1;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(last.x, last.y, 8, 0, Math.PI * 2);
        ctx.strokeStyle = fillColor;
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    function drawHeartRateChart() {
        drawChart('heartRateCanvas', heartRateHistory, '#ef4444', '#f97316', 'rgba(239,68,68,0.15)');
    }

    function drawSpo2Chart() {
        drawChart('spo2Canvas', spo2History, '#3b82f6', '#06b6d4', 'rgba(59,130,246,0.15)');
    }

    // Weekly chart for analytics
    function drawWeeklyChart() {
        const data = [85, 88, 82, 90, 87, 92, 89];
        drawChart('weeklyCanvas', data, '#8b5cf6', '#06d6a0', 'rgba(139,92,246,0.12)');
    }

    // ===== PATIENTS =====
    const defaultPatients = [
        { id: 'P001', name: 'John Smith', age: 45, gender: 'Male', condition: 'Hypertension', status: 'verified', device: 'IoT-HR-001', phone: '+91 98765 43210', blood: 'A+' },
        { id: 'P002', name: 'Sarah Johnson', age: 32, gender: 'Female', condition: 'Diabetes Type 2', status: 'verified', device: 'IoT-BP-003', phone: '+91 87654 32109', blood: 'B+' },
        { id: 'P003', name: 'Michael Chen', age: 58, gender: 'Male', condition: 'Cardiac Arrhythmia', status: 'pending', device: 'IoT-ECG-002', phone: '+91 76543 21098', blood: 'O+' },
        { id: 'P004', name: 'Emily Davis', age: 28, gender: 'Female', condition: 'Asthma', status: 'verified', device: 'IoT-OX-004', phone: '+91 65432 10987', blood: 'AB+' },
        { id: 'P005', name: 'Robert Williams', age: 67, gender: 'Male', condition: 'COPD', status: 'verified', device: 'IoT-TEMP-005', phone: '+91 54321 09876', blood: 'O-' },
    ];

    let patients = JSON.parse(localStorage.getItem('healthchain_patients')) || defaultPatients;
    if (!localStorage.getItem('healthchain_patients')) {
        localStorage.setItem('healthchain_patients', JSON.stringify(patients));
    }

    const patientColors = ['#ef4444', '#3b82f6', '#8b5cf6', '#f59e0b', '#06d6a0', '#ec4899', '#14b8a6'];

    function renderPatients(filter = '') {
        const tbody = document.getElementById('patientsTableBody');
        if (!tbody) return;

        const filtered = filter
            ? patients.filter(p => p.name.toLowerCase().includes(filter) || p.condition.toLowerCase().includes(filter) || p.id.toLowerCase().includes(filter))
            : patients;

        tbody.innerHTML = filtered.map((p, i) => `
            <tr>
                <td>
                    <div class="patient-name-cell">
                        <div class="patient-avatar" style="background:${patientColors[i % patientColors.length]}">${p.name.charAt(0)}</div>
                        <div>
                            <div style="font-weight:500">${p.name}</div>
                            <div style="font-size:0.72rem;color:var(--text-muted)">${p.id} • ${p.blood || 'N/A'}</div>
                        </div>
                    </div>
                </td>
                <td>${p.age}</td>
                <td>${p.gender}</td>
                <td>${p.condition}</td>
                <td><span class="badge ${p.status}">${p.status === 'verified' ? '🔗 Verified' : '⏳ Pending'}</span></td>
                <td><span class="hash-cell">${p.device}</span></td>
                <td>
                    <div class="table-actions">
                        <button class="action-btn view-btn" data-id="${p.id}" title="View Details">👁️</button>
                        <button class="action-btn delete-btn" data-id="${p.id}" title="Delete">🗑️</button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Update badge
        setElText('patientBadge', patients.length);

        // Bind action buttons
        tbody.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', () => viewPatient(btn.dataset.id));
        });
        tbody.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', () => deletePatient(btn.dataset.id));
        });
    }

    function viewPatient(id) {
        const p = patients.find(pt => pt.id === id);
        if (!p) return;
        showToast(`📋 ${p.name} | Age: ${p.age} | ${p.condition} | Blood: ${p.blood || 'N/A'} | Phone: ${p.phone || 'N/A'}`, 'success');
    }

    function deletePatient(id) {
        showConfirm('🗑️ Delete Patient', `Are you sure you want to delete patient ${id}? This action will be recorded on the blockchain.`, async () => {
            patients = patients.filter(p => p.id !== id);
            localStorage.setItem('healthchain_patients', JSON.stringify(patients));
            await healthchain.addPatientRecord({ id, name: 'DELETED', action: 'DELETE', recordedBy: currentUser.name });
            renderPatients();
            showToast('Patient deleted & logged on blockchain', 'success');
            logActivity('🗑️', `Patient ${id} deleted by ${currentUser.name}`);
        });
    }

    renderPatients();

    // Patient search
    document.getElementById('patientSearch')?.addEventListener('input', (e) => {
        renderPatients(e.target.value.trim().toLowerCase());
    });

    // Patient modal
    const addPatientModal = document.getElementById('addPatientModal');
    document.getElementById('addPatientBtn')?.addEventListener('click', () => addPatientModal?.classList.add('show'));
    document.getElementById('closePatientModal')?.addEventListener('click', () => addPatientModal?.classList.remove('show'));
    document.getElementById('cancelPatientModal')?.addEventListener('click', () => addPatientModal?.classList.remove('show'));

    document.getElementById('savePatient')?.addEventListener('click', async () => {
        const name = document.getElementById('patientNameInput').value.trim();
        const age = document.getElementById('patientAgeInput').value;
        const gender = document.getElementById('patientGenderInput').value;
        const condition = document.getElementById('patientConditionInput').value.trim();
        const phone = document.getElementById('patientPhoneInput').value.trim();
        const blood = document.getElementById('patientBloodInput').value;

        if (!name || !age || !gender || !condition) {
            showToast('Please fill all required fields', 'error');
            return;
        }

        const newPatient = {
            id: 'P' + String(patients.length + 1).padStart(3, '0'),
            name, age: parseInt(age), gender, condition,
            status: 'pending',
            device: 'Unassigned',
            phone: phone || 'N/A',
            blood: blood || 'N/A'
        };

        patients.push(newPatient);
        localStorage.setItem('healthchain_patients', JSON.stringify(patients));
        await healthchain.addPatientRecord({ id: newPatient.id, name: newPatient.name, action: 'CREATE', recordedBy: currentUser.name });

        renderPatients();
        updateDevicePatientOptions();
        addPatientModal?.classList.remove('show');
        showToast('Patient added & recorded on blockchain!', 'success');
        logActivity('🏥', `Patient ${newPatient.name} (${newPatient.id}) added`);

        // Clear
        ['patientNameInput', 'patientAgeInput', 'patientConditionInput', 'patientPhoneInput'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        const genderSel = document.getElementById('patientGenderInput');
        if (genderSel) genderSel.selectedIndex = 0;
        const bloodSel = document.getElementById('patientBloodInput');
        if (bloodSel) bloodSel.selectedIndex = 0;
    });

    // ===== IoT DEVICES =====
    let devices = [
        { id: 'IoT-HR-001', name: 'Heart Rate Monitor Pro', type: 'heart-monitor', icon: '❤️', status: 'online', patient: 'P001', signal: 4, battery: 87, firmware: 'v2.4.1' },
        { id: 'IoT-ECG-002', name: 'ECG Patch Sensor', type: 'ecg', icon: '📈', status: 'online', patient: 'P003', signal: 3, battery: 62, firmware: 'v1.8.3' },
        { id: 'IoT-BP-003', name: 'Blood Pressure Cuff', type: 'bp-monitor', icon: '🩺', status: 'online', patient: 'P002', signal: 4, battery: 94, firmware: 'v3.1.0' },
        { id: 'IoT-OX-004', name: 'Pulse Oximeter', type: 'oximeter', icon: '🫁', status: 'maintenance', patient: 'P004', signal: 2, battery: 45, firmware: 'v2.0.5' },
        { id: 'IoT-TEMP-005', name: 'Smart Thermometer', type: 'thermometer', icon: '🌡️', status: 'online', patient: 'P005', signal: 4, battery: 78, firmware: 'v1.5.2' },
        { id: 'IoT-GLU-006', name: 'Glucose Monitor', type: 'glucose', icon: '💉', status: 'offline', patient: 'N/A', signal: 0, battery: 12, firmware: 'v2.2.0' },
    ];

    const deviceTypeIcons = {
        'heart-monitor': '❤️', 'bp-monitor': '🩺', 'oximeter': '🫁',
        'thermometer': '🌡️', 'ecg': '📈', 'glucose': '💉'
    };

    function renderDevices() {
        const grid = document.getElementById('devicesGrid');
        if (!grid) return;

        grid.innerHTML = devices.map(d => {
            const signalBars = Array.from({ length: 4 }, (_, i) =>
                `<div class="signal-bar ${i < d.signal ? 'active' : ''}"></div>`
            ).join('');

            return `
                <div class="device-card">
                    <div class="device-card-header">
                        <div class="device-icon ${d.type}">${d.icon}</div>
                        <div class="device-status-dot ${d.status}" title="${d.status}"></div>
                    </div>
                    <div class="device-name">${d.name}</div>
                    <div class="device-id">${d.id}</div>
                    <div class="device-meta">
                        <div class="device-meta-row">
                            <span class="device-meta-label">Status</span>
                            <span class="badge ${d.status === 'online' ? 'active' : d.status === 'offline' ? 'critical' : 'pending'}">${d.status}</span>
                        </div>
                        <div class="device-meta-row">
                            <span class="device-meta-label">Patient</span>
                            <span class="device-meta-value">${d.patient}</span>
                        </div>
                        <div class="device-meta-row">
                            <span class="device-meta-label">Signal</span>
                            <div class="signal-bars">${signalBars}</div>
                        </div>
                        <div class="device-meta-row">
                            <span class="device-meta-label">Battery</span>
                            <span class="device-meta-value">
                                <span class="battery-bar"><span class="battery-fill" style="width:${d.battery}%;background:${d.battery < 30 ? 'var(--error)' : d.battery < 60 ? 'var(--warning)' : 'var(--success)'}"></span></span>
                                ${d.battery}%
                            </span>
                        </div>
                        <div class="device-meta-row">
                            <span class="device-meta-label">Firmware</span>
                            <span class="device-meta-value">${d.firmware}</span>
                        </div>
                    </div>
                    <div class="device-actions">
                        <button class="device-action-btn" onclick="toggleDeviceStatus('${d.id}')">${d.status === 'online' ? '⏸️ Pause' : '▶️ Start'}</button>
                        <button class="device-action-btn danger" onclick="removeDevice('${d.id}')">🗑️ Remove</button>
                    </div>
                </div>
            `;
        }).join('');

        setElText('online-count', devices.filter(d => d.status === 'online').length);
        setElText('offline-count', devices.filter(d => d.status === 'offline').length);
        setElText('maintenance-count', devices.filter(d => d.status === 'maintenance').length);
        setElText('deviceBadge', devices.length);
    }

    // Global functions for device actions
    window.toggleDeviceStatus = async function (id) {
        const device = devices.find(d => d.id === id);
        if (!device) return;
        device.status = device.status === 'online' ? 'offline' : 'online';
        device.signal = device.status === 'online' ? 3 + Math.round(Math.random()) : 0;
        await healthchain.addDeviceEvent({ action: device.status === 'online' ? 'STARTED' : 'PAUSED', deviceId: id, deviceName: device.name });
        renderDevices();
        showToast(`${device.name} is now ${device.status}`, 'success');
        logActivity('📡', `Device ${device.name} ${device.status === 'online' ? 'started' : 'paused'}`);
    };

    window.removeDevice = function (id) {
        showConfirm('🗑️ Remove Device', `Remove device ${id}? This will be logged on the blockchain.`, async () => {
            const device = devices.find(d => d.id === id);
            devices = devices.filter(d => d.id !== id);
            await healthchain.addDeviceEvent({ action: 'REMOVED', deviceId: id, deviceName: device?.name || id });
            renderDevices();
            showToast('Device removed & logged', 'success');
            logActivity('🗑️', `Device ${id} removed`);
        });
    };

    renderDevices();

    // Refresh devices
    document.getElementById('refreshDevicesBtn')?.addEventListener('click', () => {
        // Simulate battery drain and signal changes
        devices.forEach(d => {
            if (d.status === 'online') {
                d.battery = Math.max(5, d.battery - Math.round(Math.random() * 3));
                d.signal = Math.min(4, Math.max(1, d.signal + Math.round((Math.random() - 0.5) * 2)));
            }
        });
        renderDevices();
        showToast('Devices refreshed', 'success');
    });

    // Register device modal
    const registerDeviceModal = document.getElementById('registerDeviceModal');
    document.getElementById('registerDeviceBtn')?.addEventListener('click', () => {
        updateDevicePatientOptions();
        registerDeviceModal?.classList.add('show');
    });
    document.getElementById('closeDeviceModal')?.addEventListener('click', () => registerDeviceModal?.classList.remove('show'));
    document.getElementById('cancelDeviceModal')?.addEventListener('click', () => registerDeviceModal?.classList.remove('show'));

    function updateDevicePatientOptions() {
        const sel = document.getElementById('devicePatientInput');
        if (!sel) return;
        sel.innerHTML = '<option value="N/A">Unassigned</option>';
        patients.forEach(p => {
            sel.innerHTML += `<option value="${p.id}">${p.name} (${p.id})</option>`;
        });
    }

    document.getElementById('saveDevice')?.addEventListener('click', async () => {
        const name = document.getElementById('deviceNameInput').value.trim();
        const type = document.getElementById('deviceTypeInput').value;
        const patient = document.getElementById('devicePatientInput').value;
        const firmware = document.getElementById('deviceFirmwareInput').value.trim() || 'v1.0.0';

        if (!name || !type) {
            showToast('Please fill device name and type', 'error');
            return;
        }

        const newDevice = {
            id: 'IoT-' + type.split('-').map(w => w[0].toUpperCase()).join('') + '-' + String(devices.length + 1).padStart(3, '0'),
            name,
            type,
            icon: deviceTypeIcons[type] || '📡',
            status: 'online',
            patient,
            signal: 4,
            battery: 100,
            firmware
        };

        devices.push(newDevice);
        await healthchain.addDeviceEvent({ action: 'REGISTERED', deviceId: newDevice.id, deviceName: newDevice.name });
        renderDevices();
        registerDeviceModal?.classList.remove('show');
        showToast('Device registered & logged on blockchain!', 'success');
        logActivity('📡', `New device: ${newDevice.name} (${newDevice.id})`);

        // Clear inputs
        document.getElementById('deviceNameInput').value = '';
        document.getElementById('deviceTypeInput').selectedIndex = 0;
        document.getElementById('deviceFirmwareInput').value = '';
    });

    // ===== BLOCKCHAIN LOG =====
    async function renderBlockchainLog() {
        const chain = healthchain.getChain();

        setElText('bc-total-blocks', chain.length);
        setElText('bc-patient-records', chain.filter(b => b.data?.type === 'PATIENT_RECORD').length);
        setElText('bc-vitals-records', chain.filter(b => b.data?.type === 'VITALS_UPDATE').length);
        setElText('bc-device-events', chain.filter(b => b.data?.type === 'DEVICE_EVENT').length);

        // Visual chain
        const chainVisual = document.getElementById('chainVisual');
        if (chainVisual) {
            let html = '';
            for (let i = 0; i < Math.min(chain.length, 8); i++) {
                const block = chain[i];
                const hash = await block.hash;
                if (i > 0) html += '<span class="visual-link">→</span>';
                html += `
                    <div class="visual-block">
                        <div class="block-num">Block #${block.index}</div>
                        <div class="block-hash">${shortHash(hash)}</div>
                        <div class="block-type">${block.data?.type?.replace(/_/g, ' ') || 'GENESIS'}</div>
                    </div>
                `;
            }
            if (chain.length > 8) html += '<span class="visual-link">→ +' + (chain.length - 8) + ' more</span>';
            chainVisual.innerHTML = html;
        }

        // Table
        const tbody = document.getElementById('blockchainTableBody');
        if (tbody) {
            let rows = '';
            for (let i = chain.length - 1; i >= 0; i--) {
                const block = chain[i];
                const hash = await block.hash;
                const prevHash = block.previousHash;
                const type = block.data?.type || 'GENESIS';
                const typeClass = type === 'PATIENT_RECORD' ? 'verified' : type === 'VITALS_UPDATE' ? 'normal' : type === 'DEVICE_EVENT' ? 'active' : 'pending';
                rows += `
                    <tr>
                        <td><strong>#${block.index}</strong></td>
                        <td><span class="badge ${typeClass}">${type.replace(/_/g, ' ')}</span></td>
                        <td class="hash-cell">${shortHash(hash)}</td>
                        <td class="hash-cell">${shortHash(prevHash)}</td>
                        <td>${new Date(block.timestamp).toLocaleString()}</td>
                        <td><span class="badge verified">✓ Valid</span></td>
                    </tr>
                `;
            }
            tbody.innerHTML = rows;
        }
    }

    // Verify chain
    document.getElementById('verifyChainBtn')?.addEventListener('click', async () => {
        showToast('Verifying blockchain integrity...', 'success');
        const badge = document.getElementById('chainIntegrityBadge');
        if (badge) {
            badge.textContent = '⏳ Verifying...';
            badge.className = 'chain-integrity-badge verifying';
        }
        setTimeout(async () => {
            const valid = await healthchain.isValid();
            if (badge) {
                badge.textContent = valid ? '✅ Chain Valid' : '❌ Chain Corrupted';
                badge.className = 'chain-integrity-badge ' + (valid ? 'valid' : 'invalid');
            }
            showToast(valid ? 'Blockchain integrity verified! All blocks valid.' : 'WARNING: Blockchain integrity compromised!', valid ? 'success' : 'error');
            logActivity('✅', 'Blockchain integrity verified - ' + (valid ? 'VALID' : 'CORRUPTED'));
        }, 1500);
    });

    // ===== DYNAMIC ALERTS =====
    let dynamicAlerts = [
        { level: 'critical', title: 'High Heart Rate - P003 (98 BPM)', time: '2 min ago' },
        { level: 'warning', title: 'Low Battery - IoT-GLU-006 (12%)', time: '8 min ago' },
        { level: 'info', title: 'New vitals recorded for P001', time: '15 min ago' },
        { level: 'success', title: 'IoT-TEMP-005 reconnected', time: '22 min ago' },
        { level: 'warning', title: 'IoT-GLU-006 offline', time: '35 min ago' },
        { level: 'info', title: 'Patient P002 record updated', time: '1 hr ago' },
    ];

    function addDynamicAlert(level, title) {
        // Don't spam same alert
        if (dynamicAlerts[0]?.title === title) return;
        dynamicAlerts.unshift({ level, title, time: 'Just now' });
        if (dynamicAlerts.length > 10) dynamicAlerts.pop();
        renderAlerts();

        // Also add notification
        notifications.unshift({
            id: Date.now(),
            icon: level === 'critical' ? '🚨' : level === 'warning' ? '⚠️' : 'ℹ️',
            title,
            desc: 'Auto-detected from vitals monitoring',
            time: 'Just now',
            read: false
        });
        renderNotifications();
    }

    function renderAlerts() {
        const alertsList = document.getElementById('alertsList');
        if (!alertsList) return;
        alertsList.innerHTML = dynamicAlerts.map(a => `
            <div class="alert-item">
                <div class="alert-dot ${a.level}"></div>
                <div class="alert-content">
                    <div class="alert-title">${a.title}</div>
                    <div class="alert-time">${a.time}</div>
                </div>
            </div>
        `).join('');
    }

    document.getElementById('clearAlerts')?.addEventListener('click', () => {
        dynamicAlerts = [];
        renderAlerts();
        showToast('Alerts cleared', 'success');
    });

    renderAlerts();

    // ===== ACTIVITY TIMELINE =====
    function renderActivity() {
        const timeline = document.getElementById('activityTimeline');
        if (!timeline) return;
        timeline.innerHTML = activityLog.slice(0, 8).map(a => `
            <div class="activity-item">
                <div class="activity-icon">${a.icon}</div>
                <div class="activity-content">
                    <div class="activity-message">${a.message}</div>
                    <div class="activity-time">${a.time}</div>
                </div>
            </div>
        `).join('');
    }
    renderActivity();

    // ===== ANALYTICS =====
    function renderAnalytics() {
        // Update stats
        const avgHr = Math.round(heartRateHistory.reduce((a, b) => a + b) / heartRateHistory.length);
        const avgSpo2 = Math.round(spo2History.reduce((a, b) => a + b) / spo2History.length);
        setElText('avg-hr', avgHr + ' BPM');
        setElText('avg-spo2', avgSpo2 + '%');
        setElText('avg-temp', vitals.temperature.value.toFixed(1) + '°C');

        // Patient distribution
        const distChart = document.getElementById('distributionChart');
        if (distChart) {
            const conditions = {};
            patients.forEach(p => { conditions[p.condition] = (conditions[p.condition] || 0) + 1; });
            const colors = ['#ef4444', '#3b82f6', '#8b5cf6', '#f59e0b', '#06d6a0', '#ec4899'];
            distChart.innerHTML = Object.entries(conditions).map(([cond, count], i) => `
                <div class="dist-item">
                    <div class="dist-color" style="background:${colors[i % colors.length]}"></div>
                    <div class="dist-label">${cond}</div>
                    <div class="dist-count">${count}</div>
                    <div class="dist-bar"><div class="dist-bar-fill" style="width:${(count / patients.length) * 100}%;background:${colors[i % colors.length]}"></div></div>
                </div>
            `).join('');
        }

        drawWeeklyChart();
    }

    // ===== AUDIT LOG =====
    function renderAuditLog() {
        const log = document.getElementById('auditLog');
        if (!log) return;
        log.innerHTML = activityLog.map(a => `
            <div class="audit-item">
                <div class="audit-icon">${a.icon}</div>
                <div class="audit-content">
                    <div class="audit-message">${a.message}</div>
                    <div class="audit-time">${a.time}</div>
                </div>
            </div>
        `).join('') || '<div class="notif-empty">No audit records yet</div>';
    }

    // ===== SETTINGS =====
    function refreshSettings() {
        setInputVal('settingName', currentUser.name);
        setInputVal('settingEmail', currentUser.email);
        setInputVal('settingRole', currentUser.role);
        setInputVal('settingJoined', currentUser.loginTime ? new Date(currentUser.loginTime).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'N/A');
    }

    document.querySelectorAll('.toggle').forEach(toggle => {
        toggle.addEventListener('click', () => {
            toggle.classList.toggle('active');
            showToast('Setting updated', 'success');
        });
    });

    document.getElementById('saveSettingsBtn')?.addEventListener('click', () => {
        const newName = document.getElementById('settingName').value.trim();
        if (newName && newName !== currentUser.name) {
            currentUser.name = newName;
            localStorage.setItem('healthchain_user', JSON.stringify(currentUser));
            if (userNameEl) userNameEl.textContent = newName;
            if (userAvatarEl) userAvatarEl.textContent = newName.charAt(0).toUpperCase();
        }
        showToast('Settings saved successfully!', 'success');
        logActivity('⚙️', 'Settings updated');
    });

    // Change password
    document.getElementById('changePasswordBtn')?.addEventListener('click', () => {
        document.getElementById('changePasswordModal')?.classList.add('show');
    });
    document.getElementById('closeChangePassModal')?.addEventListener('click', () => {
        document.getElementById('changePasswordModal')?.classList.remove('show');
    });
    document.getElementById('cancelChangePass')?.addEventListener('click', () => {
        document.getElementById('changePasswordModal')?.classList.remove('show');
    });
    document.getElementById('saveNewPassword')?.addEventListener('click', () => {
        const current = document.getElementById('currentPassInput').value;
        const newPass = document.getElementById('newPassInput').value;
        const confirm = document.getElementById('confirmNewPassInput').value;

        if (!current || !newPass || !confirm) {
            showToast('Please fill all fields', 'error');
            return;
        }
        if (newPass.length < 6) {
            showToast('New password must be at least 6 characters', 'error');
            return;
        }
        if (newPass !== confirm) {
            showToast('New passwords do not match', 'error');
            return;
        }

        // Update password in stored users
        const users = JSON.parse(localStorage.getItem('healthchain_users') || '[]');
        const user = users.find(u => u.email === currentUser.email);
        if (user && user.password === btoa(current)) {
            user.password = btoa(newPass);
            localStorage.setItem('healthchain_users', JSON.stringify(users));
            document.getElementById('changePasswordModal')?.classList.remove('show');
            showToast('Password changed successfully!', 'success');
            logActivity('🔒', 'Password changed');
            document.getElementById('currentPassInput').value = '';
            document.getElementById('newPassInput').value = '';
            document.getElementById('confirmNewPassInput').value = '';
        } else {
            showToast('Current password is incorrect', 'error');
        }
    });

    // Clear data
    document.getElementById('clearDataBtn')?.addEventListener('click', () => {
        showConfirm('⚠️ Clear All Data', 'This will remove all patients, settings, and log you out. Are you sure?', () => {
            localStorage.removeItem('healthchain_patients');
            localStorage.removeItem('healthchain_user');
            localStorage.removeItem('healthchain_users');
            window.location.href = 'index.html';
        });
    });

    // ===== CONFIRM DIALOG =====
    let confirmCallback = null;
    function showConfirm(title, message, onConfirm) {
        setElText('confirmTitle', title);
        setElText('confirmMessage', message);
        confirmCallback = onConfirm;
        document.getElementById('confirmModal')?.classList.add('show');
    }
    document.getElementById('confirmOk')?.addEventListener('click', () => {
        document.getElementById('confirmModal')?.classList.remove('show');
        if (confirmCallback) confirmCallback();
        confirmCallback = null;
    });
    document.getElementById('confirmCancel')?.addEventListener('click', () => {
        document.getElementById('confirmModal')?.classList.remove('show');
        confirmCallback = null;
    });
    document.getElementById('closeConfirmModal')?.addEventListener('click', () => {
        document.getElementById('confirmModal')?.classList.remove('show');
        confirmCallback = null;
    });

    // ===== INIT =====
    navigateTo('dashboard');

    // ===== UTILITIES =====
    function clamp(val, min, max) { return Math.min(Math.max(val, min), max); }
    function setElText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }
    function setInputVal(id, val) { const el = document.getElementById(id); if (el) el.value = val; }
    // NOTE: logActivity is defined once at the top of DOMContentLoaded - no duplicate here

    function animateValue(id, newVal) {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = newVal;
        el.classList.add('value-flash');
        setTimeout(() => el.classList.remove('value-flash'), 500);
    }

    function showToast(message, type) {
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
        document.body.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3500);
    }

    function downloadJSON(data, filename) {
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }

    window.addEventListener('resize', () => {
        drawHeartRateChart();
        drawSpo2Chart();
    });

    // Close modals on overlay click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.remove('show');
        });
    });

    // ==========================================================
    // ===== DOCTOR CONSULTATION =====
    // ==========================================================
    const doctorsData = [
        { id: 'D001', name: 'Dr. Priya Sharma', specialty: 'Cardiologist', experience: '12 yrs', rating: 4.9, available: true, image: '👩‍⚕️', fee: '₹500', languages: 'Hindi, English', nextSlot: 'Today 4:30 PM' },
        { id: 'D002', name: 'Dr. Rajesh Patel', specialty: 'General Physician', experience: '8 yrs', rating: 4.7, available: true, image: '👨‍⚕️', fee: '₹300', languages: 'Hindi, English, Gujarati', nextSlot: 'Today 5:00 PM' },
        { id: 'D003', name: 'Dr. Ananya Reddy', specialty: 'Pulmonologist', experience: '15 yrs', rating: 4.8, available: false, image: '👩‍⚕️', fee: '₹600', languages: 'Telugu, English', nextSlot: 'Tomorrow 10:00 AM' },
        { id: 'D004', name: 'Dr. Vikram Singh', specialty: 'Endocrinologist', experience: '10 yrs', rating: 4.6, available: true, image: '👨‍⚕️', fee: '₹450', languages: 'Hindi, English, Punjabi', nextSlot: 'Today 6:00 PM' },
        { id: 'D005', name: 'Dr. Meera Iyer', specialty: 'Nutritionist', experience: '7 yrs', rating: 4.9, available: true, image: '👩‍⚕️', fee: '₹350', languages: 'Tamil, English', nextSlot: 'Today 3:00 PM' },
        { id: 'D006', name: 'Dr. Arjun Nair', specialty: 'Orthopedic', experience: '14 yrs', rating: 4.5, available: false, image: '👨‍⚕️', fee: '₹550', languages: 'Malayalam, English', nextSlot: 'Tomorrow 11:00 AM' },
    ];

    let appointments = JSON.parse(localStorage.getItem('healthchain_appointments')) || [];

    function renderDoctors() {
        const grid = document.getElementById('doctorsGrid');
        if (!grid) return;
        grid.innerHTML = doctorsData.map(d => `
            <div class="doctor-card">
                <div class="doctor-card-header">
                    <div class="doctor-avatar">${d.image}</div>
                    <div class="doctor-status ${d.available ? 'online' : 'offline'}">${d.available ? '🟢 Available' : '🔴 Busy'}</div>
                </div>
                <div class="doctor-name">${d.name}</div>
                <div class="doctor-specialty">${d.specialty}</div>
                <div class="doctor-meta">
                    <span>⭐ ${d.rating}</span>
                    <span>🕐 ${d.experience}</span>
                    <span>💰 ${d.fee}</span>
                </div>
                <div class="doctor-detail"><strong>Languages:</strong> ${d.languages}</div>
                <div class="doctor-detail"><strong>Next Slot:</strong> ${d.nextSlot}</div>
                <div class="doctor-actions">
                    <button class="doc-action-btn video" onclick="startConsultation('${d.id}','video')" ${!d.available ? 'disabled' : ''}>📹 Video</button>
                    <button class="doc-action-btn voice" onclick="startConsultation('${d.id}','voice')" ${!d.available ? 'disabled' : ''}>📞 Call</button>
                    <button class="doc-action-btn chat" onclick="startConsultation('${d.id}','chat')" ${!d.available ? 'disabled' : ''}>💬 Chat</button>
                </div>
            </div>
        `).join('');

        renderAppointments();
    }

    window.startConsultation = function (doctorId, type) {
        const doctor = doctorsData.find(d => d.id === doctorId);
        if (!doctor) return;
        const typeLabels = { video: '📹 Video Call', voice: '📞 Voice Call', chat: '💬 Chat' };
        showToast(`Starting ${typeLabels[type]} with ${doctor.name}... Connecting...`, 'success');
        logActivity('📞', `Consultation started with ${doctor.name} (${type})`);
        addHealthRecord('appointment', `${type} consultation with ${doctor.name}`, doctor.specialty);
    };

    function renderAppointments() {
        const list = document.getElementById('appointmentsList');
        if (!list) return;
        list.innerHTML = appointments.length ? appointments.map(a => `
            <div class="appointment-item">
                <div class="appointment-icon">${a.type === 'video' ? '📹' : a.type === 'voice' ? '📞' : a.type === 'chat' ? '💬' : '🏥'}</div>
                <div class="appointment-info">
                    <div class="appointment-doctor">${a.doctorName}</div>
                    <div class="appointment-detail">${a.date} at ${a.time} • ${a.notes || 'No notes'}</div>
                </div>
                <span class="badge ${new Date(a.date) >= new Date() ? 'active' : 'pending'}">${new Date(a.date) >= new Date() ? 'Upcoming' : 'Past'}</span>
            </div>
        `).join('') : '<div class="notif-empty">No appointments booked yet</div>';
    }

    // Book appointment modal
    const bookApptModal = document.getElementById('bookAppointmentModal');
    document.getElementById('bookAppointmentBtn')?.addEventListener('click', () => {
        const sel = document.getElementById('apptDoctor');
        if (sel) {
            sel.innerHTML = doctorsData.map(d => `<option value="${d.id}">${d.name} — ${d.specialty}</option>`).join('');
        }
        const dateInput = document.getElementById('apptDate');
        if (dateInput) dateInput.min = new Date().toISOString().split('T')[0];
        bookApptModal?.classList.add('show');
    });
    document.getElementById('closeApptModal')?.addEventListener('click', () => bookApptModal?.classList.remove('show'));
    document.getElementById('cancelApptModal')?.addEventListener('click', () => bookApptModal?.classList.remove('show'));
    document.getElementById('saveAppointment')?.addEventListener('click', () => {
        const doctorId = document.getElementById('apptDoctor').value;
        const date = document.getElementById('apptDate').value;
        const time = document.getElementById('apptTime').value;
        const type = document.getElementById('apptType').value;
        const notes = document.getElementById('apptNotes').value;
        if (!date || !time) { showToast('Please select date and time', 'error'); return; }
        const doctor = doctorsData.find(d => d.id === doctorId);
        appointments.unshift({ doctorName: doctor?.name || 'Unknown', date, time, type, notes, id: Date.now() });
        localStorage.setItem('healthchain_appointments', JSON.stringify(appointments));
        renderAppointments();
        bookApptModal?.classList.remove('show');
        showToast('Appointment booked successfully!', 'success');
        logActivity('📅', `Appointment booked with ${doctor?.name}`);
        addHealthRecord('appointment', `Booked ${type} consultation with ${doctor?.name}`, date);
    });

    // ==========================================================
    // ===== DIET PLAN =====
    // ==========================================================
    document.getElementById('calcBmiBtn')?.addEventListener('click', () => {
        const weight = parseFloat(document.getElementById('dietWeight').value);
        const height = parseFloat(document.getElementById('dietHeight').value);
        const age = parseInt(document.getElementById('dietAge').value);
        if (!weight || !height || !age) { showToast('Please enter weight, height, and age', 'error'); return; }

        const bmi = weight / ((height / 100) ** 2);
        const bmiVal = document.getElementById('bmiValue');
        const bmiStatus = document.getElementById('bmiStatus');
        const bmiCalories = document.getElementById('bmiCalories');

        if (bmiVal) bmiVal.textContent = bmi.toFixed(1);

        let status = '', color = '';
        if (bmi < 18.5) { status = 'Underweight'; color = '#3b82f6'; }
        else if (bmi < 25) { status = 'Normal Weight'; color = '#06d6a0'; }
        else if (bmi < 30) { status = 'Overweight'; color = '#f59e0b'; }
        else { status = 'Obese'; color = '#ef4444'; }

        if (bmiStatus) { bmiStatus.textContent = status; bmiStatus.style.color = color; }

        // Base Metabolic Rate (Mifflin-St Jeor)
        const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
        const tdee = Math.round(bmr * 1.55); // moderate activity
        if (bmiCalories) bmiCalories.innerHTML = `Daily Calories: <strong>${tdee} kcal</strong>`;

        localStorage.setItem('healthchain_diet_profile', JSON.stringify({ weight, height, age, bmi: bmi.toFixed(1), tdee }));
        showToast(`BMI: ${bmi.toFixed(1)} — ${status}`, 'success');
        addHealthRecord('diet', `BMI calculated: ${bmi.toFixed(1)} (${status})`, `TDEE: ${tdee} kcal`);
    });

    document.getElementById('generateDietBtn')?.addEventListener('click', () => {
        const goal = document.getElementById('dietGoal')?.value || 'maintain';
        const allergy = document.getElementById('dietAllergy')?.value || '';
        const profile = JSON.parse(localStorage.getItem('healthchain_diet_profile') || '{}');
        const tdee = profile.tdee || 2000;
        let calories = tdee;
        if (goal === 'lose') calories = tdee - 500;
        else if (goal === 'gain') calories = tdee + 400;
        else if (goal === 'muscle') calories = tdee + 300;

        const mealPlans = {
            breakfast: [
                { name: 'Oatmeal Bowl', desc: 'Steel-cut oats with berries, nuts & honey', cal: Math.round(calories * 0.25), icon: '🥣', protein: '12g', carbs: '45g', fat: '8g' },
                { name: 'Egg White Omelette', desc: 'With spinach, mushrooms & whole wheat toast', cal: Math.round(calories * 0.25), icon: '🍳', protein: '20g', carbs: '30g', fat: '6g' },
            ],
            lunch: [
                { name: 'Grilled Chicken Salad', desc: 'Mixed greens, quinoa, avocado & lemon dressing', cal: Math.round(calories * 0.35), icon: '🥗', protein: '35g', carbs: '40g', fat: '15g' },
                { name: 'Dal Chawal Bowl', desc: 'Lentils with brown rice, raita & vegetable side', cal: Math.round(calories * 0.35), icon: '🍛', protein: '18g', carbs: '55g', fat: '10g' },
            ],
            snack: [
                { name: 'Greek Yogurt Parfait', desc: 'With granola, almonds & seasonal fruits', cal: Math.round(calories * 0.1), icon: '🫐', protein: '15g', carbs: '20g', fat: '5g' },
                { name: 'Protein Smoothie', desc: 'Banana, peanut butter, whey & almond milk', cal: Math.round(calories * 0.1), icon: '🥤', protein: '22g', carbs: '25g', fat: '8g' },
            ],
            dinner: [
                { name: 'Grilled Fish & Veggies', desc: 'Salmon with roasted vegetables & sweet potato', cal: Math.round(calories * 0.3), icon: '🐟', protein: '32g', carbs: '35g', fat: '12g' },
                { name: 'Paneer Tikka Wrap', desc: 'With mint chutney, cucumber & whole wheat roti', cal: Math.round(calories * 0.3), icon: '🌯', protein: '22g', carbs: '40g', fat: '14g' },
            ]
        };

        const grid = document.getElementById('dietPlanGrid');
        if (!grid) return;

        const goalLabels = { maintain: 'Maintenance', lose: 'Weight Loss', gain: 'Weight Gain', muscle: 'Muscle Building' };

        grid.innerHTML = `
            <div class="diet-header-card">
                <h3>🎯 Your ${goalLabels[goal]} Plan</h3>
                <p>Target: <strong>${calories} kcal/day</strong>${allergy ? ` • Avoiding: ${allergy}` : ''}</p>
            </div>
        ` + Object.entries(mealPlans).map(([meal, items]) => {
            const item = items[Math.floor(Math.random() * items.length)];
            return `
                <div class="meal-card">
                    <div class="meal-card-header">
                        <span class="meal-icon">${item.icon}</span>
                        <div class="meal-type">${meal.charAt(0).toUpperCase() + meal.slice(1)}</div>
                    </div>
                    <div class="meal-name">${item.name}</div>
                    <div class="meal-desc">${item.desc}</div>
                    <div class="meal-macros">
                        <span class="macro">🔥 ${item.cal} kcal</span>
                        <span class="macro">💪 ${item.protein}</span>
                        <span class="macro">🌾 ${item.carbs}</span>
                        <span class="macro">🥑 ${item.fat}</span>
                    </div>
                </div>
            `;
        }).join('');

        showToast('Diet plan generated!', 'success');
        logActivity('🥗', `Diet plan generated (${goalLabels[goal]}, ${calories} kcal)`);
        addHealthRecord('diet', `Generated ${goalLabels[goal]} diet plan`, `${calories} kcal/day`);
    });

    // ==========================================================
    // ===== HEALTH PLAN =====
    // ==========================================================
    let healthGoals = JSON.parse(localStorage.getItem('healthchain_goals')) || [
        { id: 1, category: 'steps', icon: '🚶', title: 'Walk 10,000 steps daily', target: '10000 steps', progress: 65, deadline: '2026-04-01' },
        { id: 2, category: 'water', icon: '💧', title: 'Drink 8 glasses of water', target: '8 glasses', progress: 50, deadline: '2026-03-31' },
        { id: 3, category: 'exercise', icon: '🏃', title: '30 min exercise daily', target: '30 min', progress: 80, deadline: '2026-03-30' },
        { id: 4, category: 'sleep', icon: '😴', title: 'Sleep 7+ hours', target: '7 hours', progress: 70, deadline: '2026-04-15' },
    ];

    function renderHealthPlan() {
        renderGoals();
        renderWellnessChecklist();
    }

    function renderGoals() {
        const grid = document.getElementById('goalsGrid');
        if (!grid) return;
        grid.innerHTML = healthGoals.map(g => `
            <div class="goal-card">
                <div class="goal-header">
                    <span class="goal-icon">${g.icon}</span>
                    <button class="goal-remove" onclick="removeGoal(${g.id})">✕</button>
                </div>
                <div class="goal-title">${g.title}</div>
                <div class="goal-target">Target: ${g.target}</div>
                <div class="goal-progress-bar"><div class="goal-progress-fill" style="width:${g.progress}%"></div></div>
                <div class="goal-footer">
                    <span>${g.progress}% complete</span>
                    <span>📅 ${g.deadline}</span>
                </div>
            </div>
        `).join('');
    }

    window.removeGoal = function (id) {
        healthGoals = healthGoals.filter(g => g.id !== id);
        localStorage.setItem('healthchain_goals', JSON.stringify(healthGoals));
        renderGoals();
        showToast('Goal removed', 'success');
    };

    const wellnessItems = [
        { text: 'Morning meditation (10 min)', icon: '🧘' },
        { text: 'Take vitamins & supplements', icon: '💊' },
        { text: 'Eat 5 servings of fruits/vegetables', icon: '🥦' },
        { text: 'Walk at least 30 minutes', icon: '🚶' },
        { text: 'Drink 8 glasses of water', icon: '💧' },
        { text: 'Stretch or yoga session', icon: '🧘' },
        { text: 'No screen time 1 hour before bed', icon: '📵' },
        { text: 'Get 7+ hours of sleep', icon: '😴' },
    ];

    function renderWellnessChecklist() {
        const el = document.getElementById('wellnessChecklist');
        if (!el) return;
        const checked = JSON.parse(localStorage.getItem('healthchain_checklist') || '[]');
        el.innerHTML = wellnessItems.map((item, i) => `
            <label class="checklist-item ${checked.includes(i) ? 'checked' : ''}">
                <input type="checkbox" ${checked.includes(i) ? 'checked' : ''} data-idx="${i}">
                <span class="checklist-icon">${item.icon}</span>
                <span class="checklist-text">${item.text}</span>
            </label>
        `).join('');

        el.querySelectorAll('input[type=checkbox]').forEach(cb => {
            cb.addEventListener('change', () => {
                const idx = parseInt(cb.dataset.idx);
                let checked = JSON.parse(localStorage.getItem('healthchain_checklist') || '[]');
                if (cb.checked) { checked.push(idx); } else { checked = checked.filter(i => i !== idx); }
                localStorage.setItem('healthchain_checklist', JSON.stringify(checked));
                renderWellnessChecklist();
            });
        });
    }

    // Add goal modal
    const addGoalModal = document.getElementById('addGoalModal');
    document.getElementById('addGoalBtn')?.addEventListener('click', () => addGoalModal?.classList.add('show'));
    document.getElementById('closeGoalModal')?.addEventListener('click', () => addGoalModal?.classList.remove('show'));
    document.getElementById('cancelGoalModal')?.addEventListener('click', () => addGoalModal?.classList.remove('show'));
    document.getElementById('saveGoal')?.addEventListener('click', () => {
        const category = document.getElementById('goalCategory').value;
        const target = document.getElementById('goalTarget').value.trim();
        const deadline = document.getElementById('goalDeadline').value;
        if (!target) { showToast('Please enter a target', 'error'); return; }
        const icons = { steps: '🚶', water: '💧', exercise: '🏃', sleep: '😴', weight: '⚖️', calories: '🔥', meditation: '🧠', custom: '✏️' };
        healthGoals.push({ id: Date.now(), category, icon: icons[category], title: target, target, progress: 0, deadline: deadline || 'No deadline' });
        localStorage.setItem('healthchain_goals', JSON.stringify(healthGoals));
        renderGoals();
        addGoalModal?.classList.remove('show');
        showToast('Health goal added!', 'success');
        logActivity('🎯', `New goal: ${target}`);
        addHealthRecord('goal', `Set new goal: ${target}`, deadline || 'Ongoing');
    });

    // ==========================================================
    // ===== ACTIVITY TRACKER =====
    // ==========================================================
    let userActivities = JSON.parse(localStorage.getItem('healthchain_activities')) || [];

    function renderActivityPage() {
        // Calculate today's totals
        const today = new Date().toDateString();
        const todayActs = userActivities.filter(a => new Date(a.timestamp).toDateString() === today);

        let totalSteps = 0, totalCal = 0, totalDur = 0, totalWater = 0;
        todayActs.forEach(a => {
            totalSteps += a.steps || 0;
            totalCal += a.calories || 0;
            totalDur += a.duration || 0;
            if (a.type === 'water') totalWater += 1;
        });

        setElText('totalSteps', totalSteps.toLocaleString());
        setElText('totalCalBurned', totalCal);
        setElText('totalDuration', totalDur);
        setElText('totalWater', totalWater);

        // Progress bars
        setProgress('stepsProgress', totalSteps, 10000);
        setProgress('calProgress', totalCal, 500);
        setProgress('durProgress', totalDur, 60);
        setProgress('waterProgress', totalWater, 8);

        renderActivityLog();
    }

    function setProgress(id, current, goal) {
        const el = document.getElementById(id);
        if (el) el.style.width = Math.min(100, (current / goal) * 100) + '%';
    }

    function renderActivityLog() {
        const list = document.getElementById('activityLogList');
        if (!list) return;
        if (!userActivities.length) {
            list.innerHTML = '<div class="diet-empty"><div class="diet-empty-icon">🏃</div><h3>No Activities Logged</h3><p>Click "Log Activity" to record your exercise, walks, or water intake.</p></div>';
            return;
        }
        const actIcons = { walking: '🚶', running: '🏃', cycling: '🚴', swimming: '🏊', yoga: '🧘', gym: '🏋️', sports: '⚽', water: '💧', sleep: '😴', meditation: '🧠' };
        list.innerHTML = userActivities.slice(0, 20).map(a => `
            <div class="activity-log-item">
                <div class="activity-log-icon">${actIcons[a.type] || '🏃'}</div>
                <div class="activity-log-content">
                    <div class="activity-log-title">${a.type.charAt(0).toUpperCase() + a.type.slice(1)}${a.notes ? ' — ' + a.notes : ''}</div>
                    <div class="activity-log-meta">
                        ${a.duration ? '<span>⏱️ ' + a.duration + ' min</span>' : ''}
                        ${a.steps ? '<span>👣 ' + a.steps + ' steps</span>' : ''}
                        ${a.calories ? '<span>🔥 ' + a.calories + ' kcal</span>' : ''}
                        <span>• ${a.intensity}</span>
                    </div>
                </div>
                <div class="activity-log-time">${new Date(a.timestamp).toLocaleString()}</div>
            </div>
        `).join('');
    }

    // Log activity modal
    const logActModal = document.getElementById('logActivityModal');
    document.getElementById('logActivityBtn')?.addEventListener('click', () => logActModal?.classList.add('show'));
    document.getElementById('closeActivityModal')?.addEventListener('click', () => logActModal?.classList.remove('show'));
    document.getElementById('cancelActivityModal')?.addEventListener('click', () => logActModal?.classList.remove('show'));
    document.getElementById('saveActivity')?.addEventListener('click', () => {
        const type = document.getElementById('activityType').value;
        const duration = parseInt(document.getElementById('actDuration').value) || 0;
        const steps = parseInt(document.getElementById('actSteps').value) || 0;
        const calories = parseInt(document.getElementById('actCalories').value) || 0;
        const intensity = document.getElementById('actIntensity').value;
        const notes = document.getElementById('actNotes').value;

        if (!duration && type !== 'water') { showToast('Please enter duration', 'error'); return; }

        userActivities.unshift({ type, duration, steps, calories, intensity, notes, timestamp: new Date().toISOString() });
        localStorage.setItem('healthchain_activities', JSON.stringify(userActivities));
        renderActivityPage();
        logActModal?.classList.remove('show');
        showToast('Activity logged!', 'success');
        logActivity('🏃', `Logged: ${type} (${duration} min, ${calories} kcal)`);
        addHealthRecord('activity', `${type}: ${duration} min`, `${steps} steps, ${calories} kcal`);

        // Update goal progress
        healthGoals.forEach(g => {
            if (g.category === 'steps' && steps) g.progress = Math.min(100, g.progress + Math.round(steps / 100));
            if (g.category === 'exercise' && duration) g.progress = Math.min(100, g.progress + Math.round(duration / 0.6));
            if (g.category === 'water' && type === 'water') g.progress = Math.min(100, g.progress + 12.5);
        });
        localStorage.setItem('healthchain_goals', JSON.stringify(healthGoals));
    });

    document.getElementById('clearActivityLog')?.addEventListener('click', () => {
        userActivities = [];
        localStorage.setItem('healthchain_activities', JSON.stringify(userActivities));
        renderActivityPage();
        showToast('Activity log cleared', 'success');
    });

    // ==========================================================
    // ===== HEALTH HISTORY =====
    // ==========================================================
    let healthRecords = JSON.parse(localStorage.getItem('healthchain_healthrecords')) || [
        { id: 1, type: 'vitals', title: 'Initial vitals recorded', detail: 'HR: 72, SpO2: 98%, Temp: 36.6°C', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
        { id: 2, type: 'appointment', title: 'Consultation with Dr. Priya Sharma', detail: 'Cardiologist', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
        { id: 3, type: 'diet', title: 'Started weight loss diet plan', detail: '1800 kcal/day', timestamp: new Date(Date.now() - 86400000).toISOString() },
        { id: 4, type: 'activity', title: 'Morning walk completed', detail: '5000 steps, 200 kcal', timestamp: new Date(Date.now() - 3600000 * 4).toISOString() },
    ];

    function addHealthRecord(type, title, detail) {
        healthRecords.unshift({ id: Date.now(), type, title, detail, timestamp: new Date().toISOString() });
        if (healthRecords.length > 100) healthRecords.pop();
        localStorage.setItem('healthchain_healthrecords', JSON.stringify(healthRecords));
    }

    function renderHealthHistory(filter) {
        filter = filter || document.getElementById('historyFilter')?.value || 'all';
        const filtered = filter === 'all' ? healthRecords : healthRecords.filter(r => r.type === filter.replace('ies', 'y').replace(/s$/, ''));

        // Stats
        setElText('histTotalRecords', healthRecords.length);
        const uniqueDays = new Set(healthRecords.map(r => new Date(r.timestamp).toDateString()));
        setElText('histDaysTracked', uniqueDays.size);
        setElText('histAppointments', healthRecords.filter(r => r.type === 'appointment').length);
        setElText('histActivities', healthRecords.filter(r => r.type === 'activity').length);

        // Timeline
        const timeline = document.getElementById('historyTimeline');
        if (!timeline) return;
        const typeIcons = { vitals: '❤️', appointment: '📅', diet: '🥗', activity: '🏃', goal: '🎯' };
        const typeColors = { vitals: '#ef4444', appointment: '#3b82f6', diet: '#06d6a0', activity: '#f59e0b', goal: '#8b5cf6' };

        timeline.innerHTML = filtered.length ? filtered.map(r => `
            <div class="history-item">
                <div class="history-dot" style="background:${typeColors[r.type] || '#64748b'}"></div>
                <div class="history-connector"></div>
                <div class="history-card">
                    <div class="history-card-header">
                        <span>${typeIcons[r.type] || '📋'} ${r.title}</span>
                        <span class="history-time">${new Date(r.timestamp).toLocaleDateString()} ${new Date(r.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div class="history-card-detail">${r.detail || ''}</div>
                </div>
            </div>
        `).join('') : '<div class="notif-empty">No records found for selected filter</div>';
    }

    document.getElementById('historyFilter')?.addEventListener('change', () => renderHealthHistory());
    document.getElementById('exportHistoryBtn')?.addEventListener('click', () => {
        downloadJSON(healthRecords, 'health_history.json');
        showToast('Health history exported!', 'success');
    });

});
