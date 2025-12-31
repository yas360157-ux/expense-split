const emailElem = document.querySelector("#email");
const passwordElem = document.querySelector("#password");
const passwordMsgElem = document.querySelector("#passwordMassage");
const loginBtn = document.querySelector("#loginBtn");

let flagPass = false;

passwordElem.addEventListener("keyup", () => {
    if (passwordElem.value.length < 8) {
        passwordMsgElem.innerHTML = "حداقل ۸ کاراکتر باشد";
        passwordMsgElem.style.color = "red";
        passwordMsgElem.style.display = "block";
        flagPass = false;
    } else {
        passwordMsgElem.innerHTML = "رمز عبور معتبر است";
        passwordMsgElem.style.color = "green";
        passwordMsgElem.style.display = "block";
        flagPass = true;
    }
});

loginBtn.addEventListener("click", () => {
    if (!flagPass) {
        alert("اطلاعات وارد شده صحیح نیست");
        return;
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === emailElem.value && u.password === passwordElem.value);

    if (user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
        alert("شما با موفقیت وارد شدید :)");
        window.location.href = 'profile.html';
    } else {
        alert("ایمیل یا رمز عبور اشتباه است");
    }
});
