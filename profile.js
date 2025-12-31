// ================== CURRENT USER ==================
const currentUser = JSON.parse(localStorage.getItem('currentUser')) || {};

// ================== ELEMENTS ==================
const usernameDiv = document.getElementById('username');
const emailDiv = document.getElementById('email');
const phoneDiv = document.getElementById('phone');
const displayNameDiv = document.getElementById('displayName');
const userGroupsUl = document.getElementById('userGroups');
const expensesTable = document.getElementById('expensesTable');
const userChartCanvas = document.getElementById('userChart');
const totalSpentDiv = document.getElementById('totalAmount'); // span مجموع
const filterSelect = document.getElementById('filterSelect'); // سلکت فیلتر: today/week/month/all
let userChartInstance = null;

// ================== LOAD CATEGORIES ==================
const mainCategories = JSON.parse(localStorage.getItem('mainCategories')) || [];
function getCategoryName(id) {
    return mainCategories.find(c => c.id === id)?.name || id;
}
function getSubCategoryName(catId, subId) {
    const places = JSON.parse(localStorage.getItem(`places_${catId}`)) || [];
    return places.find(p => p.id === subId)?.name || subId;
}

// ================== GROUP MEMBERS MAP ==================
const groupMembersMap = {};
function loadAllGroupsMap() {
    Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('groups_')) return;
        const groups = JSON.parse(localStorage.getItem(key)) || [];
        groups.forEach(g => {
            if (!groupMembersMap[g.name]) {
                groupMembersMap[g.name] = g.members || [];
            }
        });
    });
}

// ================== RENDER USER INFO ==================
function renderUserInfo() {
    if (!currentUser.username) {
        usernameDiv.textContent = 'کاربری وارد نشده';
        return;
    }
    usernameDiv.textContent = currentUser.username || '-';
    emailDiv.textContent = `ایمیل: ${currentUser.email || '-'}`;
    phoneDiv.textContent = `شماره تماس: ${currentUser.phone || '-'}`;
    displayNameDiv.textContent = `نام نمایشی در گروه‌ها: ${currentUser.displayName || currentUser.username}`;
}

// ================== FIND USER GROUPS ==================
function getUserGroups() {
    const groups = [];
    Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('groups_')) return;
        const groupList = JSON.parse(localStorage.getItem(key)) || [];
        groupList.forEach(g => {
            g.members.forEach(m => {
                const memberFullName = `${m.firstName} ${m.lastName}`;
                if ((memberFullName === currentUser.displayName || currentUser.username === memberFullName) && !groups.includes(g.name)) {
                    groups.push(g.name);
                }
            });
        });
    });
    return groups;
}

// ================== DATE FILTER ==================
function passDateFilter(dateStr) {
    if (!dateStr) return true;
    const d = new Date(dateStr);
    const now = new Date();
    const filter = filterSelect?.value || 'all';
    if (filter === 'today') return d.toDateString() === now.toDateString();
    if (filter === 'week') return (now - d) / 86400000 <= 7;
    if (filter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
}

// ================== FIND USER EXPENSES ==================
function getUserExpenses() {
    if (!currentUser.username && !currentUser.displayName) return [];

    const userFullName = currentUser.displayName || currentUser.username;
    const groups = getUserGroups();
    const expenses = [];

    Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('expenses_')) return;
        const allExpenses = JSON.parse(localStorage.getItem(key)) || [];

        allExpenses.forEach(exp => {
            if (!groups.includes(exp.groupName)) return;
            if (!passDateFilter(exp.date)) return;

            const members = groupMembersMap[exp.groupName] || [];
            const userIndex = members.findIndex(m => `${m.firstName} ${m.lastName}` === userFullName);
            if (userIndex === -1) return;

            if (exp.shares[userIndex] > 0) {
                expenses.push({
                    category: getCategoryName(key.split('_')[1]),
                    subCategory: getSubCategoryName(key.split('_')[1], key.split('_')[2]),
                    groupName: exp.groupName,
                    amount: exp.shares[userIndex],
                    date: exp.date,
                    time: exp.time
                });
            }
        });
    });

    return expenses;
}

// ================== RENDER GROUPS ==================
function renderGroups() {
    const groups = getUserGroups();
    userGroupsUl.innerHTML = '';
    if (groups.length === 0) {
        userGroupsUl.innerHTML = '<li class="text-red-600">عضو هیچ گروهی نیست</li>';
        return;
    }
    groups.forEach(g => {
        const li = document.createElement('li');
        li.textContent = g;
        userGroupsUl.appendChild(li);
    });
}

// ================== RENDER EXPENSES ==================
function renderExpenses() {
    const expenses = getUserExpenses();
    expensesTable.innerHTML = '';

    let totalSpent = 0;

    if (expenses.length === 0) {
        expensesTable.innerHTML = '<tr><td class="p-2 text-red-600" colspan="5">هیچ هزینه‌ای ثبت نشده</td></tr>';
    } else {
        expenses.forEach(e => {
            totalSpent += e.amount;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="border p-2">${e.category}</td>
                <td class="border p-2">${e.subCategory}</td>
                <td class="border p-2">${e.groupName}</td>
                <td class="border p-2">${e.amount.toLocaleString()}</td>
                <td class="border p-2">${e.date || ''}</td>
            `;
            expensesTable.appendChild(tr);
        });
    }

    if (totalSpentDiv) totalSpentDiv.textContent = totalSpent.toLocaleString();

    return expenses;
}

// ================== RENDER CHART ==================
function renderChart(expenses) {
    const totals = {};
    expenses.forEach(e => {
        if (!totals[e.groupName]) totals[e.groupName] = 0;
        totals[e.groupName] += e.amount;
    });

    const labels = Object.keys(totals);
    const data = Object.values(totals);

    if (userChartInstance) userChartInstance.destroy();

    userChartInstance = new Chart(userChartCanvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'سهم شما (تومان)',
                data,
                backgroundColor: labels.map(() => `hsl(${Math.random() * 360},70%,50%)`)
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

// ================== RENDER TIME CHART ==================
let timeChartInstance = null;
function renderTimeChart(expenses) {
    const ctx = document.getElementById('timeChart');
    if (!ctx) return;

    if (timeChartInstance) timeChartInstance.destroy();

    const dateMap = {};
    expenses.forEach(e => {
        if (!e.date) return;
        dateMap[e.date] = (dateMap[e.date] || 0) + e.amount;
    });

    const labels = Object.keys(dateMap).sort((a, b) => new Date(a) - new Date(b));
    const data = labels.map(d => dateMap[d]);

    timeChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [{
                label: 'مجموع هزینه‌ها (تومان)',
                data,
                borderColor: 'rgba(0, 123, 255, 1)',      // خط پررنگ (آبی)
                backgroundColor: 'rgba(0, 123, 255, 0.2)', // ناحیه زیر خط کمرنگ‌تر
                tension: 0.3,
                fill: true,
                pointRadius: 4,
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: true } },
            scales: {
                y: { beginAtZero: true },
                x: { title: { display: true, text: 'تاریخ' } }
            }
        }
    });

}

// ================== UPDATE ALL ==================
function updateExpensesAndCharts() {
    const expenses = renderExpenses();
    renderChart(expenses);
    renderTimeChart(expenses);
}

// ================== FILTER CHANGE ==================
if (filterSelect) {
    filterSelect.addEventListener('change', updateExpensesAndCharts);
}

// ================== INIT ==================
loadAllGroupsMap();
renderUserInfo();
renderGroups();
updateExpensesAndCharts();




//////////

const groupModal = document.getElementById('groupModal');
const groupModalTitle = document.getElementById('groupModalTitle');
const groupModalList = document.getElementById('groupModalList');

function renderGroups() {
    const groups = getUserGroups();
    userGroupsUl.innerHTML = '';
    if (groups.length === 0) {
        userGroupsUl.innerHTML = '<li class="text-red-600">عضو هیچ گروهی نیست</li>';
        return;
    }

    groups.forEach(gName => {
        const li = document.createElement('li');
        li.className = 'flex items-center gap-2 p-2  rounded-lg shadow cursor-default';

        // آیکون علامت سوال سمت چپ
        const icon = document.createElement('span');
        icon.innerHTML = '?';
        icon.className = 'w-5 h-5 flex items-center justify-center bg-red-600 text-white rounded-full text-xs cursor-pointer';
        icon.title = 'نمایش اعضای گروه';
        icon.onclick = () => showGroupModal(gName);

        // متن گروه
        const span = document.createElement('span');
        span.textContent = gName;
        span.className = 'font-medium text-white';

        li.appendChild(icon);
        li.appendChild(span);
        userGroupsUl.appendChild(li);
    });
}

// نمایش مودال اعضای گروه
function showGroupModal(groupName) {
    groupModalTitle.textContent = `اعضای گروه: ${groupName}`;
    groupModalList.innerHTML = '';
    const members = groupMembersMap[groupName] || [];
    if (members.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'اعضایی یافت نشد';
        groupModalList.appendChild(li);
    } else {
        members.forEach(m => {
            const li = document.createElement('li');
            li.textContent = `${m.firstName} ${m.lastName}`;
            groupModalList.appendChild(li);
        });
    }
    groupModal.classList.remove('hidden');
    groupModal.classList.add('flex');
}

// بستن مودال
function closeGroupModal() {
    groupModal.classList.add('hidden');
    groupModal.classList.remove('flex');
}
