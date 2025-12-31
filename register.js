let $ = document;
const emailElem = $.querySelector("#email");
const userNameElem = $.querySelector("#text");
const userMassageElem = $.querySelector("#userMassage");
const phoneElem = $.querySelector("#phone");
const phoneMassageElem = $.querySelector("#phoneMassage");
const passwordElem = $.querySelector("#password");
const passwordMassageElem = $.querySelector("#passwordMassage");
const passwordCheckElem = $.querySelector("#checkPassword");
const passwordCheckMassageElem = $.querySelector("#passwordCheckMassage");
const createBtn = $.querySelector("#createBtn");
const firstNameElem = document.querySelector("#firstName");
const lastNameElem = document.querySelector("#lastName");


let flagUser = false, flagPhone = false, flagPass1 = false, flagPass2 = false;

// اعتبارسنجی فرم‌ها
userNameElem.addEventListener('keyup', () => {
    if (userNameElem.value.length < 2) {
        userMassageElem.innerHTML = "حداقل 2 کاراکتر وارد کنید";
        userMassageElem.style.color = "red";
        userMassageElem.style.display = "block";
        flagUser = false;
    } else {
        userMassageElem.innerHTML = "مقدار درست است";
        userMassageElem.style.color = "green";
        flagUser = true;
    }
});

phoneElem.addEventListener('keyup', () => {
    if (phoneElem.value.length === 11) {
        phoneMassageElem.innerHTML = "مقدار درست است";
        phoneMassageElem.style.color = "green";
        flagPhone = true;
    } else {
        phoneMassageElem.innerHTML = "حداقل 11 عدد وارد کنید";
        phoneMassageElem.style.color = "red";
        flagPhone = false;
    }
});

passwordElem.addEventListener('keyup', () => {
    if (passwordElem.value.length < 8) {
        passwordMassageElem.innerHTML = "حداقل 8 کاراکتر وارد کنید";
        passwordMassageElem.style.color = "red";
        flagPass1 = false;
    } else {
        passwordMassageElem.innerHTML = "مقدار درست است";
        passwordMassageElem.style.color = "green";
        flagPass1 = true;
    }
});

passwordCheckElem.addEventListener('keyup', () => {
    if (passwordCheckElem.value === passwordElem.value) {
        passwordCheckMassageElem.innerHTML = "رمز عبور صحیح است";
        passwordCheckMassageElem.style.color = "green";
        flagPass2 = true;
    } else {
        passwordCheckMassageElem.innerHTML = "رمز عبور مشابه نیست";
        passwordCheckMassageElem.style.color = "red";
        flagPass2 = false;
    }
});

// دکمه ثبت‌نام
createBtn.addEventListener('click', () => {
    if (flagUser && flagPhone && flagPass1 && flagPass2) {

        // گرفتن اطلاعات کاربر
        const newUser = {
            email: emailElem.value,
            username: userNameElem.value,
            first_name: firstNameElem.value,
            last_name: lastNameElem.value,
            phone: phoneElem.value,
            display_name: userNameElem.value
        };


        // ذخیره در لیست کاربران
        let users = JSON.parse(localStorage.getItem('users')) || [];
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        // ذخیره کاربر جاری
        localStorage.setItem('currentUser', JSON.stringify(newUser));

        alert('حساب کاربری شما با موفقیت ایجاد شد :)');
        window.location.href = 'profile.html';

    } else {
        alert('اطلاعات وارد شده صحیح نیست');
    }
});
