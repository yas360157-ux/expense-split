// ================= URL =================
const params = new URLSearchParams(window.location.search);
const category = params.get('category');
const subCategory = params.get('subCategory');
const groupIndex = params.get('groupIndex');

// ================= STORAGE KEYS =================
const groupsKey = `groups_${category}_${subCategory}`;
const expensesKey = `expenses_${category}_${subCategory}_${groupIndex}`;

// ================= DATA =================
const groups = JSON.parse(localStorage.getItem(groupsKey)) || [];
const group = groups[groupIndex];
let expenses = JSON.parse(localStorage.getItem(expensesKey)) || [];

// ================= ELEMENTS =================
const groupTitle = document.getElementById('groupTitle');
const membersList = document.getElementById('membersList');
const expenseForm = document.getElementById('expenseForm');
const payerName = document.getElementById('payerName');
const amountInput = document.getElementById('amountInput');
const customSplitForm = document.getElementById('customSplitForm');
const saveExpenseBtn = document.getElementById('saveExpenseBtn');
const calcBtn = document.getElementById('calcBtn');
const settleBtn = document.getElementById('settleBtn');
const resultModal = document.getElementById('resultModal');
const resultContent = document.getElementById('resultContent');

const reportBtn = document.getElementById('reportBtn');
const reportModal = document.getElementById('reportModal');
const reportContent = document.getElementById('reportContent');
const tomanPreview = document.getElementById('tomanPreview');



const expenseDate = document.getElementById('expenseDate');
const filterAllBtn = document.getElementById('filterAll');
const filterTodayBtn = document.getElementById('filterToday');


// ================= STATE =================
let payerIndex = null;
let paidTotals = {};
let balances = {};

// ================= INIT =================
groupTitle.textContent = `هزینه‌های ${group.name}`;

group.members.forEach((_, i) => {
    paidTotals[i] = 0;
    balances[i] = 0;
});

loadExpenses();
renderMembers();

// ================= FUNCTIONS =================
function loadExpenses() {
    // فقط هزینه‌های تسویه نشده را اعمال کن
    expenses.forEach(exp => {
        if (exp.settled) return;
        paidTotals[exp.payer] += exp.amount;
        Object.keys(exp.shares).forEach(i => {
            balances[i] += exp.shares[i];
        });
        balances[exp.payer] -= exp.amount;
    });
}

function saveExpenses() {
    localStorage.setItem(expensesKey, JSON.stringify(expenses));
}

function renderMembers() {
    membersList.innerHTML = "";

    group.members.forEach((m, i) => {
        const rawBalance = balances[i];
        const displayBalance = Number(rawBalance.toFixed(0));
        const displayPaid = Number(paidTotals[i].toFixed(0));

        let balanceClass = "bg-gray-100";
        if (rawBalance > 0) balanceClass = "bg-red-200 text-red-800";
        if (rawBalance < 0) balanceClass = "bg-green-200 text-green-800";

        const div = document.createElement('div');
        div.className =
            "grid grid-cols-4 gap-2 items-center bg-white/70 p-2 rounded";

        div.innerHTML = `
            <span>${m.firstName}</span>

            <button
                class="px-3 py-1 text-sm rounded-lg bg-[#ffd79b]/80 text-white
                       hover:bg-[#234577] transition active:scale-95">
                مادرخرج
            </button>

            <input readonly
                   value="${displayPaid.toLocaleString()} تومان"
                   class="p-1 rounded text-center bg-blue-100">

            <input readonly
                   value="${displayBalance.toLocaleString()} تومان"
                   class="p-1 rounded text-center ${balanceClass}">
        `;

        div.querySelector('button').onclick = () => {
            payerIndex = i;
            payerName.textContent = `پرداخت کننده: ${m.firstName}`;
            expenseForm.classList.remove('hidden');
            buildCustomSplit();

            // 👇 اضافه شود
            expenseDate.value = new Date().toISOString().split('T')[0];
        };


        membersList.appendChild(div);
    });
}

function buildCustomSplit() {
    customSplitForm.innerHTML = "";
    group.members.forEach((m, i) => {
        const row = document.createElement('div');
        row.className = "flex gap-2 items-center";

        row.innerHTML = `
            <span class="w-24">${m.firstName}</span>

            <div class="flex flex-col w-full">
                <div class="flex items-center gap-2">
                    <input type="number"
                           data-index="${i}"
                           class="p-1 rounded w-full split-input">
                    <span class="text-xs text-gray-600">ریال</span>
                </div>
                <span class="text-xs text-gray-700 mt-1 toman-preview">
                    معادل: ۰ تومان
                </span>
            </div>
        `;

        customSplitForm.appendChild(row);

        const input = row.querySelector('.split-input');
        const tomanSpan = row.querySelector('.toman-preview');

        input.addEventListener('input', () => {
            const rial = Number(input.value) || 0;
            const toman = Math.floor(rial / 10);
            tomanSpan.textContent = `معادل: ${toman.toLocaleString()} تومان`;
        });
    });
}

// ================= EVENTS =================
document.querySelectorAll('input[name="splitType"]').forEach(r => {
    r.addEventListener('change', e => {
        customSplitForm.classList.toggle(
            'hidden',
            e.target.value !== 'custom'
        );
    });
});

amountInput.addEventListener('input', () => {
    const rial = Number(amountInput.value) || 0;
    const toman = Math.floor(rial / 10);
    tomanPreview.textContent = `معادل: ${toman.toLocaleString()} تومان`;
});

// ================= SAVE EXPENSE =================
saveExpenseBtn.onclick = () => {
    let amount = Number(amountInput.value);
    if (!amount || payerIndex === null) return;

    // تبدیل ریال به تومان قبل از ذخیره
    amount = Math.floor(amount / 10);

    const splitType =
        document.querySelector('input[name="splitType"]:checked').value;

    let shares = {};

    if (splitType === "equal") {
        const per = Math.floor(amount / group.members.length);
        group.members.forEach((_, i) => shares[i] = per);

    } else {
        document
            .querySelectorAll('#customSplitForm input')
            .forEach(inp => {
                shares[inp.dataset.index] = Math.floor(Number(inp.value) / 10) || 0;
            });
    }

    const date = expenseDate.value || null;

    const now = new Date();
    const time = now.toLocaleTimeString('fa-IR', {
        hour: '2-digit',
        minute: '2-digit'
    });


    expenses.push({
        payer: payerIndex,
        amount,
        shares,
        settled: false,
        date,
        time,
        groupName: group.name
    });


    saveExpenses();

    paidTotals[payerIndex] += amount;
    Object.keys(shares).forEach(i => balances[i] += shares[i]);
    balances[payerIndex] -= amount;

    expenseForm.classList.add('hidden');
    amountInput.value = "";
    renderMembers();
};

// ================= CALCULATE =================
calcBtn.onclick = () => {
    resultContent.innerHTML = "";

    let debtors = [];
    let creditors = [];

    Object.keys(balances).forEach(i => {
        const b = balances[i];
        if (b > 0)
            debtors.push({ i: Number(i), amount: b });
        if (b < 0)
            creditors.push({ i: Number(i), amount: -b });
    });

    Object.keys(balances).forEach(i => {
        const b = balances[i];
        const p = document.createElement('p');
        if (b > 0) {
            p.textContent = `${group.members[i].firstName} بدهکار ${b.toLocaleString()} تومان`;
            p.className = "text-red-700";
        } else if (b < 0) {
            p.textContent = `${group.members[i].firstName} طلبکار ${(-b).toLocaleString()} تومان`;
            p.className = "text-green-700";
        } else {
            p.textContent = `${group.members[i].firstName} تسویه شده`;
            p.className = "text-gray-700";
        }
        resultContent.appendChild(p);
    });

    resultContent.appendChild(document.createElement('hr'));

    debtors.forEach(d => {
        creditors.forEach(c => {
            if (d.amount === 0 || c.amount === 0) return;

            const pay = Math.min(d.amount, c.amount);
            d.amount -= pay;
            c.amount -= pay;

            const line = document.createElement('p');
            line.textContent =
                `${group.members[d.i].firstName} ← ${group.members[c.i].firstName} : ${pay.toLocaleString()} تومان`;
            resultContent.appendChild(line);
        });
    });

    resultModal.classList.remove('hidden');
};

// ================= SETTLE =================
settleBtn.onclick = () => {
    const confirmSettle = confirm(
        "آیا مطمئن هستید؟\nبا این کار صفحه صفر می‌شود ولی گزارش هزینه‌ها باقی می‌ماند."
    );
    if (!confirmSettle) return;

    // علامت‌گذاری همه هزینه‌ها به عنوان تسویه شده
    expenses.forEach(exp => exp.settled = true);
    saveExpenses();

    // ریست وضعیت صفحه
    group.members.forEach((_, i) => {
        paidTotals[i] = 0;
        balances[i] = 0;
    });

    renderMembers();
    alert("تسویه حساب انجام شد. گزارش‌ها حفظ شدند.");
};

// ================= CLOSE MODALS =================
function closeModal() {
    resultModal.classList.add('hidden');
}

function closeReport() {
    reportModal.classList.add('hidden');
}


function renderReport(list) {
    reportContent.innerHTML = "";

    if (list.length === 0) {
        reportContent.innerHTML =
            "<p class='text-center text-gray-500'>موردی برای نمایش نیست</p>";
        return;
    }

    list.forEach((exp, index) => {
        const payerName = group.members[exp.payer].firstName;

        const wrapper = document.createElement('div');
        wrapper.className = "border rounded-lg p-3 bg-gray-50 space-y-2";

        const title = document.createElement('p');
        title.className = "font-semibold text-[#234577]";

        const dateText = exp.date
            ? ` | تاریخ: ${exp.date} ⏰ ${exp.time || ''}`
            : "";

        title.textContent =
            `هزینه ${index + 1} | پرداخت‌کننده: ${payerName} | مبلغ: ${exp.amount.toLocaleString()} تومان${dateText}`;

        wrapper.appendChild(title);

        const status = document.createElement('p');
        status.innerHTML = exp.settled
            ? "<span class='text-green-600'>✔ تسویه شده</span>"
            : "<span class='text-red-600'>✖ تسویه نشده</span>";
        wrapper.appendChild(status);

        const ul = document.createElement('ul');
        ul.className = "text-sm space-y-1 pr-4 list-disc";

        Object.keys(exp.shares).forEach(i => {
            const li = document.createElement('li');
            li.textContent =
                `${group.members[i].firstName} → سهم: ${Number(exp.shares[i]).toLocaleString()} تومان`;
            ul.appendChild(li);
        });

        wrapper.appendChild(ul);
        reportContent.appendChild(wrapper);
    });
}


// ================= REPORT =================
reportBtn.onclick = () => {
    reportContent.innerHTML = "";



    if (expenses.length === 0) {
        reportContent.innerHTML =
            "<p class='text-center text-gray-500'>هیچ هزینه‌ای ثبت نشده</p>";
        reportModal.classList.remove('hidden');
        return;
    }

    expenses.forEach((exp, index) => {
        const payerName = group.members[exp.payer].firstName;

        const wrapper = document.createElement('div');
        wrapper.className = "border rounded-lg p-3 bg-gray-50 space-y-2";

        const title = document.createElement('p');
        title.className = "font-semibold text-[#234577]";
        const dateText = exp.date
            ? ` | تاریخ: ${exp.date} ⏰ ${exp.time || ''}`
            : "";


        title.textContent =
            `هزینه ${index + 1} | پرداخت‌کننده: ${payerName} | مبلغ: ${exp.amount.toLocaleString()} تومان${dateText}`;

        wrapper.appendChild(title);

        const status = document.createElement('p');
        status.innerHTML = exp.settled
            ? "<span class='text-green-600'>✔ تسویه شده</span>"
            : "<span class='text-red-600'>✖ تسویه نشده</span>";
        wrapper.appendChild(status);

        const ul = document.createElement('ul');
        ul.className = "text-sm space-y-1 pr-4 list-disc";

        Object.keys(exp.shares).forEach(i => {
            const li = document.createElement('li');
            li.textContent =
                `${group.members[i].firstName} → سهم: ${Number(exp.shares[i]).toLocaleString()} تومان`;
            ul.appendChild(li);
        });

        wrapper.appendChild(ul);
        reportContent.appendChild(wrapper);
    });

    reportModal.classList.remove('hidden');
    renderReport(expenses);
    renderTimeChart(expenses);

};

function isToday(dateStr) {
    if (!dateStr) return false;
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
}

let timeChartInstance = null;

function renderTimeChart(list) {
    const ctx = document.getElementById('timeChart');
    if (!ctx) return;

    // پاک کردن نمودار قبلی
    if (timeChartInstance) {
        timeChartInstance.destroy();
    }

    const hoursMap = {};

    list.forEach(exp => {
        if (!exp.time) return;
        const hour = exp.time.split(':')[0];
        hoursMap[hour] = (hoursMap[hour] || 0) + exp.amount;
    });

    const labels = Object.keys(hoursMap).sort();
    const data = labels.map(h => hoursMap[h]);

    timeChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels.map(h => `${h}:00`),
            datasets: [{
                label: 'مجموع هزینه (تومان)',
                data
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            }
        }
    });
}


filterAllBtn.onclick = () => {
    filterAllBtn.classList.add('bg-[#4567aa]', 'text-white');
    filterTodayBtn.classList.remove('bg-[#4567aa]', 'text-white');
    filterTodayBtn.classList.add('bg-gray-300');

    renderReport(expenses);
    renderTimeChart(expenses);
};

filterTodayBtn.onclick = () => {
    filterTodayBtn.classList.add('bg-[#4567aa]', 'text-white');
    filterAllBtn.classList.remove('bg-[#4567aa]', 'text-white');
    filterAllBtn.classList.add('bg-gray-300');

    const todayList = expenses.filter(e => isToday(e.date));
    renderReport(todayList);
    renderTimeChart(todayList);
};


