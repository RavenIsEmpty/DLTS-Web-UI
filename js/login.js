document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');
    const togglePassword = document.getElementById('toggle-password');

    // Check if already logged in
    if (dataManager.isAuthenticated()) {
        window.location.href = 'index.html';
    }

    // Toggle password visibility
    togglePassword.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        togglePassword.classList.toggle('bi-eye');
        togglePassword.classList.toggle('bi-eye-slash');
    });

    // Handle form submission
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = emailInput.value;
        const password = passwordInput.value;

        const result = dataManager.login(email, password);

        if (result.success) {
            errorMessage.style.display = 'none';
            window.location.href = 'index.html';
        } else {
            errorMessage.textContent = result.message;
            errorMessage.style.display = 'block';

            // Shake effect for error
            const card = document.querySelector('.login-card');
            card.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(0)' }
            ], {
                duration: 400,
                easing: 'ease-in-out'
            });
        }
    });

    // Preset for demo/placeholder matches the mockup if needed
    // In the image, the email is koemsor@dlts and password dots
    emailInput.value = 'koemsor@dlts';
    passwordInput.value = '123';
});
