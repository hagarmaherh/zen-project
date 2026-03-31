const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
        e.preventDefault();

        let email = document.getElementById("loginEmail").value.trim();
        let password = document.getElementById("loginPassword").value.trim();

        if (email === "" || password === "") {
            showPopup("Please fill all fields");
            return;
        }

        let users = JSON.parse(localStorage.getItem("users")) || [];

        let validUser = users.find(user =>
            user.email === email && user.password === password
        );

        if (!validUser) {
            showPopup("Invalid email or password");
            return;
        }

        localStorage.setItem("currentUser", JSON.stringify(validUser));

        showPopup("Login successful");

        setTimeout(() => {
            window.location.href = "index.html";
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