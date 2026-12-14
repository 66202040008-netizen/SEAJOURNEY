document.addEventListener('DOMContentLoaded', () => {
    // 1. ระบบเปิด-ปิดเมนูบนมือถือ (Mobile Hamburger Menu)
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
    });

    // ปิดเมนูมือถือเมื่อคลิกเลือกลิงก์
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });

    // 2. ไฮไลต์เมนูอัตโนมัติเมื่อเลื่อนหน้าจอ (Scroll Spy)
    const sections = document.querySelectorAll('section[id], footer[id]');
    window.addEventListener('scroll', () => {
        let currentId = '';
        const scrollPosition = window.scrollY + 140;

        sections.forEach(section => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            if (scrollPosition >= top && scrollPosition < top + height) {
                currentId = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentId}`) {
                link.classList.add('active');
            }
        });
    });

    // 3. ระบบคำนวณราคาโปรโมชั่น (จองแพ็กเกจเดียวกันตั้งแต่ 2 คนขึ้นไป ลด 10% จากยอดรวม)
    const calcPackage = document.getElementById('calcPackage');
    const calcPeople = document.getElementById('calcPeople');
    const calcResult = document.getElementById('calcResult');

    function formatCurrency(num) {
        return num.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }

    function updatePromoCalculator() {
        const pricePerPerson = parseFloat(calcPackage.value) || 0;
        const people = Math.max(1, parseInt(calcPeople.value) || 1);
        const subtotal = pricePerPerson * people;

        if (people >= 2) {
            const discount = subtotal * 0.10;
            const total = subtotal - discount;
            calcResult.innerHTML = `
                <div>ยอดปกติ (${people} คน): <del>${formatCurrency(subtotal)} บาท</del></div>
                <div style="color: #C92A2A; font-weight: 600;">ส่วนลดโปรโมชั่น 10%: -${formatCurrency(discount)} บาท</div>
                <div style="color: #176B87; font-size: 1.1rem; font-weight: 700;">ยอดสุทธิ: ${formatCurrency(total)} บาท</div>
            `;
        } else {
            calcResult.innerHTML = `
                <div>ยอดรวม (1 คน): <strong>${formatCurrency(subtotal)} บาท</strong></div>
                <div style="color: #475569; font-size: 0.85rem;">*เพิ่มอีก 1 คน เพื่อรับส่วนลด 10% จากยอดรวมทันที</div>
            `;
        }
    }

    calcPackage.addEventListener('change', updatePromoCalculator);
    calcPeople.addEventListener('input', updatePromoCalculator);
    updatePromoCalculator();

    // 4. ระบบหน้าต่างจองแพ็กเกจ (Booking Modal)
    const bookingModal = document.getElementById('bookingModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const openBookingBtns = document.querySelectorAll('.open-booking-btn');
    const bookingPackageSelect = document.getElementById('bookingPackage');
    const bookingGuestsInput = document.getElementById('bookingGuests');
    const bookingDateInput = document.getElementById('bookingDate');
    const modalSummary = document.getElementById('modalSummary');
    const bookingForm = document.getElementById('bookingForm');

    // ตั้งค่าวันที่เดินทางเริ่มต้นเป็นวันพรุ่งนี้
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    bookingDateInput.min = tomorrow.toISOString().split('T')[0];
    bookingDateInput.value = tomorrow.toISOString().split('T')[0];

    function updateModalSummary() {
        const selectedOption = bookingPackageSelect.options[bookingPackageSelect.selectedIndex];
        const price = parseFloat(selectedOption.getAttribute('data-price')) || 0;
        const guests = Math.max(1, parseInt(bookingGuestsInput.value) || 1);
        const subtotal = price * guests;
        const hasDiscount = guests >= 2;
        const discount = hasDiscount ? subtotal * 0.10 : 0;
        const finalTotal = subtotal - discount;

        modalSummary.innerHTML = `
            <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                <span>ราคาปกติ (${guests} คน):</span>
                <span>${formatCurrency(subtotal)} บาท</span>
            </div>
            <div style="display:flex; justify-content:space-between; margin-bottom:6px; color:${hasDiscount ? '#C92A2A' : '#64748B'};">
                <span>ส่วนลดโปรโมชั่น (10% เมื่อจอง 2 คนขึ้นไป):</span>
                <span>${hasDiscount ? '-' + formatCurrency(discount) + ' บาท' : '0 บาท'}</span>
            </div>
            <div style="display:flex; justify-content:space-between; font-weight:700; color:#176B87; font-size:1.1rem; border-top:1px dashed #176B87; padding-top:6px;">
                <span>ยอดชำระสุทธิ:</span>
                <span>${formatCurrency(finalTotal)} บาท</span>
            </div>
        `;
    }

    openBookingBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const pkgName = btn.getAttribute('data-package');
            if (pkgName) {
                bookingPackageSelect.value = pkgName;
            }
            updateModalSummary();
            bookingModal.classList.add('active');
        });
    });

    closeModalBtn.addEventListener('click', () => {
        bookingModal.classList.remove('active');
    });

    bookingModal.addEventListener('click', (e) => {
        if (e.target === bookingModal) {
            bookingModal.classList.remove('active');
        }
    });

    bookingPackageSelect.addEventListener('change', updateModalSummary);
    bookingGuestsInput.addEventListener('input', updateModalSummary);

    // ส่งฟอร์มจองทริป
    bookingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const pkg = bookingPackageSelect.value;
        const date = bookingDateInput.value;
        const guests = bookingGuestsInput.value;
        const name = document.getElementById('customerName').value.trim();

        alert(
            `ขอบคุณคุณ ${name}!\n` +
            `ระบบได้รับข้อมูลการจองแพ็กเกจ "${pkg}"\n` +
            `วันที่เดินทาง: ${date} | จำนวน: ${guests} คน\n` +
            `เจ้าหน้าที่ SEA JOURNEY จะติดต่อกลับเพื่อยืนยันการจองโดยเร็วที่สุด`
        );

        bookingForm.reset();
        bookingDateInput.value = tomorrow.toISOString().split('T')[0];
        bookingGuestsInput.value = 2;
        bookingModal.classList.remove('active');
    });
});