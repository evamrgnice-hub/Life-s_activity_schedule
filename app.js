/**
 * ⏰ Life Schedule Planner - Main Application
 * เว็บจัดสรรค์เวลาในชีวิต
 */

// ========================================
// 🗄️ Data Store
// ========================================
const STORAGE_KEY = 'lifeSchedulePlanner';

const defaultCategories = [
    { id: 'cat_1', name: 'การเรียน', icon: '📚', color: 0 },
    { id: 'cat_2', name: 'การงาน', icon: '💼', color: 1 },
    { id: 'cat_3', name: 'สุขภาพ', icon: '🏃', color: 2 },
    { id: 'cat_4', name: 'ครอบครัว', icon: '👨‍👩‍👧‍👦', color: 3 },
    { id: 'cat_5', name: 'พักผ่อน', icon: '😴', color: 4 },
    { id: 'cat_6', name: 'ออกกำลังกาย', icon: '💪', color: 5 },
    { id: 'cat_7', name: 'งานอดิเรก', icon: '🎮', color: 6 },
    { id: 'cat_8', name: 'อื่น ๆ', icon: '📌', color: 7 },
];

const timeTips = [
    { icon: '⏰', text: 'ใช้หลักการ 2 นาที — ถ้าทำได้ใน 2 นาที ทำเลยตอนนี้' },
    { icon: '🎯', text: 'จัดลำดับความสำคัญด้วย Eisenhower Matrix' },
    { icon: '🍅', text: 'ลองเทคนิค Pomodoro — ทำ 25 นาที พัก 5 นาที' },
    { icon: '📝', text: 'เขียน To-do List ก่อนนอนเพื่อเตรียมพร้อมวันถัดไป' },
    { icon: '🚫', text: 'ตั้งโหลด "ห้ามรบกวน" ตอนทำงานสำคัญ' },
    { icon: '📱', text: 'จำกัดเวลาใช้โซเชียลมีเดียให้น้อยลง' },
    { icon: '🌅', text: 'ตื่นเช้าให้เร็วขึ้น 30 นาที เพิ่มเวลาว่างตอนเช้า' },
    { icon: '🧘', text: 'ฝึกสมาธิวันละ 10 นาที เพื่อเพิ่มสมาธิในการทำงาน' },
    { icon: '💧', text: 'ดื่มน้ำให้เพียงพอ ช่วยให้สมองทำงานได้ดีขึ้น' },
];

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            return JSON.parse(raw);
        }
    } catch (e) {
        console.error('Failed to load data:', e);
    }
    return {
        categories: defaultCategories,
        events: [],
        tasks: [],
    };
}

function saveData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
        console.error('Failed to save data:', e);
    }
}

let appData = loadData();

// ========================================
// 🛠️ Utilities
// ========================================
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function formatTime(hour) {
    return `${String(hour).padStart(2, '0')}:00`;
}

function formatDate(date) {
    const d = new Date(date);
    const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
    const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
        'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    return `${days[d.getDay()]}ที่ ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatDateShort(date) {
    const d = new Date(date);
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

function getDateKey(date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getDayOffset(offset) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return d;
}

function getDayLabel(offset) {
    if (offset === 0) return 'วันนี้';
    if (offset === 1) return 'พรุ่งนี้';
    if (offset === -1) return 'เมื่อวาน';
    const d = getDayOffset(offset);
    const days = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'];
    return `วัน${days[d.getDay()]}`;
}

function getCategoryById(id) {
    return appData.categories.find(c => c.id === id) || appData.categories[appData.categories.length - 1];
}

// ========================================
// 🔔 Toast Notifications
// ========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    toast.innerHTML = `${icons[type] || ''} ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3000);
}

// ========================================
// 🧭 Navigation
// ========================================
let currentDayOffset = 0;
let currentTaskFilter = 'all';

function initNavigation() {
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const view = btn.dataset.view;
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            document.getElementById(`view-${view}`).classList.add('active');
            renderView(view);
        });
    });
}

function renderView(view) {
    switch (view) {
        case 'dashboard': renderDashboard(); break;
        case 'schedule': renderSchedule(); break;
        case 'tasks': renderTasks(); break;
        case 'categories': renderCategories(); break;
        case 'stats': renderStats(); break;
    }
}

// ========================================
// ⏰ Clock
// ========================================
function updateClock() {
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    const timeEl = document.getElementById('currentTime');
    const dateEl = document.getElementById('currentDate');
    if (timeEl) timeEl.textContent = timeStr;
    if (dateEl) dateEl.textContent = formatDate(now);
}

// ========================================
// 📊 Dashboard
// ========================================
function renderDashboard() {
    const tasks = appData.tasks;
    const events = appData.events;
    const todayKey = getDateKey(new Date());

    // Stats
    document.getElementById('totalTasks').textContent = tasks.length;
    document.getElementById('completedTasks').textContent = tasks.filter(t => t.completed).length;
    document.getElementById('pendingTasks').textContent = tasks.filter(t => !t.completed).length;
    document.getElementById('todayEvents').textContent = events.filter(e => e.date === todayKey).length;

    // Today's schedule
    const todayEvents = events
        .filter(e => e.date === todayKey)
        .sort((a, b) => a.startHour - b.startHour);

    const scheduleEl = document.getElementById('todaySchedule');
    if (todayEvents.length === 0) {
        scheduleEl.innerHTML = '<p class="empty-state">ยังไม่มีกิจกรรมวันนี้</p>';
    } else {
        scheduleEl.innerHTML = todayEvents.map(ev => {
            const cat = getCategoryById(ev.categoryId);
            return `
                <div class="today-event-item">
                    <span class="today-event-time">${formatTime(ev.startHour)} - ${formatTime(ev.endHour)}</span>
                    <span class="today-event-title">${ev.title}</span>
                    <span class="today-event-category">${cat.icon} ${cat.name}</span>
                </div>
            `;
        }).join('');
    }

    // Time chart
    renderTimeChart(events, todayKey);

    // Tips
    const tipsEl = document.getElementById('tipsGrid');
    const shuffled = [...timeTips].sort(() => Math.random() - 0.5).slice(0, 6);
    tipsEl.innerHTML = shuffled.map(tip => `
        <div class="tip-card">
            <div class="tip-icon">${tip.icon}</div>
            <div class="tip-text">${tip.text}</div>
        </div>
    `).join('');
}

function renderTimeChart(events, todayKey) {
    const chartEl = document.getElementById('timeChart');
    const todayEvents = events.filter(e => e.date === todayKey);

    if (todayEvents.length === 0) {
        chartEl.innerHTML = '<p class="empty-state">เพิ่มกิจกรรมเพื่อดูสัดส่วน</p>';
        return;
    }

    const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];
    const categoryHours = {};

    todayEvents.forEach(ev => {
        const hours = ev.endHour - ev.startHour;
        const catId = ev.categoryId;
        categoryHours[catId] = (categoryHours[catId] || 0) + hours;
    });

    const totalHours = Object.values(categoryHours).reduce((a, b) => a + b, 0);

    chartEl.innerHTML = Object.entries(categoryHours).map(([catId, hours]) => {
        const cat = getCategoryById(catId);
        const pct = (hours / 24) * 100;
        const colorIdx = cat.color % colors.length;
        return `
            <div class="chart-bar">
                <span class="chart-label">${cat.icon} ${cat.name}</span>
                <div class="chart-bar-track">
                    <div class="chart-bar-fill" style="width: ${pct}%; background: ${colors[colorIdx]};">
                        <span class="chart-bar-value">${hours} ชม.</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ========================================
// 📅 Schedule
// ========================================
function renderSchedule() {
    // Day label
    document.getElementById('selectedDayLabel').textContent = getDayLabel(currentDayOffset);

    // Day buttons
    document.querySelectorAll('.day-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentDayOffset = parseInt(btn.dataset.offset);
            renderSchedule();
        });
    });

    // Timeline
    const timelineEl = document.getElementById('scheduleTimeline');
    const selectedDate = getDayOffset(currentDayOffset);
    const dateKey = getDateKey(selectedDate);
    const dayEvents = appData.events.filter(e => e.date === dateKey);

    let html = '';
    for (let h = 0; h < 24; h++) {
        const hourEvents = dayEvents.filter(e => e.startHour <= h && e.endHour > h);
        const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

        html += `
            <div class="time-slot">
                <div class="time-label">${formatTime(h)}</div>
                <div class="time-content" data-hour="${h}">
                    ${hourEvents.map(ev => {
                        const cat = getCategoryById(ev.categoryId);
                        const colorIdx = cat.color % colors.length;
                        const isStart = ev.startHour === h;
                        return isStart ? `
                            <div class="time-event" style="background: ${colors[colorIdx]};">
                                <span class="event-title">${ev.title}</span>
                                <span class="event-duration">${ev.endHour - ev.startHour} ชม.</span>
                                <button class="event-delete" data-event-id="${ev.id}" title="ลบ">🗑️</button>
                            </div>
                        ` : '';
                    }).join('')}
                </div>
            </div>
        `;
    }
    timelineEl.innerHTML = html;

    // Click empty slot to add event
    document.querySelectorAll('.time-content').forEach(slot => {
        slot.addEventListener('click', (e) => {
            if (e.target === slot) {
                const hour = parseInt(slot.dataset.hour);
                openEventModal(null, dateKey, hour);
            }
        });
    });

    // Delete event
    document.querySelectorAll('.event-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const eventId = btn.dataset.eventId;
            appData.events = appData.events.filter(ev => ev.id !== eventId);
            saveData(appData);
            renderSchedule();
            showToast('ลบกิจกรรมแล้ว');
        });
    });
}

// ========================================
// ✅ Tasks
// ========================================
function renderTasks() {
    const searchTerm = document.getElementById('taskSearch')?.value?.toLowerCase() || '';
    let tasks = appData.tasks;

    // Filter
    if (currentTaskFilter === 'completed') tasks = tasks.filter(t => t.completed);
    else if (currentTaskFilter === 'pending') tasks = tasks.filter(t => !t.completed);

    // Search
    if (searchTerm) {
        tasks = tasks.filter(t => t.title.toLowerCase().includes(searchTerm) || (t.description || '').toLowerCase().includes(searchTerm));
    }

    // Sort: pending first, then by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    tasks.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
    });

    const listEl = document.getElementById('taskList');
    if (tasks.length === 0) {
        listEl.innerHTML = '<p class="empty-state">ยังไม่มีงาน กดปุ่ม "เพิ่มงาน" เพื่อเริ่มต้น!</p>';
        return;
    }

    const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

    listEl.innerHTML = tasks.map(task => {
        const cat = getCategoryById(task.categoryId);
        const colorIdx = cat.color % colors.length;
        const priorityLabels = { high: 'สูง', medium: 'ปานกลาง', low: 'ต่ำ' };
        return `
            <div class="task-item ${task.completed ? 'completed' : ''}" data-task-id="${task.id}">
                <div class="task-checkbox ${task.completed ? 'checked' : ''}" data-task-id="${task.id}">
                    ${task.completed ? '✓' : ''}
                </div>
                <div class="task-body">
                    <div class="task-title">${task.title}</div>
                    <div class="task-meta">
                        <span class="task-category-tag" style="background: ${colors[colorIdx]}22; color: ${colors[colorIdx]};">
                            ${cat.icon} ${cat.name}
                        </span>
                        <span class="task-priority priority-${task.priority}">
                            ${priorityLabels[task.priority]}
                        </span>
                        ${task.dueDate ? `<span>📅 ${formatDateShort(task.dueDate)}</span>` : ''}
                    </div>
                </div>
                <div class="task-actions">
                    <button class="task-action-btn edit" data-task-id="${task.id}" title="แก้ไข">✏️</button>
                    <button class="task-action-btn delete" data-task-id="${task.id}" title="ลบ">🗑️</button>
                </div>
            </div>
        `;
    }).join('');

    // Toggle complete
    document.querySelectorAll('.task-checkbox').forEach(cb => {
        cb.addEventListener('click', () => {
            const taskId = cb.dataset.taskId;
            const task = appData.tasks.find(t => t.id === taskId);
            if (task) {
                task.completed = !task.completed;
                saveData(appData);
                renderTasks();
                renderDashboard();
            }
        });
    });

    // Delete task
    document.querySelectorAll('.task-action-btn.delete').forEach(btn => {
        btn.addEventListener('click', () => {
            const taskId = btn.dataset.taskId;
            appData.tasks = appData.tasks.filter(t => t.id !== taskId);
            saveData(appData);
            renderTasks();
            renderDashboard();
            showToast('ลบงานแล้ว');
        });
    });

    // Edit task
    document.querySelectorAll('.task-action-btn.edit').forEach(btn => {
        btn.addEventListener('click', () => {
            const taskId = btn.dataset.taskId;
            const task = appData.tasks.find(t => t.id === taskId);
            if (task) openTaskModal(task);
        });
    });
}

// ========================================
// 🏷️ Categories
// ========================================
function renderCategories() {
    const gridEl = document.getElementById('categoryGrid');
    const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

    gridEl.innerHTML = appData.categories.map(cat => {
        const colorIdx = cat.color % colors.length;
        const eventCount = appData.events.filter(e => e.categoryId === cat.id).length;
        const taskCount = appData.tasks.filter(t => t.categoryId === cat.id).length;
        return `
            <div class="category-card cat-color-${colorIdx}" data-cat-id="${cat.id}">
                <button class="category-delete" data-cat-id="${cat.id}" title="ลบ">🗑️</button>
                <div class="category-icon">${cat.icon}</div>
                <div class="category-name">${cat.name}</div>
                <div class="category-count">${eventCount} กิจกรรม · ${taskCount} งาน</div>
            </div>
        `;
    }).join('');

    // Delete category
    document.querySelectorAll('.category-delete').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const catId = btn.dataset.catId;
            if (appData.categories.length <= 1) {
                showToast('ต้องมีหมวดหมู่อย่างน้อย 1 หมวด', 'error');
                return;
            }
            appData.categories = appData.categories.filter(c => c.id !== catId);
            saveData(appData);
            renderCategories();
            showToast('ลบหมวดหมู่แล้ว');
        });
    });
}

// ========================================
// 📈 Stats
// ========================================
function renderStats() {
    const tasks = appData.tasks;
    const events = appData.events;

    // Avg time per day
    const dateKeys = [...new Set(events.map(e => e.date))];
    const totalHours = events.reduce((sum, e) => sum + (e.endHour - e.startHour), 0);
    const avgHours = dateKeys.length > 0 ? (totalHours / dateKeys.length).toFixed(1) : 0;
    document.getElementById('avgTimePerDay').textContent = `${avgHours} ชั่วโมง`;

    // Best day
    const dayCount = {};
    events.forEach(e => {
        dayCount[e.date] = (dayCount[e.date] || 0) + 1;
    });
    const bestDayKey = Object.keys(dayCount).sort((a, b) => dayCount[b] - dayCount[a])[0];
    document.getElementById('bestDay').textContent = bestDayKey ? formatDate(bestDayKey) : '-';

    // Completion rate
    const completed = tasks.filter(t => t.completed).length;
    const rate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
    document.getElementById('completionRate').textContent = `${rate}%`;
    document.getElementById('completionBar').style.width = `${rate}%`;

    // Top category
    const catCount = {};
    events.forEach(e => { catCount[e.categoryId] = (catCount[e.categoryId] || 0) + 1; });
    const topCatId = Object.keys(catCount).sort((a, b) => catCount[b] - catCount[a])[0];
    const topCat = topCatId ? getCategoryById(topCatId) : null;
    document.getElementById('topCategory').textContent = topCat ? `${topCat.icon} ${topCat.name}` : '-';

    // Weekly chart
    renderWeeklyChart();
}

function renderWeeklyChart() {
    const chartEl = document.getElementById('weeklyChart');
    const days = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
    const today = new Date();
    const weekData = [];

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const key = getDateKey(d);
        const dayEvents = appData.events.filter(e => e.date === key);
        const hours = dayEvents.reduce((sum, e) => sum + (e.endHour - e.startHour), 0);
        weekData.push({
            label: days[d.getDay()],
            hours: hours,
        });
    }

    const maxHours = Math.max(...weekData.map(d => d.hours), 1);

    chartEl.innerHTML = weekData.map(d => {
        const height = (d.hours / maxHours) * 160;
        return `
            <div class="weekly-bar-group">
                <div class="weekly-bar" style="height: ${Math.max(height, 4)}px;">
                    <span class="weekly-bar-value">${d.hours > 0 ? d.hours + ' ชม.' : ''}</span>
                </div>
                <span class="weekly-bar-label">${d.label}</span>
            </div>
        `;
    }).join('');
}

// ========================================
// 📝 Modals
// ========================================
function openModal(title, bodyHtml, onSave) {
    const overlay = document.getElementById('modalOverlay');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = bodyHtml;

    overlay.classList.add('active');

    const saveBtn = document.getElementById('modalSaveBtn');
    if (saveBtn) {
        saveBtn.onclick = onSave;
    }
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
}

function openEventModal(event = null, dateKey = null, startHour = 9) {
    const isEdit = !!event;
    const colors = ['#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899', '#14b8a6'];

    const bodyHtml = `
        <div class="form-group">
            <label>ชื่อกิจกรรม</label>
            <input type="text" id="eventTitle" value="${event ? event.title : ''}" placeholder="เช่น เรียนภาษาอังกฤษ">
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>เวลาเริ่ม</label>
                <select id="eventStart">
                    ${Array.from({ length: 24 }, (_, i) => `<option value="${i}" ${event && event.startHour === i ? 'selected' : (!event && i === startHour ? 'selected' : '')}>${formatTime(i)}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>เวลาสิ้นสุด</label>
                <select id="eventEnd">
                    ${Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}" ${event && event.endHour === i + 1 ? 'selected' : (!event && i + 1 === startHour + 1 ? 'selected' : '')}>${formatTime(i + 1)}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>หมวดหมู่</label>
            <select id="eventCategory">
                ${appData.categories.map((c, i) => `<option value="${c.id}" ${event && event.categoryId === c.id ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
            </select>
        </div>
        <div class="form-group">
            <label>รายละเอียด (ไม่บังคับ)</label>
            <textarea id="eventDesc" placeholder="รายละเอียดเพิ่มเติม...">${event ? (event.description || '') : ''}</textarea>
        </div>
        <div class="form-actions">
            <button class="btn btn-secondary" id="modalCancelBtn">ยกเลิก</button>
            <button class="btn btn-primary" id="modalSaveBtn">${isEdit ? 'บันทึก' : 'เพิ่ม'}</button>
        </div>
    `;

    openModal(isEdit ? '✏️ แก้ไขกิจกรรม' : '➕ เพิ่มกิจกรรม', bodyHtml, () => {
        const title = document.getElementById('eventTitle').value.trim();
        if (!title) { showToast('กรุณาใส่ชื่อกิจกรรม', 'error'); return; }

        const startHour = parseInt(document.getElementById('eventStart').value);
        const endHour = parseInt(document.getElementById('eventEnd').value);
        if (endHour <= startHour) { showToast('เวลาสิ้นสุดต้องมากกว่าเวลาเริ่ม', 'error'); return; }

        const categoryId = document.getElementById('eventCategory').value;
        const description = document.getElementById('eventDesc').value.trim();

        if (isEdit) {
            event.title = title;
            event.startHour = startHour;
            event.endHour = endHour;
            event.categoryId = categoryId;
            event.description = description;
            showToast('แก้ไขกิจกรรมแล้ว');
        } else {
            appData.events.push({
                id: generateId(),
                title,
                startHour,
                endHour,
                categoryId,
                description,
                date: dateKey || getDateKey(getDayOffset(currentDayOffset)),
            });
            showToast('เพิ่มกิจกรรมแล้ว');
        }

        saveData(appData);
        closeModal();
        renderSchedule();
        renderDashboard();
    });

    document.getElementById('modalCancelBtn').onclick = closeModal;
}

function openTaskModal(task = null) {
    const isEdit = !!task;
    const priorityLabels = { high: '🔴 สูง', medium: '🟡 ปานกลาง', low: '🟢 ต่ำ' };

    const bodyHtml = `
        <div class="form-group">
            <label>ชื่องาน</label>
            <input type="text" id="taskTitle" value="${task ? task.title : ''}" placeholder="เช่น ทำการบ้านคณิต">
        </div>
        <div class="form-group">
            <label>รายละเอียด (ไม่บังคับ)</label>
            <textarea id="taskDesc" placeholder="รายละเอียดเพิ่มเติม...">${task ? (task.description || '') : ''}</textarea>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>หมวดหมู่</label>
                <select id="taskCategory">
                    ${appData.categories.map(c => `<option value="${c.id}" ${task && task.categoryId === c.id ? 'selected' : ''}>${c.icon} ${c.name}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>ความสำคัญ</label>
                <select id="taskPriority">
                    <option value="high" ${task && task.priority === 'high' ? 'selected' : ''}>🔴 สูง</option>
                    <option value="medium" ${task && task.priority === 'medium' ? 'selected' : (!task ? 'selected' : '')}>🟡 ปานกลาง</option>
                    <option value="low" ${task && task.priority === 'low' ? 'selected' : ''}>🟢 ต่ำ</option>
                </select>
            </div>
        </div>
        <div class="form-group">
            <label>กำหนดส่ง (ไม่บังคับ)</label>
            <input type="date" id="taskDueDate" value="${task && task.dueDate ? task.dueDate : ''}">
        </div>
        <div class="form-actions">
            <button class="btn btn-secondary" id="modalCancelBtn">ยกเลิก</button>
            <button class="btn btn-primary" id="modalSaveBtn">${isEdit ? 'บันทึก' : 'เพิ่ม'}</button>
        </div>
    `;

    openModal(isEdit ? '✏️ แก้ไขงาน' : '➕ เพิ่มงาน', bodyHtml, () => {
        const title = document.getElementById('taskTitle').value.trim();
        if (!title) { showToast('กรุณาใส่ชื่องาน', 'error'); return; }

        const description = document.getElementById('taskDesc').value.trim();
        const categoryId = document.getElementById('taskCategory').value;
        const priority = document.getElementById('taskPriority').value;
        const dueDate = document.getElementById('taskDueDate').value || null;

        if (isEdit) {
            task.title = title;
            task.description = description;
            task.categoryId = categoryId;
            task.priority = priority;
            task.dueDate = dueDate;
            showToast('แก้ไขงานแล้ว');
        } else {
            appData.tasks.push({
                id: generateId(),
                title,
                description,
                categoryId,
                priority,
                dueDate,
                completed: false,
                createdAt: new Date().toISOString(),
            });
            showToast('เพิ่มงานแล้ว');
        }

        saveData(appData);
        closeModal();
        renderTasks();
        renderDashboard();
    });

    document.getElementById('modalCancelBtn').onclick = closeModal;
}

function openCategoryModal() {
    const bodyHtml = `
        <div class="form-group">
            <label>ชื่อหมวดหมู่</label>
            <input type="text" id="catName" placeholder="เช่น การเงิน">
        </div>
        <div class="form-group">
            <label>ไอคอน (Emoji)</label>
            <input type="text" id="catIcon" placeholder="เช่น 💰" maxlength="4">
        </div>
        <div class="form-actions">
            <button class="btn btn-secondary" id="modalCancelBtn">ยกเลิก</button>
            <button class="btn btn-primary" id="modalSaveBtn">เพิ่ม</button>
        </div>
    `;

    openModal('➕ เพิ่มหมวดหมู่', bodyHtml, () => {
        const name = document.getElementById('catName').value.trim();
        const icon = document.getElementById('catIcon').value.trim() || '📌';

        if (!name) { showToast('กรุณาใส่ชื่อหมวดหมู่', 'error'); return; }

        appData.categories.push({
            id: generateId(),
            name,
            icon,
            color: appData.categories.length % 8,
        });

        saveData(appData);
        closeModal();
        renderCategories();
        showToast('เพิ่มหมวดหมู่แล้ว');
    });

    document.getElementById('modalCancelBtn').onclick = closeModal;
}

// ========================================
// 🎯 Event Listeners
// ========================================
function initEventListeners() {
    // Modal close
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === e.currentTarget) closeModal();
    });

    // Add buttons
    document.getElementById('addEventBtn').addEventListener('click', () => {
        const selectedDate = getDayOffset(currentDayOffset);
        const dateKey = getDateKey(selectedDate);
        openEventModal(null, dateKey, 9);
    });

    document.getElementById('addTaskBtn').addEventListener('click', () => openTaskModal());
    document.getElementById('addCategoryBtn').addEventListener('click', openCategoryModal);

    // Task search
    document.getElementById('taskSearch').addEventListener('input', () => renderTasks());

    // Task filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentTaskFilter = btn.dataset.filter;
            renderTasks();
        });
    });

    // Keyboard shortcut
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
}

// ========================================
// 🚀 Initialize App
// ========================================
function init() {
    initNavigation();
    initEventListeners();
    updateClock();
    setInterval(updateClock, 1000);
    renderDashboard();
}

document.addEventListener('DOMContentLoaded', init);
