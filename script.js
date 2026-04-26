/* ============================================
   LA VIOLETTE RESTAURANT - Main JavaScript
   Purple & Gold Theme (Full Version with Meal Images & Fixed Date)
   ============================================ */

$(document).ready(function() {
    
    // ========== Mobile Navigation Toggle ==========
    $('.nav-toggle').click(function() {
        $('.nav-links').toggleClass('active');
    });
    
    $('.nav-links a').click(function() {
        $('.nav-links').removeClass('active');
    });
    
    // ========== Mouse Glow Effect ==========
    $(document).mousemove(function(e) {
        $('.cursor-glow').css({
            left: e.pageX,
            top: e.pageY
        });
    });
    
    // ========== Toggle Meal Details with Image Support ==========
    $('.details-btn').click(function() {
        let mealId = $(this).data('id');
        let detailsPanel = $('#details-' + mealId);
        let button = $(this);
        
        detailsPanel.slideToggle(300, function() {
            if (detailsPanel.is(':visible')) {
                button.html('<i class="fas fa-times-circle"></i> إخفاء');
                button.css({
                    'background': '#d4af37',
                    'color': '#1a0b2e'
                });
                // Smooth scroll to image when opening details on desktop
                let mealImage = detailsPanel.find('.meal-image-detail img');
                if (mealImage.length && $(window).width() > 768) {
                    $('html, body').animate({
                        scrollTop: detailsPanel.offset().top - 100
                    }, 400);
                }
            } else {
                button.html('<i class="fas fa-info-circle"></i> التفاصيل');
                button.css({
                    'background': 'transparent',
                    'color': '#d4af37'
                });
            }
        });
    });
    
    // ========== Highlight Selected Meal Card ==========
    function updateCardHighlight() {
        $('.meal-card').each(function() {
            let checkbox = $(this).find('.meal-select');
            if (checkbox.is(':checked')) {
                $(this).css({
                    'border': '2px solid #d4af37',
                    'box-shadow': '0 0 20px rgba(212, 175, 55, 0.3)'
                });
            } else {
                $(this).css({
                    'border': '1px solid rgba(212, 175, 55, 0.2)',
                    'box-shadow': 'none'
                });
            }
        });
    }
    
    $('.meal-select').on('change', function() {
        updateCardHighlight();
    });
    
    // ========== Proceed Button ==========
    $('#proceedBtn').click(function() {
        let selectedMeals = [];
        
        $('.meal-select:checked').each(function() {
            selectedMeals.push({
                code: $(this).data('code'),
                price: parseInt($(this).data('price'))
            });
        });
        
        if (selectedMeals.length === 0) {
            showAlert('⚠️ تنبيه', 'الرجاء اختيار وجبة واحدة على الأقل قبل المتابعة');
            return;
        }
        
        sessionStorage.setItem('selectedMeals', JSON.stringify(selectedMeals));
        $('#orderForm').slideDown(500);
        
        $('html, body').animate({
            scrollTop: $('#orderForm').offset().top - 80
        }, 600);
    });
    
    // ========== Form Validation & Submit (DATE FIXED) ==========
    $('#submitOrder').click(function() {
        let fullName = $('#fullName').val().trim();
        let bankAccount = $('#bankAccount').val().trim();
        let orderDate = $('#orderDate').val().trim();
        let mobile = $('#mobile').val().trim();
        
        let isValid = true;
        let errors = [];
        
        // 1. Name validation (English only, first and last name with one space)
        let namePattern = /^[A-Za-z]+ [A-Za-z]+$/;
        if (!namePattern.test(fullName)) {
            errors.push('❌ الاسم الكامل: يجب أن يكون باللغة الإنجليزية مع مسافة واحدة (مثال: John Smith)');
            isValid = false;
        }
        
        // 2. Bank account validation (exactly 6 digits)
        let bankPattern = /^[0-9]{6}$/;
        if (!bankPattern.test(bankAccount)) {
            errors.push('❌ رقم الحساب المصرفي: يجب أن يكون 6 خانات رقمية بالضبط');
            isValid = false;
        }
        
        // 3. DATE validation - FIXED version (accepts any valid date in dd-mm-yyyy)
        let datePattern = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-([0-9]{4})$/;
        if (!datePattern.test(orderDate)) {
            errors.push('❌ تاريخ الطلب: يجب أن يكون بصيغة dd-mm-yyyy (مثال: 25-04-2026)');
            isValid = false;
        } else {
            let parts = orderDate.split('-');
            let day = parseInt(parts[0], 10);
            let month = parseInt(parts[1], 10);
            let year = parseInt(parts[2], 10);
            
            let dateObj = new Date(year, month - 1, day);
            let isValidDate = (dateObj.getDate() === day) && 
                              (dateObj.getMonth() === month - 1) && 
                              (dateObj.getFullYear() === year);
            
            if (!isValidDate || year < 1900 || year > 2100) {
                errors.push('❌ تاريخ الطلب: التاريخ غير صحيح (تأكد من اليوم والشهر والسنة)');
                isValid = false;
            }
        }
        
        // 4. Mobile validation (MTN or Syriatel)
        let mobileMTN = /^09[0-9]{8}$/;
        let mobileSyriatel = /^095[0-9]{7}$/;
        if (!mobileMTN.test(mobile) && !mobileSyriatel.test(mobile)) {
            errors.push('❌ رقم الموبايل: يجب أن يكون تابعاً لـ MTN (09xxxxxxxx) أو Syriatel (095xxxxxx)');
            isValid = false;
        }
        
        if (!isValid) {
            showAlert('❌ أخطاء في الإدخال', errors.join('\n'));
            return;
        }
        
        // Calculate invoice
        let selectedMeals = JSON.parse(sessionStorage.getItem('selectedMeals'));
        let total = 0;
        let mealList = [];
        
        for (let i = 0; i < selectedMeals.length; i++) {
            total += selectedMeals[i].price;
            mealList.push(`🍽️ ${selectedMeals[i].code} - ${selectedMeals[i].price.toLocaleString()} ل.س`);
        }
        
        let tax = total * 0.10;
        let netTotal = total - tax;
        
        let invoice = '';
        invoice += '═'.repeat(45) + '\n';
        invoice += '         🧾 LA VIOLETTE 🧾\n';
        invoice += '═'.repeat(45) + '\n\n';
        invoice += '📋 الوجبات المختارة:\n';
        invoice += mealList.join('\n') + '\n\n';
        invoice += '─'.repeat(45) + '\n';
        invoice += `💰 المجموع الإجمالي: ${total.toLocaleString()} ل.س\n`;
        invoice += `🧾 الضريبة (10%): ${tax.toLocaleString()} ل.س\n`;
        invoice += `🏷️ المبلغ الصافي: ${netTotal.toLocaleString()} ل.س\n`;
        invoice += '─'.repeat(45) + '\n\n';
        invoice += `👤 ${fullName}\n`;
        invoice += `📅 ${orderDate}\n`;
        invoice += `📱 ${mobile}\n\n`;
        invoice += '🙏 شكراً لاختياركم La Violette!\n';
        invoice += '═'.repeat(45);
        
        alert(invoice);
        
        // Reset form completely
        $('#customerForm')[0].reset();
        $('#orderForm').slideUp();
        $('.meal-select').prop('checked', false);
        updateCardHighlight();
        
        // Reset all details buttons and hide visible details panels
        $('.details-btn').each(function() {
            let id = $(this).data('id');
            $('#details-' + id).hide();
            $(this).html('<i class="fas fa-info-circle"></i> التفاصيل');
            $(this).css({
                'background': 'transparent',
                'color': '#d4af37'
            });
        });
        
        // Clear session storage
        sessionStorage.removeItem('selectedMeals');
    });
    
    // Helper function for alerts
    function showAlert(title, message) {
        alert(`${title}\n\n${message}`);
    }
    
    // ========== Smooth Scroll for Anchor Links ==========
    $('a[href^="#"]').click(function(e) {
        e.preventDefault();
        let target = $(this.hash);
        if (target.length) {
            $('html, body').animate({
                scrollTop: target.offset().top - 70
            }, 800);
        }
    });
});