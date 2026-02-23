$(document).ready(function () {
    // ====== Register Form Handler ======

    function showRegisterAlert(message, type) {
        $('#registerAlert')
            .removeClass('d-none alert-success alert-danger alert-warning')
            .addClass('alert-' + type)
            .text(message);
    }

    $('#registerBtn').on('click', function () {
        var name = $.trim($('#regName').val());
        var email = $.trim($('#regEmail').val());
        var password = $('#regPassword').val();
        var confirmPassword = $('#regConfirmPassword').val();

        // Client-side validation
        if (!name || !email || !password || !confirmPassword) {
            showRegisterAlert('Please fill in all fields.', 'warning');
            return;
        }

        var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showRegisterAlert('Please enter a valid email address.', 'warning');
            return;
        }

        if (password.length < 6) {
            showRegisterAlert('Password must be at least 6 characters.', 'warning');
            return;
        }

        if (password !== confirmPassword) {
            showRegisterAlert('Passwords do not match.', 'danger');
            return;
        }

        var $btn = $('#registerBtn');
        $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Signing Up...');

        $.ajax({
            url: 'http://localhost:8001/register.php',
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            data: JSON.stringify({
                name: name,
                email: email,
                password: password
            }),
            success: function (response) {
                if (response.success) {
                    showRegisterAlert('Registration successful! Switching to login...', 'success');
                    // After success, slide back to login panel
                    setTimeout(function () {
                        $('#authContainer').removeClass('right-panel-active');
                    }, 1500);
                } else {
                    showRegisterAlert(response.message || 'Registration failed.', 'danger');
                    $btn.prop('disabled', false).html('SIGN UP');
                }
            },
            error: function (xhr) {
                var msg = 'Server error. Please try again.';
                try {
                    var resp = JSON.parse(xhr.responseText);
                    if (resp.message) msg = resp.message;
                } catch (e) { }
                showRegisterAlert(msg, 'danger');
                $btn.prop('disabled', false).html('SIGN UP');
            }
        });
    });
});
