// ---------- منوی کشویی ----------
const menuBtn = document.getElementById('menuBtn');
const menuBox = document.getElementById('menuBox');

menuBtn.addEventListener('click', () => {
    menuBox.classList.toggle('hidden');
});

// بستن منو اگر جای دیگر کلیک شد
window.addEventListener('click', function (e) {
    if (!menuBtn.contains(e.target) && !menuBox.contains(e.target)) {
        menuBox.classList.add('hidden');
    }
});

// ---------- حالت شب/روشن ----------
const switchElement = document.querySelector('.switch');
switchElement.addEventListener('click', function () {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

window.addEventListener('load', function () {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }
});

// ---------- آیکون پروفایل ----------
const profileIcon = document.getElementById('profileIcon');
profileIcon.addEventListener('click', () => {
    location.href = 'profile.html';
});

// ---------- دسته‌بندی‌ها ----------

// دسته‌بندی‌های ثابت با ID و آیکون مخصوص
let fixedCategories = [
    { id: 'A', name: 'رفت و آمد', icon: 'fa-car' },
    { id: 'B', name: 'خوراکی', icon: 'fa-cutlery' },
    { id: 'C', name: 'سفر', icon: 'fa-plane' },
    { id: 'D', name: 'هدیه', icon: 'fa-gift' },
    { id: 'E', name: 'هزینه‌های هفتگی و ماهانه', icon: 'fa-calendar' }
];

// دسته‌بندی‌های اضافه شده توسط کاربر
let userCategories = [];

// المان‌های فرم
const addCategoryMenu = document.getElementById('addCategoryMenu');
const newCategoryForm = document.getElementById('newCategoryForm');
const newCategoryInput = document.getElementById('newCategoryInput');
const confirmCategoryBtn = document.getElementById('confirmCategoryBtn');

const categoryLinks = {
    A: 'transport.html',
    B: 'food.html',
    C: 'trip.html',
    D: 'gift.html',
    E: 'groupsCharts.html'
};



// نمایش منوی کشویی با همه دسته‌بندی‌ها
function renderCategoriesMenu() {
    const addCategoryItem = document.getElementById('addCategoryMenu');

    // حذف دسته‌بندی‌های اضافه شده قبلی توسط کاربر
    Array.from(menuBox.children).forEach(child => {
        if (child.dataset && child.dataset.userCategory) {
            menuBox.removeChild(child);
        }
    });

    // اضافه کردن دسته‌بندی‌های ثابت با آیکون
    fixedCategories.forEach(cat => {
        let existingLink = Array.from(menuBox.children).find(
            el => el.dataset && el.dataset.categoryId === cat.id
        );
        if (!existingLink) {
            const a = document.createElement('a');
            a.href = categoryLinks[cat.id] || '#';

            a.className = "hover:text-blue-700 dark:hover:text-blue-300 transition flex items-center";

            // اضافه کردن آیکون مخصوص
            const icon = document.createElement('i');
            icon.className = `fa ${cat.icon} ml-2`;
            a.appendChild(icon);

            // اضافه کردن متن دسته‌بندی
            a.appendChild(document.createTextNode(cat.name));

            a.dataset.categoryId = cat.id;
            menuBox.insertBefore(a, addCategoryItem);
        }
    });

    // اضافه کردن دسته‌بندی‌های کاربر با آیکون ساده
    userCategories.forEach(cat => {
        const a = document.createElement('a');
        a.href = '#';
        a.className = "hover:text-blue-700 dark:hover:text-blue-300 transition flex items-center";

        // آیکون ساده برای دسته‌بندی کاربر
        const icon = document.createElement('i');
        icon.className = "fa fa-circle ml-2";
        a.appendChild(icon);

        a.appendChild(document.createTextNode(cat.name));
        a.dataset.userCategory = cat.id; // علامت گذاری برای حذف بعدی
        menuBox.insertBefore(a, addCategoryItem);
    });
}

// باز و بسته کردن فرم افزودن دسته‌بندی
addCategoryMenu.addEventListener('click', () => {
    newCategoryForm.classList.toggle('hidden');
    newCategoryInput.focus();
});

// اضافه کردن دسته‌بندی جدید با ID یکتا
confirmCategoryBtn.addEventListener('click', () => {
    const name = newCategoryInput.value.trim();
    if (!name) return;

    // تولید ID یکتا برای دسته‌بندی جدید
    const existingIds = userCategories.map(c => c.id);
    let newID = 'U1';
    if (existingIds.length > 0) {
        const numbers = existingIds.map(id => parseInt(id.slice(1)));
        newID = 'U' + (Math.max(...numbers) + 1);
    }

    userCategories.push({ id: newID, name: name });
    renderCategoriesMenu();
    newCategoryInput.value = "";
    newCategoryForm.classList.add('hidden');
});

// بارگذاری اولیه منوی کشویی
window.addEventListener('load', renderCategoriesMenu);
