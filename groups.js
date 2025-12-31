// ================== Elements ==================
const groupsContainer = document.getElementById('groupsContainer');
const addGroupBtn = document.getElementById('addGroupBtn');
const newGroupForm = document.getElementById('newGroupForm');
const groupNameInput = document.getElementById('groupNameInput');
const groupCountInput = document.getElementById('groupCountInput');
const addMembersBtn = document.getElementById('addMembersBtn');
const membersFormContainer = document.getElementById('membersFormContainer');
const saveGroupBtn = document.getElementById('saveGroupBtn');
const pageTitle = document.getElementById('pageTitle');

// ================== URL Params ==================
const urlParams = new URLSearchParams(window.location.search);
const category = urlParams.get('category') || 'B';
const subCategory = urlParams.get('subCategory') || 'B1';

// ================== Page Title ==================
// گرفتن دسته‌بندی‌ها و مکان‌ها از localStorage
let allCategories = JSON.parse(localStorage.getItem('mainCategories')) || [];
if (allCategories.length === 0) {
    // fallback: اگر localStorage خالی بود
    allCategories = [
        { id: 'A', name: 'رفت و آمد' },
        { id: 'B', name: 'خوراکی' },
        { id: 'C', name: 'سفر' },
        { id: 'D', name: 'کادو' },
        { id: 'E', name: 'هزینه‌های هفتگی و ماهانه' }
    ];
}

const categoryObj = allCategories.find(c => c.id === category) || { id: category, name: 'دسته‌بندی ناشناخته' };

// مکان‌ها
const placesKey = `places_${category}`;
let places = JSON.parse(localStorage.getItem(placesKey)) || [];
if (places.length === 0) {
    // fallback: اگر localStorage خالی بود
    places = [{ id: subCategory, name: 'مکان ناشناخته' }];
}
const subCategoryObj = places.find(p => p.id === subCategory) || { id: subCategory, name: 'مکان ناشناخته' };

// ست کردن عنوان صفحه
if (pageTitle) {
    pageTitle.textContent = `گروه‌های ${categoryObj.name}/${subCategoryObj.name}`;
}

// ================== Storage ==================
const storageKey = `groups_${category}_${subCategory}`;
let groups = [];

// ================== Default Groups ==================
const defaultGroups = [
    {
        name: "گروه شقایق",
        members: [
            { firstName: "زهرا", lastName: "اکبری", phone: "09120000000", email: "" },
            { firstName: "فاطمه", lastName: "حیدری", phone: "09350000000", email: "" },
            { firstName: "سارا", lastName: "یزدانی", phone: "09130000000", email: "" }
        ]
    },
    {
        name: "گروه سرو",
        members: [
            { firstName: "علی", lastName: "محمدی", phone: "09121234567", email: "" },
            { firstName: "مهدی", lastName: "کریمی", phone: "09201234567", email: "" }
        ]
    }
];

// ================== Load / Save ==================
function loadGroups() {
    const savedGroups = JSON.parse(localStorage.getItem(storageKey));
    if (savedGroups && Array.isArray(savedGroups)) {
        groups = savedGroups;
    } else {
        groups = defaultGroups;
        saveGroups();
    }
    renderGroups();
}

function saveGroups() {
    localStorage.setItem(storageKey, JSON.stringify(groups));
}

// ================== Render ==================
function renderGroups() {
    groupsContainer.innerHTML = "";

    groups.forEach((group, index) => {
        const div = document.createElement('div');
        div.className =
            "relative p-4 bg-[#fff5b3]/50 dark:bg-gray-700 rounded shadow transform transition duration-300 hover:scale-105";

        div.innerHTML = `
            <h2 class="font-bold text-lg">${group.name}</h2>
            <p><i class="fa fa-user"></i> تعداد اعضا: ${group.members.length}</p>

            <ul class="mt-2 list-disc list-inside mb-8">
                ${group.members
                .map(m => `<li>${m.firstName} ${m.lastName || ''}</li>`)
                .join('')}
            </ul>

            <input type="radio"
                   name="selectedGroup"
                   class="absolute bottom-3 left-3 scale-125 cursor-pointer">
        `;

        const radio = div.querySelector('input[type="radio"]');
        radio.addEventListener('change', () => {
            window.location.href =
                `expenses.html?category=${category}&subCategory=${subCategory}&groupIndex=${index}`;
        });

        groupsContainer.appendChild(div);
    });
}

// ================== Add Group ==================
addGroupBtn.addEventListener('click', () => {
    newGroupForm.classList.toggle('hidden');
});

// ================== Build Members Form ==================
addMembersBtn.addEventListener('click', () => {
    membersFormContainer.innerHTML = "";
    const count = parseInt(groupCountInput.value);

    if (isNaN(count) || count < 1) {
        alert('تعداد اعضا معتبر نیست!');
        return;
    }

    for (let i = 0; i < count; i++) {
        const memberDiv = document.createElement('div');
        memberDiv.className =
            "flex gap-2 flex-wrap bg-[#e2f0ff]/50 dark:bg-gray-600 p-2 rounded";

        memberDiv.innerHTML = `
            <input type="text" placeholder="نام" class="p-1 rounded border" required>
            <input type="text" placeholder="نام خانوادگی (اختیاری)" class="p-1 rounded border">
            <input type="tel" placeholder="شماره تلفن" class="p-1 rounded border">
            <input type="email" placeholder="ایمیل" class="p-1 rounded border">
        `;

        membersFormContainer.appendChild(memberDiv);
    }
});

// ================== Save New Group ==================
saveGroupBtn.addEventListener('click', () => {
    const groupName = groupNameInput.value.trim();
    const memberDivs = membersFormContainer.querySelectorAll('div');

    if (!groupName || memberDivs.length === 0) {
        alert('لطفاً نام گروه و اعضا را کامل وارد کنید');
        return;
    }

    const members = [];
    memberDivs.forEach(div => {
        const inputs = div.querySelectorAll('input');
        members.push({
            firstName: inputs[0].value.trim(),
            lastName: inputs[1].value.trim(),
            phone: inputs[2].value.trim(),
            email: inputs[3].value.trim()
        });
    });

    groups.push({ name: groupName, members });
    saveGroups();
    renderGroups();

    // reset form
    groupNameInput.value = "";
    groupCountInput.value = "";
    membersFormContainer.innerHTML = "";
    newGroupForm.classList.add('hidden');
});

// ================== Init ==================
window.addEventListener('load', loadGroups);
