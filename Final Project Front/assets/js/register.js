const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(e) {
        e.preventDefault();

        let name = document.getElementById("name").value.trim();
        let email = document.getElementById("email").value.trim();
        let password = document.getElementById("password").value.trim();

        if (name === "" || email === "" || password === "") {
            showPopup("Please fill all fields");
            return;
        }

        if (!email.includes("@")) {
            showPopup("Invalid email");
            return;
        }

        if (password.length < 6) {
            showPopup("Password must be at least 6 characters");
            return;
        }

        let users = JSON.parse(localStorage.getItem("users")) || [];

        let exists = users.find(user => user.email === email);
        if (exists) {
            showPopup("Email already exists");
            return;
        }

        let user = { name, email, password };

        users.push(user);

        localStorage.setItem("users", JSON.stringify(users));

        showPopup("Account created successfully");

        setTimeout(() => {
            window.location.href = "signin.html";
        }, 1500);
    });
}

function showPopup(message) {
    document.getElementById("popupText").innerText = message;
    document.getElementById("popup").style.display = "flex";
}

function closePopup() {
    document.getElementById("popup").style.display = "none";
}