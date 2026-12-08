if (!window.fixitPrefixInit) {
    window.fixitPrefixInit = true;

    const initFixitApp = () => {
        // 1. Mobile Menu Toggle Script
        const menuToggle = document.getElementById('menuToggle');
        const navMenu = document.getElementById('navMenu');

        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', (e) => {
                e.stopPropagation();
                navMenu.classList.toggle('active');
                menuToggle.innerHTML = navMenu.classList.contains('active') ? '✕' : '☰';
            });

            document.addEventListener('click', (e) => {
                if (!navMenu.contains(e.target) && !menuToggle.contains(e.target)) {
                    navMenu.classList.remove('active');
                    menuToggle.innerHTML = '☰';
                }
            });

            document.querySelectorAll('.nav-link, .phone-link-mobile, .btn-whatsapp-mobile').forEach(link => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('active');
                    menuToggle.innerHTML = '☰';
                });
            });
        }

        // 2. Mobile Video Playback Assurance
        const heroVideo = document.getElementById('heroVideo');
        if (heroVideo) {
            heroVideo.muted = true;
            heroVideo.loop = true;
            heroVideo.play().catch(() => {});
        }

        // 3. Tawaran Kami: Pilihan Pakej, Printing & Kiraan Harga WhatsApp
        let selectedPackage = null;
        let isPrintingSelected = false;

        function activatePrintingService() {
            const printingCard = document.getElementById('printingCard');
            const toggleBtn = document.getElementById('togglePrintingBtn');
            isPrintingSelected = true;
            if (printingCard) printingCard.classList.add('active');
            if (toggleBtn) toggleBtn.textContent = '✕ Batal Printing';
        }

        function updateOrderSummary() {
            const printTypeSelect = document.getElementById('printType');
            const pageCountInput = document.getElementById('pageCount');
            const deliveryRadios = document.querySelectorAll('input[name="deliveryMethod"]');
            const totalPriceDisplay = document.getElementById('totalPriceDisplay');
            const summaryNote = document.getElementById('summaryNote');
            const orderWhatsappBtn = document.getElementById('orderWhatsappBtn');

            let total = 0;
            let selectedItems = [];

            if (selectedPackage) {
                total += selectedPackage.price;
                selectedItems.push(`${selectedPackage.name} (RM${selectedPackage.price.toFixed(2)})`);
            }

            if (isPrintingSelected && printTypeSelect && pageCountInput) {
                const rate = parseFloat(printTypeSelect.value) || 0;
                const pages = Math.max(1, parseInt(pageCountInput.value, 10) || 1);
                const selectedOption = printTypeSelect.options[printTypeSelect.selectedIndex];
                const typeLabel = selectedOption ? (selectedOption.getAttribute('data-label') || selectedOption.textContent) : '';
                const printSubtotal = rate * pages;

                total += printSubtotal;
                selectedItems.push(`Servis Printing: ${typeLabel} x ${pages} helai (RM${printSubtotal.toFixed(2)})`);
            }

            let deliveryLabel = 'Walk-in / Drop-off (RM0.00 - Percuma)';
            let deliveryCost = 0;

            deliveryRadios.forEach(radio => {
                const parentLabel = radio.closest('.delivery-option');
                if (radio.checked) {
                    deliveryCost = parseFloat(radio.value) || 0;
                    deliveryLabel = radio.getAttribute('data-label') || '';
                    if (parentLabel) parentLabel.classList.add('selected');
                } else {
                    if (parentLabel) parentLabel.classList.remove('selected');
                }
            });

            if (selectedItems.length > 0) {
                total += deliveryCost;
            }

            if (totalPriceDisplay && summaryNote) {
                if (selectedItems.length === 0) {
                    totalPriceDisplay.textContent = 'RM0.00';
                    summaryNote.textContent = 'Sila pilih pakej servis atau servis printing di atas.';
                } else {
                    totalPriceDisplay.textContent = `RM${total.toFixed(2)}`;
                    summaryNote.textContent = `${selectedItems.join(' + ')} | ${deliveryLabel}`;
                }
            }

            if (orderWhatsappBtn) {
                let waMessage = "Hi Fix'it Prefix. Laptop clean like new?";
                if (selectedItems.length > 0) {
                    waMessage += "\n\nSaya ingin membuat tempahan:\n";
                    selectedItems.forEach(item => {
                        waMessage += `- ${item}\n`;
                    });
                    waMessage += `- Kaedah Penyerahan: ${deliveryLabel}\n`;
                    waMessage += `- Anggaran Jumlah: RM${total.toFixed(2)}`;
                }
                orderWhatsappBtn.href = `https://wa.me/60149967838?text=${encodeURIComponent(waMessage)}`;
            }
        }

        document.addEventListener('click', (e) => {
            const clickedCard = e.target.closest('.package-card');
            if (clickedCard) {
                const allCards = document.querySelectorAll('.package-card');
                const btn = clickedCard.querySelector('.package-btn');
                const pkgName = clickedCard.getAttribute('data-package');
                const pkgPrice = parseFloat(clickedCard.getAttribute('data-price')) || 0;

                if (clickedCard.classList.contains('selected')) {
                    clickedCard.classList.remove('selected');
                    if (btn) btn.textContent = 'Pilih Pakej';
                    selectedPackage = null;
                } else {
                    allCards.forEach(c => {
                        c.classList.remove('selected');
                        const b = c.querySelector('.package-btn');
                        if (b) b.textContent = 'Pilih Pakej';
                    });
                    clickedCard.classList.add('selected');
                    if (btn) btn.textContent = '✓ Dipilih (Klik untuk Batal)';
                    selectedPackage = { name: pkgName, price: pkgPrice };
                }

                updateOrderSummary();
                return;
            }

            const toggleBtn = e.target.closest('#togglePrintingBtn');
            const printingCard = document.getElementById('printingCard');
            if (toggleBtn && printingCard) {
                isPrintingSelected = !isPrintingSelected;
                printingCard.classList.toggle('active', isPrintingSelected);
                toggleBtn.textContent = isPrintingSelected
                    ? '✕ Batal Printing'
                    : 'Pilih Servis Printing';
                updateOrderSummary();
                return;
            }

            const clickedPrintingCard = e.target.closest('#printingCard');
            if (clickedPrintingCard && !isPrintingSelected) {
                activatePrintingService();
                updateOrderSummary();
            }
        });

        document.addEventListener('change', (e) => {
            if (e.target.matches('#printType, #pageCount')) {
                if (!isPrintingSelected) activatePrintingService();
                updateOrderSummary();
            }
            if (e.target.matches('input[name="deliveryMethod"]')) {
                updateOrderSummary();
            }
        });

        document.addEventListener('input', (e) => {
            if (e.target.matches('#pageCount')) {
                if (!isPrintingSelected) activatePrintingService();
                updateOrderSummary();
            }
        });

        updateOrderSummary();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initFixitApp);
    } else {
        initFixitApp();
    }
}