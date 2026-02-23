$(document).ready(function () {
    // If already logged in, redirect to profile
    if (localStorage.getItem('session_token')) {
        window.location.href = 'profile.html';
        return;
    }

    var $container = $('#authContainer');

    // ====== Panel Switching (Sliding Animation) ======

    // "SIGN UP" button on right overlay → slide orange panel left, show register form
    $('#goToRegister').on('click', function () {
        $container.addClass('right-panel-active');
    });

    // "SIGN IN" button on left overlay → slide orange panel right, show login form
    $('#goToLogin').on('click', function () {
        $container.removeClass('right-panel-active');
    });

    // Mobile toggle links
    $('#mobileGoToRegister').on('click', function (e) {
        e.preventDefault();
        $container.addClass('right-panel-active');
    });

    $('#mobileGoToLogin').on('click', function (e) {
        e.preventDefault();
        $container.removeClass('right-panel-active');
    });

    // If URL has #signup hash, show the register panel immediately
    if (window.location.hash === '#signup') {
        $container.addClass('right-panel-active');
    }

    // ====== Login Form Handler ======

    function showLoginAlert(message, type) {
        $('#loginAlert')
            .removeClass('d-none alert-success alert-danger alert-warning')
            .addClass('alert-' + type)
            .text(message);
    }

    $('#loginBtn').on('click', function () {
        var email = $.trim($('#loginEmail').val());
        var password = $('#loginPassword').val();

        if (!email || !password) {
            showLoginAlert('Please fill in all fields.', 'warning');
            return;
        }

        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showLoginAlert('Please enter a valid email address.', 'warning');
            return;
        }

        var $btn = $('#loginBtn');
        $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Signing In...');

        $.ajax({
            url: 'http://localhost:8001/login.php',
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            data: JSON.stringify({
                email: email,
                password: password
            }),
            success: function (response) {
                if (response.success) {
                    localStorage.setItem('session_token', response.token);
                    localStorage.setItem('user_name', response.user_name);
                    localStorage.setItem('user_email', response.user_email);

                    showLoginAlert('Login successful! Redirecting...', 'success');
                    setTimeout(function () {
                        window.location.href = 'profile.html';
                    }, 1000);
                } else {
                    showLoginAlert(response.message || 'Login failed.', 'danger');
                    $btn.prop('disabled', false).html('SIGN IN');
                }
            },
            error: function (xhr) {
                var msg = 'Server error. Please try again.';
                try {
                    var resp = JSON.parse(xhr.responseText);
                    if (resp.message) msg = resp.message;
                } catch (e) { }
                showLoginAlert(msg, 'danger');
                $btn.prop('disabled', false).html('SIGN IN');
            }
        });
    });
});
