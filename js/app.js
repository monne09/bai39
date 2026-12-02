// Phòng khám An Tâm - ES6+ Logic (Validation, LocalStorage, Custom Modal, Search, Status Update, Sort)
const STORAGE_KEY = "Phòng khám An Tâm_appointments";

// Khởi tạo dữ liệu mẫu nếu LocalStorage chưa có dữ liệu
function getAppointments() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
        try {
            return JSON.parse(raw);
        } catch (e) {
            return [];
        }
    }
    const sampleData = [
        {
            code: "CC-4821-03122026",
            fullName: "Nguyễn Minh Quân",
            phone: "0908123456",
            email: "minhquan@gmail.com",
            department: "Nội",
            visitDate: "2026-12-03",
            timeSlot: "Sáng (08:00 - 11:30)",
            symptoms: "Đau đầu nhẹ, mệt mỏi kéo dài 2 ngày",
            status: "Chờ xác nhận"
        },
        {
            code: "CC-7392-05122026",
            fullName: "Trần Thị Thu Hà",
            phone: "0912345678",
            email: "thuha.tran@gmail.com",
            department: "Răng Hàm Mặt",
            visitDate: "2026-12-05",
            timeSlot: "Chiều (13:30 - 17:00)",
            symptoms: "Đau răng khôn hàm dưới bên phải",
            status: "Đã xác nhận"
        },
        {
            code: "CC-1954-02122026",
            fullName: "Lê Hoàng Nam",
            phone: "0987654321",
            email: "hoangnam@gmail.com",
            department: "Nhi",
            visitDate: "2026-12-02",
            timeSlot: "Sáng (08:00 - 11:30)",
            symptoms: "Bé sốt nhẹ và ho khan",
            status: "Đã hủy"
        }
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleData));
    return sampleData;
}

function saveAppointments(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// Lấy ngày hôm nay theo định dạng YYYY-MM-DD (theo múi giờ máy người dùng)
function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Định dạng YYYY-MM-DD -> DD/MM/YYYY để hiển thị
function formatDisplayDate(isoDate) {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-");
    return `${d}/${m}/${y}`;
}

// Tạo mã lịch hẹn: CC-[Mã Ngẫu nhiên 4 chữ số]-[NgàyThángNăm]
function generateBookingCode(isoDate) {
    const random4 = Math.floor(1000 + Math.random() * 9000);
    const [y, m, d] = isoDate.split("-");
    return `CC-${random4}-${d}${m}${y}`;
}

// Chuyển đổi tab Client Portal <-> Admin Portal
function switchPortal(targetId) {
    document.querySelectorAll(".portal-section").forEach(sec => {
        sec.classList.toggle("active", sec.id === targetId);
    });
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.target === targetId);
    });
    if (targetId === "admin-portal") {
        renderTable();
    }
}

// Hiển thị lỗi cho từng trường
function setError(inputId, message) {
    const el = document.getElementById(inputId);
    const errEl = document.getElementById(`err-${inputId}`);
    if (el) el.classList.toggle("invalid", Boolean(message));
    if (errEl) errEl.textContent = message || "";
}

function clearAllErrors() {
    ["fullName", "phone", "email", "department", "visitDate", "timeSlot", "symptoms"].forEach(id => {
        setError(id, "");
    });
}

// Validate toàn bộ Form đặt lịch
function validateForm() {
    clearAllErrors();
    let isValid = true;

    const fullName = document.getElementById("fullName").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const department = document.getElementById("department").value;
    const visitDate = document.getElementById("visitDate").value;
    const timeSlotEl = document.querySelector('input[name="timeSlot"]:checked');
    const symptoms = document.getElementById("symptoms").value.trim();

    if (!fullName) {
        setError("fullName", "Vui lòng nhập họ tên bệnh nhân.");
        isValid = false;
    }

    // Regex số điện thoại Việt Nam: 10 chữ số, bắt đầu bằng số 0
    const vnPhoneRegex = /^0\d{9}$/;
    if (!phone) {
        setError("phone", "Vui lòng nhập số điện thoại.");
        isValid = false;
    } else if (!vnPhoneRegex.test(phone)) {
        setError("phone", "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0.");
        isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        setError("email", "Vui lòng nhập địa chỉ email.");
        isValid = false;
    } else if (!emailRegex.test(email)) {
        setError("email", "Địa chỉ email không hợp lệ.");
        isValid = false;
    }

    if (!department) {
        setError("department", "Vui lòng chọn khoa khám.");
        isValid = false;
    }

    const today = getTodayISO();
    if (!visitDate) {
        setError("visitDate", "Vui lòng chọn ngày khám.");
        isValid = false;
    } else if (visitDate < today) {
        setError("visitDate", "Không được chọn ngày trong quá khứ.");
        isValid = false;
    }

    if (!timeSlotEl) {
        setError("timeSlot", "Vui lòng chọn khung giờ khám.");
        isValid = false;
    }

    if (!symptoms) {
        setError("symptoms", "Vui lòng mô tả triệu chứng bệnh.");
        isValid = false;
    }

    return isValid;
}

// Hiển thị Custom Modal thành công
function showSuccessModal(appointment) {
    document.getElementById("modal-booking-code").textContent = appointment.code;
    document.getElementById("modal-booking-details").innerHTML = `
        <div><strong>Bệnh nhân:</strong> ${appointment.fullName}</div>
        <div><strong>Số điện thoại:</strong> ${appointment.phone}</div>
        <div><strong>Khoa khám:</strong> ${appointment.department}</div>
        <div><strong>Thời gian:</strong> ${formatDisplayDate(appointment.visitDate)} — ${appointment.timeSlot}</div>
    `;
    document.getElementById("success-modal").classList.add("show");
}

function hideSuccessModal() {
    document.getElementById("success-modal").classList.remove("show");
}

// Render bảng danh sách lịch hẹn + Thống kê
function renderTable() {
    const appointments = getAppointments();
    const searchKeyword = document.getElementById("search-input").value.trim().toLowerCase();
    const sortOrder = document.getElementById("sort-date").value;

    // Cập nhật thống kê
    document.getElementById("stat-total").textContent = appointments.length;
    document.getElementById("stat-pending").textContent = appointments.filter(a => a.status === "Chờ xác nhận").length;
    document.getElementById("stat-confirmed").textContent = appointments.filter(a => a.status === "Đã xác nhận").length;
    document.getElementById("stat-cancelled").textContent = appointments.filter(a => a.status === "Đã hủy").length;

    // Lọc theo Số điện thoại hoặc Mã lịch hẹn
    let filtered = appointments.filter(item => {
        if (!searchKeyword) return true;
        return (
            item.phone.toLowerCase().includes(searchKeyword) ||
            item.code.toLowerCase().includes(searchKeyword)
        );
    });

    // Sắp xếp theo Ngày khám (Tăng dần / Giảm dần)
    filtered.sort((a, b) => {
        return sortOrder === "asc"
            ? a.visitDate.localeCompare(b.visitDate)
            : b.visitDate.localeCompare(a.visitDate);
    });

    const tbody = document.getElementById("appointment-tbody");
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    Không tìm thấy lịch hẹn nào phù hợp.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const badgeClass =
            item.status === "Đã xác nhận" ? "status-confirmed" :
            item.status === "Đã hủy" ? "status-cancelled" : "status-pending";

        return `
            <tr>
                <td><span class="code-pill">${item.code}</span></td>
                <td>
                    <strong>${item.fullName}</strong><br>
                    <small style="color:#64748b">${item.email}</small>
                </td>
                <td>${item.phone}</td>
                <td>Khoa ${item.department}</td>
                <td>
                    <strong>${formatDisplayDate(item.visitDate)}</strong><br>
                    <small style="color:#64748b">${item.timeSlot}</small>
                </td>
                <td><span class="status-badge ${badgeClass}">${item.status}</span></td>
                <td>
                    <select class="status-select" data-code="${item.code}" aria-label="Thay đổi trạng thái">
                        <option value="Chờ xác nhận" ${item.status === "Chờ xác nhận" ? "selected" : ""}>Chờ xác nhận</option>
                        <option value="Đã xác nhận" ${item.status === "Đã xác nhận" ? "selected" : ""}>Đã xác nhận</option>
                        <option value="Đã hủy" ${item.status === "Đã hủy" ? "selected" : ""}>Đã hủy</option>
                    </select>
                </td>
            </tr>
        `;
    }).join("");
}

// Cập nhật trạng thái trực tiếp và lưu LocalStorage
function updateAppointmentStatus(code, newStatus) {
    const appointments = getAppointments();
    const target = appointments.find(item => item.code === code);
    if (target) {
        target.status = newStatus;
        saveAppointments(appointments);
        renderTable();
    }
}

// Khởi chạy sự kiện khi DOM sẵn sàng
document.addEventListener("DOMContentLoaded", () => {
    // Thiết lập ngày nhỏ nhất là hôm nay
    const visitDateInput = document.getElementById("visitDate");
    visitDateInput.min = getTodayISO();
    visitDateInput.value = getTodayISO();

    // Điều hướng tab
    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.addEventListener("click", () => switchPortal(btn.dataset.target));
    });

    // Submit form đặt lịch
    const form = document.getElementById("booking-form");
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        const visitDate = document.getElementById("visitDate").value;
        const newAppointment = {
            code: generateBookingCode(visitDate),
            fullName: document.getElementById("fullName").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            email: document.getElementById("email").value.trim(),
            department: document.getElementById("department").value,
            visitDate,
            timeSlot: document.querySelector('input[name="timeSlot"]:checked').value,
            symptoms: document.getElementById("symptoms").value.trim(),
            status: "Chờ xác nhận"
        };

        const appointments = getAppointments();
        appointments.unshift(newAppointment);
        saveAppointments(appointments);

        form.reset();
        visitDateInput.value = getTodayISO();
        clearAllErrors();
        showSuccessModal(newAppointment);
    });

    document.getElementById("reset-btn").addEventListener("click", () => {
        setTimeout(() => {
            visitDateInput.value = getTodayISO();
            clearAllErrors();
        }, 0);
    });

    // Sự kiện Modal
    document.getElementById("close-modal-btn").addEventListener("click", hideSuccessModal);
    document.getElementById("success-modal").addEventListener("click", (e) => {
        if (e.target.id === "success-modal") hideSuccessModal();
    });
    document.getElementById("goto-admin-btn").addEventListener("click", () => {
        hideSuccessModal();
        switchPortal("admin-portal");
    });
    document.getElementById("copy-code-btn").addEventListener("click", () => {
        const code = document.getElementById("modal-booking-code").textContent;
        navigator.clipboard?.writeText(code);
        const btn = document.getElementById("copy-code-btn");
        btn.textContent = "Đã sao chép ✓";
        setTimeout(() => { btn.textContent = "Sao chép mã"; }, 1800);
    });

    // Tìm kiếm & Sắp xếp ở Admin Portal
    document.getElementById("search-input").addEventListener("input", renderTable);
    document.getElementById("sort-date").addEventListener("change", renderTable);

    // Event delegation cho dropdown đổi trạng thái trên từng dòng bảng
    document.getElementById("appointment-tbody").addEventListener("change", (e) => {
        if (e.target.classList.contains("status-select")) {
            const code = e.target.dataset.code;
            const newStatus = e.target.value;
            updateAppointmentStatus(code, newStatus);
        }
    });

    // Render sẵn dữ liệu bảng
    renderTable();
});
