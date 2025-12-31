// ================== ELEMENTS ==================
const groupSelect = document.getElementById('groupSelect');
const detailsTable = document.getElementById('detailsTable');
const pieCanvas = document.getElementById('pieChart');
const memberCanvas = document.getElementById('memberChart');
const modal = document.getElementById('detailsModal');
const modalTitle = document.getElementById('modalTitle');
const modalContent = document.getElementById('modalContent');
const filterBtns = document.querySelectorAll('.filterBtn');

let pieInstance = null;
let memberChartInstance = null;
let currentFilter = 'all';

// ================== LOAD CATEGORY NAMES ==================
// اطمینان از اینکه mainCategories همیشه شامل id و name واقعی هست
if (!localStorage.getItem('mainCategories')) {
    localStorage.setItem('mainCategories', JSON.stringify([
        { id: "A", name: "رفت و آمد" },
        { id: "B", name: "خوراکی" },
        { id: "C", name: "سفر" },
        { id: "D", name: "هدیه" },
        { id: "E", name: "هزینه‌های هفتگی و ماهانه" }
    ]));
}

const mainCategories = JSON.parse(localStorage.getItem('mainCategories')) || [];
function getCategoryName(id) {
    return mainCategories.find(c => c.id === id)?.name || id;
}
function getSubCategoryName(catId, subId) {
    const places = JSON.parse(localStorage.getItem(`places_${catId}`)) || [];
    return places.find(p => p.id === subId)?.name || subId;
}

// ================== GROUP MAP ==================
const groupMembersMap = {};
function loadAllGroups() {
    groupSelect.innerHTML = `<option value="">-- انتخاب گروه --</option>`;
    Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('groups_')) return;
        const groups = JSON.parse(localStorage.getItem(key)) || [];
        groups.forEach(g => {
            if (!groupMembersMap[g.name]) {
                groupMembersMap[g.name] = g.members || [];
                const opt = document.createElement('option');
                opt.value = g.name;
                opt.textContent = g.name;
                groupSelect.appendChild(opt);
            }
        });
    });
}

// ================== DATE FILTER ==================
function passFilter(exp) {
    if (!exp.date) return false;
    const d = new Date(exp.date);
    const now = new Date();
    if (currentFilter === 'today') return d.toDateString() === now.toDateString();
    if (currentFilter === 'week') return (now - d) / 86400000 <= 7;
    if (currentFilter === 'month') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
}

// ================== READ EXPENSES ==================
function getExpensesOfGroup(groupName) {
    const result = {};
    Object.keys(localStorage).forEach(key => {
        if (!key.startsWith('expenses_')) return;
        const parts = key.split('_');
        const catId = parts[1];
        const subId = parts[2];
        const expenses = JSON.parse(localStorage.getItem(key)) || [];
        expenses
            .filter(exp => exp.groupName === groupName && passFilter(exp))
            .forEach(exp => {
                const mainName = getCategoryName(catId);
                const subName = getSubCategoryName(catId, subId);
                const label = `${mainName} / ${subName}`;
                if (!result[label]) result[label] = [];
                result[label].push(exp);
            });
    });
    return result;
}

// ================== CHART ==================
function renderPie(dataMap) {
    if (pieInstance) pieInstance.destroy();
    const labels = Object.keys(dataMap);
    if (!labels.length) return;
    const data = labels.map(l => dataMap[l].reduce((s, e) => s + e.amount, 0));
    pieInstance = new Chart(pieCanvas, {
        type: 'pie',
        data: { labels, datasets: [{ data }] }
    });
}

// ================== TABLE ==================
function renderTable(dataMap) {
    detailsTable.innerHTML = "";
    Object.entries(dataMap).forEach(([cat, expenses]) => {
        const total = expenses.reduce((s, e) => s + e.amount, 0);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="border p-2">${cat}</td>
            <td class="border p-2">${total.toLocaleString()}</td>
            <td class="border p-2">
                <button class="text-blue-600 underline">نمایش</button>
            </td>`;
        tr.querySelector('button').onclick = () => showDetails(cat, expenses);
        detailsTable.appendChild(tr);
    });
}

// ================== MODAL ==================
function showDetails(category, expenses) {
    modalTitle.textContent = `جزئیات ${category}`;
    modalContent.innerHTML = "";
    const members = groupMembersMap[groupSelect.value] || [];
    const memberTotals = {};
    members.forEach((m, i) => memberTotals[i] = 0);

    expenses.forEach((e, i) => {
        const box = document.createElement('div');
        box.className = "border rounded-lg p-3 text-sm space-y-1 bg-white";
        let html = `<div class="font-bold text-gray-700">هزینه ${i + 1} – ${e.amount.toLocaleString()} تومان</div>`;
        if (e.date || e.time) html += `<div class="text-xs text-gray-500">${e.date || ''} ${e.time || ''}</div>`;
        html += `<div class="mt-2 space-y-1">`;
        Object.keys(e.shares).forEach(idx => {
            const member = members[idx];
            const name = member?.firstName || `نفر ${Number(idx) + 1}`;
            memberTotals[idx] += e.shares[idx];
            html += `<div class="flex justify-between bg-gray-100 rounded px-2 py-1">
                        <span>${name}</span>
                        <span>${e.shares[idx].toLocaleString()} تومان</span>
                    </div>`;
        });
        html += `</div>`;
        box.innerHTML = html;
        modalContent.appendChild(box);
    });

    // جمع کل سهم هر نفر
    const totalBox = document.createElement('div');
    totalBox.className = "mt-4 border-t pt-2 space-y-1";
    totalBox.innerHTML = '<div class="font-bold text-gray-700">جمع کل سهم هر نفر:</div>';
    Object.keys(memberTotals).forEach(idx => {
        const member = members[idx];
        const name = member?.firstName || `نفر ${Number(idx) + 1}`;
        totalBox.innerHTML += `<div class="flex justify-between bg-gray-200 rounded px-2 py-1">
                    <span>${name}</span>
                    <span>${memberTotals[idx].toLocaleString()} تومان</span>
                </div>`;
    });
    modalContent.appendChild(totalBox);
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeModal() {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
}

// ================== MEMBER CHART ==================
function renderMemberChart(expenses, members) {
    const totals = {};
    members.forEach((m, i) => totals[i] = 0);
    expenses.forEach(e => { Object.keys(e.shares).forEach(idx => totals[idx] += e.shares[idx]); });
    const labels = members.map(m => m.firstName || 'ناشناس');
    const data = Object.keys(totals).map(idx => totals[idx]);

    // رنگ های متفاوت برای هر ستون
    const backgroundColors = [
        'rgba(255, 99, 132, 0.7)',
        'rgba(54, 162, 235, 0.7)',
        'rgba(255, 206, 86, 0.7)',
        'rgba(75, 192, 192, 0.7)',
        'rgba(153, 102, 255, 0.7)',
        'rgba(255, 159, 64, 0.7)',
        'rgba(199, 199, 199, 0.7)'
    ];

    const colors = labels.map((_, i) => backgroundColors[i % backgroundColors.length]);

    if (memberChartInstance) memberChartInstance.destroy();
    memberChartInstance = new Chart(memberCanvas, {
        type: 'bar',
        data: { labels, datasets: [{ label: 'میزان سهم', data, backgroundColor: colors }] },
        options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }
    });
}


// ================== EVENTS ==================
groupSelect.addEventListener('change', () => {
    if (!groupSelect.value) return;
    const data = getExpensesOfGroup(groupSelect.value);
    renderPie(data);
    renderTable(data);
    const allExpenses = [].concat(...Object.values(data));
    const members = groupMembersMap[groupSelect.value] || [];
    renderMemberChart(allExpenses, members);
});

filterBtns.forEach(btn => {
    btn.onclick = () => {
        filterBtns.forEach(b => b.classList.replace('bg-blue-600', 'bg-gray-300'));
        btn.classList.replace('bg-gray-300', 'bg-blue-600');
        currentFilter = btn.dataset.filter;
        if (groupSelect.value) {
            const data = getExpensesOfGroup(groupSelect.value);
            renderPie(data);
            renderTable(data);
            const allExpenses = [].concat(...Object.values(data));
            const members = groupMembersMap[groupSelect.value] || [];
            renderMemberChart(allExpenses, members);
        }
    }
});

// ================== INIT ==================
loadAllGroups();
