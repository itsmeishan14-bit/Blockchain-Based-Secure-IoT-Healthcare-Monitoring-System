// ==========================================
// Blockchain IoT Healthcare - Auth Logic
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const loginHeader = document.getElementById('loginHeader');
    const signupHeader = document.getElementById('signupHeader');
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');

    // Add default admin if users array is empty
    const users = JSON.parse(localStorage.getItem('healthchain_users') || '[]');
    if (users.length === 0) {
        users.push({
            id: 'usr_demo123',
            name: 'Demo Doctor',
            email: 'demo@healthcare.org',
            role: 'doctor',
            password: btoa('demo123'),
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('healthchain_users', JSON.stringify(users));
    }

    // Check if user is already logged in
    const currentUser = localStorage.getItem('healthchain_user');
    if (currentUser) {
        window.location.href = 'dashboard.html';
        return;
    }

    // ===== Toggle between Login and Signup =====
    showSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.add('hidden');
        signupForm.classList.remove('hidden');
        loginHeader.classList.add('hidden');
        signupHeader.classList.remove('hidden');
    });

    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        signupHeader.classList.add('hidden');
        loginHeader.classList.remove('hidden');
    });

    // ===== Password Visibility Toggle =====
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const input = btn.parentElement.querySelector('input');
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = '🙈';
            } else {
                input.type = 'password';
                btn.textContent = '👁️';
            }
        });
    });

    // ===== Password Strength Meter =====
    const signupPassword = document.getElementById('signupPassword');
    const strengthBars = document.querySelectorAll('.strength-bar');
    const strengthText = document.querySelector('.strength-text');

    if (signupPassword) {
        signupPassword.addEventListener('input', () => {
            const val = signupPassword.value;
            const strength = calculateStrength(val);
            updateStrengthUI(strength);
        });
    }

    function calculateStrength(password) {
        let score = 0;
        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        return Math.min(score, 4);
    }

    function updateStrengthUI(score) {
        const levels = ['', 'weak', 'weak', 'medium', 'strong'];
        const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['', '#ef4444', '#ef4444', '#f59e0b', '#06d6a0'];

        strengthBars.forEach((bar, i) => {
            if (i < score) {
                bar.classList.add('active', levels[score]);
                bar.classList.remove('weak', 'medium', 'strong');
                bar.classList.add(levels[score]);
            } else {
                bar.classList.remove('active', 'weak', 'medium', 'strong');
            }
        });

        if (strengthText && score > 0) {
            strengthText.textContent = labels[score];
            strengthText.style.color = colors[score];
        } else if (strengthText) {
            strengthText.textContent = '';
        }
    }

    // ===== Login Handler =====
    loginBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        if (!email || !password) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        // Check stored users
        const users = JSON.parse(localStorage.getItem('healthchain_users') || '[]');
        const user = users.find(u => u.email === email && u.password === btoa(password));

        if (!user) {
            showToast('Invalid email or password', 'error');
            return;
        }

        // Set loading state
        loginBtn.classList.add('loading');

        setTimeout(() => {
            localStorage.setItem('healthchain_user', JSON.stringify({
                name: user.name,
                email: user.email,
                role: user.role,
                loginTime: new Date().toISOString()
            }));
            showToast('Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 800);
        }, 1200);
    });

    // ===== Signup Handler =====
    signupBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value.trim();
        const email = document.getElementById('signupEmail').value.trim();
        const role = document.getElementById('signupRole').value;
        const password = document.getElementById('signupPassword').value;
        const confirm = document.getElementById('signupConfirm').value;

        if (!name || !email || !role || !password || !confirm) {
            showToast('Please fill in all fields', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }

        if (password !== confirm) {
            showToast('Passwords do not match', 'error');
            return;
        }

        const users = JSON.parse(localStorage.getItem('healthchain_users') || '[]');
        if (users.find(u => u.email === email)) {
            showToast('An account with this email already exists', 'error');
            return;
        }

        signupBtn.classList.add('loading');

        setTimeout(() => {
            const newUser = {
                id: generateId(),
                name,
                email,
                role,
                password: btoa(password),
                createdAt: new Date().toISOString()
            };

            users.push(newUser);
            localStorage.setItem('healthchain_users', JSON.stringify(users));
            localStorage.setItem('healthchain_user', JSON.stringify({
                name: newUser.name,
                email: newUser.email,
                role: newUser.role,
                loginTime: new Date().toISOString()
            }));

            showToast('Account created! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 800);
        }, 1500);
    });

    // ===== Utilities =====
    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function generateId() {
        return 'usr_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    function showToast(message, type) {
        // Remove existing toast
        const existing = document.querySelector('.toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${message}`;
        document.body.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add('show');
        });

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ===== Forgot Password =====
    const forgotLink = document.getElementById('forgotLink');
    const forgotModal = document.getElementById('forgotModal');
    const forgotClose = document.getElementById('forgotClose');
    const forgotSubmit = document.getElementById('forgotSubmit');

    forgotLink?.addEventListener('click', (e) => {
        e.preventDefault();
        forgotModal?.classList.add('show');
    });

    forgotClose?.addEventListener('click', () => {
        forgotModal?.classList.remove('show');
    });

    forgotModal?.addEventListener('click', (e) => {
        if (e.target === forgotModal) forgotModal.classList.remove('show');
    });

    forgotSubmit?.addEventListener('click', () => {
        const email = document.getElementById('forgotEmail').value.trim();
        if (!email) {
            showToast('Please enter your email address', 'error');
            return;
        }
        if (!isValidEmail(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        showToast('Password reset link sent to ' + email + '!', 'success');
        setTimeout(() => forgotModal?.classList.remove('show'), 1500);
    });

    // Escape to close modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            forgotModal?.classList.remove('show');
        }
    });
});
