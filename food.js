const addPlaceBtn = document.getElementById('addPlaceBtn');
const newPlaceForm = document.getElementById('newPlaceForm');
const confirmBtn = document.getElementById('confirmBtn');
const newPlaceInput = document.getElementById('newPlaceInput');
const placesList = document.getElementById('placesList');

const categoryID = 'B'; // فرض کنیم خوراکی‌ها B

// زیرمجموعه‌های اولیه
let defaultPlaces = [
    { id: 'B1', name: 'رستوران' },
    { id: 'B2', name: 'کافه' },
    { id: 'B3', name: 'بوفه دانشگاه' },
    { id: 'B4', name: 'سوپرمارکت' }
];

let places = [];

// بارگذاری از LocalStorage
function loadPlaces() {
    const savedPlaces = JSON.parse(localStorage.getItem(`places_${categoryID}`));
    if (savedPlaces && Array.isArray(savedPlaces) && savedPlaces.length > 0) {
        places = savedPlaces;
    } else {
        places = defaultPlaces;
        localStorage.setItem(`places_${categoryID}`, JSON.stringify(places));
    }
    renderPlaces();
}

// ذخیره به LocalStorage
function savePlaces() {
    localStorage.setItem(`places_${categoryID}`, JSON.stringify(places));
}

// نمایش مکان‌ها
function renderPlaces() {
    placesList.innerHTML = "";
    places.forEach(place => {
        const li = document.createElement('li');
        li.className = "p-2 bg-white/80 dark:bg-gray-700 rounded shadow cursor-pointer hover:scale-105 transform transition duration-300";

        const a = document.createElement('a');
        a.href = `groups.html?category=${categoryID}&subCategory=${place.id}`;
        a.textContent = place.name;
        a.className = "hover:text-[#112244] dark:hover:text-[#cce7ff]";
        li.appendChild(a);
        placesList.appendChild(li);
    });
}

addPlaceBtn.addEventListener('click', () => {
    newPlaceForm.classList.toggle('hidden');
    newPlaceInput.focus();
});

confirmBtn.addEventListener('click', () => {
    const newPlace = newPlaceInput.value.trim();
    if (!newPlace) return;

    // تعیین ID یکتا برای مکان جدید
    const numbers = places
        .filter(p => p.id.startsWith(categoryID))
        .map(p => parseInt(p.id.slice(1)));
    const maxNumber = numbers.length ? Math.max(...numbers) : 0;
    const newID = `${categoryID}${maxNumber + 1}`;

    places.push({ id: newID, name: newPlace });
    savePlaces();
    renderPlaces();
    newPlaceInput.value = "";
    newPlaceForm.classList.add('hidden');
});

window.addEventListener('load', loadPlaces);
