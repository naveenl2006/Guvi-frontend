$(document).ready(function () {
    var token = localStorage.getItem('session_token');

    // If not logged in, redirect to login page
    if (!token) {
        window.location.href = 'login.html';
        return;
    }

    // Helper: show alert
    function showAlert(message, type) {
        $('#profileAlert')
            .removeClass('d-none alert-success alert-danger alert-warning')
            .addClass('alert-' + type)
            .text(message);

        // Auto-hide success alerts
        if (type === 'success') {
            setTimeout(function () {
                $('#profileAlert').addClass('d-none');
            }, 3000);
        }
    }

    // Load profile data on page load
    function loadProfile() {
        $.ajax({
            url: 'http://localhost:8001/profile.php',
            type: 'GET',
            dataType: 'json',
            headers: {
                'Authorization': 'Bearer ' + token
            },
            success: function (response) {
                if (response.success) {
                    var data = response.data;

                    // Set header display
                    $('#profileDisplayName').text(data.name || 'User');
                    $('#profileDisplayEmail').text(data.email || '');

                    // Set form fields (from MySQL)
                    $('#profileName').val(data.name || '');
                    $('#profileEmail').val(data.email || '');

                    // Set form fields (from MongoDB profile)
                    if (data.profile) {
                        $('#profileAge').val(data.profile.age || '');
                        $('#profileDob').val(data.profile.dob || '');
                        $('#profileContact').val(data.profile.contact || '');
                        $('#profileGender').val(data.profile.gender || '');
                        $('#profileAddress').val(data.profile.address || '');
                    }
                } else {
                    // Token invalid — clear and redirect
                    if (response.code === 'INVALID_TOKEN') {
                        localStorage.removeItem('session_token');
                        localStorage.removeItem('user_name');
                        localStorage.removeItem('user_email');
                        window.location.href = 'login.html';
                        return;
                    }
                    showAlert(response.message || 'Failed to load profile.', 'danger');
                }
            },
            error: function () {
                showAlert('Server error. Could not load profile.', 'danger');
            }
        });
    }

    // Load profile on page load
    loadProfile();

    // Update profile button click
    $('#updateProfileBtn').on('click', function () {
        var age = $.trim($('#profileAge').val());
        var dob = $.trim($('#profileDob').val());
        var contact = $.trim($('#profileContact').val());
        var gender = $('#profileGender').val();
        var address = $.trim($('#profileAddress').val());

        var $btn = $('#updateProfileBtn');
        $btn.prop('disabled', true).html('<span class="spinner-border spinner-border-sm me-2"></span>Updating...');

        $.ajax({
            url: 'http://localhost:8001/profile.php',
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            headers: {
                'Authorization': 'Bearer ' + token
            },
            data: JSON.stringify({
                age: age,
                dob: dob,
                contact: contact,
                gender: gender,
                address: address
            }),
            success: function (response) {
                if (response.success) {
                    showAlert('Profile updated successfully!', 'success');
                } else {
                    if (response.code === 'INVALID_TOKEN') {
                        localStorage.removeItem('session_token');
                        localStorage.removeItem('user_name');
                        localStorage.removeItem('user_email');
                        window.location.href = 'login.html';
                        return;
                    }
                    showAlert(response.message || 'Failed to update profile.', 'danger');
                }
                $btn.prop('disabled', false).html('<i class="fas fa-save me-2"></i>UPDATE PROFILE');
            },
            error: function () {
                showAlert('Server error. Please try again.', 'danger');
                $btn.prop('disabled', false).html('<i class="fas fa-save me-2"></i>UPDATE PROFILE');
            }
        });
    });

    // Logout button click
    $('#logoutBtn').on('click', function () {
        $.ajax({
            url: 'http://localhost:8001/profile.php',
            type: 'POST',
            dataType: 'json',
            contentType: 'application/json',
            headers: {
                'Authorization': 'Bearer ' + token
            },
            data: JSON.stringify({
                action: 'logout'
            }),
            complete: function () {
                // Always clear localStorage and redirect regardless of server response
                localStorage.removeItem('session_token');
                localStorage.removeItem('user_name');
                localStorage.removeItem('user_email');
                window.location.href = 'login.html';
            }
        });
    });
});
