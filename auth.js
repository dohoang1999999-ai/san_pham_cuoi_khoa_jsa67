
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

// Lấy danh sách tài khoản
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("users")) || [];
    } catch {
        return [];
    }
}

// ĐĂNG KÝ
if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirm = document.getElementById("confirmPassword").value;

        if (password !== confirm) {
            alert("Mật khẩu nhập lại không khớp!");
            return;
        }

        const users = getUsers();

        if (users.some(u => u.email === email)) {
            alert("Email đã được đăng ký!");
            return;
        }

        users.push({
            name: name,
            email: email,
            password: password
        });

        try {
            localStorage.setItem("users", JSON.stringify(users));

            localStorage.setItem("currentUser", JSON.stringify({
                name: name,
                email: email
            }));

            alert("Đăng ký thành công!");
            window.location.href = "trangchu.html";
        } catch (error) {
            alert("Không thể lưu tài khoản!");
            console.error(error);
        }
    });
}

// ĐĂNG NHẬP
if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getUsers();

        const user = users.find(u =>
            u.email === email && u.password === password
        );

        if (!user) {
            alert("Email hoặc mật khẩu không chính xác!");
            return;
        }

        localStorage.setItem("currentUser", JSON.stringify({
            name: user.name,
            email: user.email
        }));

        alert("Đăng nhập thành công! Xin chào " + user.name);
        window.location.href = "trangchu.html";
    });
}