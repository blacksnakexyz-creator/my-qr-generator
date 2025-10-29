// QRForge - Main JavaScript File
// Professional QR Code Generator

// Global variables
let currentQR = null;
let currentQRData = null;
let batchEntries = [];
let recentCodes = JSON.parse(localStorage.getItem('recentCodes') || '[]');
let savedPresets = JSON.parse(localStorage.getItem('savedPresets') || '{}');

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    initializeParticleBackground();
    loadRecentCodes();
    setupCarousel();
});

// Initialize the application
function initializeApp() {
    console.log('QRForge initialized');
    updateInputFields('url');
    updateSizeDisplay();
    
    // Load saved preferences
    const prefs = JSON.parse(localStorage.getItem('qrPrefs') || '{}');
    if (prefs.size) {
        document.getElementById('qrSize').value = prefs.size;
        updateSizeDisplay();
    }
    if (prefs.foreground) {
        document.getElementById('foregroundColor').value = prefs.foreground;
    }
    if (prefs.background) {
        document.getElementById('backgroundColor').value = prefs.background;
    }
}

// Setup event listeners
function setupEventListeners() {
    // QR Type selector
    document.getElementById('qrType').addEventListener('change', function(e) {
        updateInputFields(e.target.value);
        validateInput();
    });
    
    // Size control
    document.getElementById('qrSize').addEventListener('input', function(e) {
        updateSizeDisplay();
        savePreferences();
        if (currentQR) {
            generateQR();
        }
    });
    
    // Color controls
    document.getElementById('foregroundColor').addEventListener('change', function() {
        savePreferences();
        if (currentQR) {
            generateQR();
        }
    });
    
    document.getElementById('backgroundColor').addEventListener('change', function() {
        savePreferences();
        if (currentQR) {
            generateQR();
        }
    });
    
    // Error level
    document.getElementById('errorLevel').addEventListener('change', function() {
        if (currentQR) {
            generateQR();
        }
    });
    
    // Batch mode toggle
    document.getElementById('batchMode').addEventListener('change', function(e) {
        const batchEntries = document.getElementById('batchEntries');
        if (e.target.checked) {
            batchEntries.classList.remove('hidden');
        } else {
            batchEntries.classList.add('hidden');
        }
    });
    
    // Add batch entry
    document.getElementById('addBatchEntry').addEventListener('click', addBatchEntry);
    
    // Generate button
    document.getElementById('generateBtn').addEventListener('click', generateQR);
    
    // Logo upload
    document.getElementById('logoUpload').addEventListener('click', function() {
        document.getElementById('logoFile').click();
    });
    
    document.getElementById('logoFile').addEventListener('change', handleLogoUpload);
    
    // Logo drag and drop
    const logoUpload = document.getElementById('logoUpload');
    logoUpload.addEventListener('dragover', function(e) {
        e.preventDefault();
        logoUpload.classList.add('border-teal-500', 'bg-teal-50');
    });
    
    logoUpload.addEventListener('dragleave', function(e) {
        e.preventDefault();
        logoUpload.classList.remove('border-teal-500', 'bg-teal-50');
    });
    
    logoUpload.addEventListener('drop', function(e) {
        e.preventDefault();
        logoUpload.classList.remove('border-teal-500', 'bg-teal-50');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            handleLogoFile(files[0]);
        }
    });
}

// Update input fields based on QR type
function updateInputFields(type) {
    const container = document.getElementById('inputFields');
    container.innerHTML = '';
    
    const fields = getFieldsForType(type);
    
    fields.forEach(field => {
        const fieldDiv = document.createElement('div');
        fieldDiv.innerHTML = `
            <label class="block text-sm font-medium text-gray-700 mb-2">${field.label}</label>
            <input type="${field.type}" id="${field.id}" placeholder="${field.placeholder}" 
                   class="input-field w-full px-4 py-3 rounded-lg focus:outline-none" 
                   ${field.required ? 'required' : ''}>
        `;
        container.appendChild(fieldDiv);
        
        // Add event listener for validation
        const input = document.getElementById(field.id);
        input.addEventListener('input', validateInput);
        input.addEventListener('blur', validateInput);
    });
}

// Get input fields for different QR types
function getFieldsForType(type) {
    const baseFields = {
        url: [
            { id: 'url', label: 'Website URL', type: 'url', placeholder: 'https://example.com', required: true }
        ],
        text: [
            { id: 'text', label: 'Text Content', type: 'textarea', placeholder: 'Enter your text here...', required: true }
        ],
        email: [
            { id: 'email', label: 'Email Address', type: 'email', placeholder: 'user@example.com', required: true },
            { id: 'subject', label: 'Subject (optional)', type: 'text', placeholder: 'Email subject', required: false },
            { id: 'body', label: 'Message (optional)', type: 'textarea', placeholder: 'Email message', required: false }
        ],
        phone: [
            { id: 'phone', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 123-4567', required: true }
        ],
        wifi: [
            { id: 'ssid', label: 'Network Name (SSID)', type: 'text', placeholder: 'MyWiFiNetwork', required: true },
            { id: 'password', label: 'Password', type: 'password', placeholder: 'WiFi password', required: false },
            { id: 'security', label: 'Security Type', type: 'select', placeholder: '', required: true }
        ],
        sms: [
            { id: 'smsNumber', label: 'Phone Number', type: 'tel', placeholder: '+1 (555) 123-4567', required: true },
            { id: 'smsMessage', label: 'Message', type: 'textarea', placeholder: 'SMS message', required: false }
        ],
        vcard: [
            { id: 'vcardName', label: 'Full Name', type: 'text', placeholder: 'John Doe', required: true },
            { id: 'vcardCompany', label: 'Company', type: 'text', placeholder: 'Company Name', required: false },
            { id: 'vcardTitle', label: 'Job Title', type: 'text', placeholder: 'Job Title', required: false },
            { id: 'vcardPhone', label: 'Phone', type: 'tel', placeholder: '+1 (555) 123-4567', required: false },
            { id: 'vcardEmail', label: 'Email', type: 'email', placeholder: 'john@example.com', required: false }
        ],
        event: [
            { id: 'eventTitle', label: 'Event Title', type: 'text', placeholder: 'Meeting Title', required: true },
            { id: 'eventStart', label: 'Start Date & Time', type: 'datetime-local', placeholder: '', required: true },
            { id: 'eventEnd', label: 'End Date & Time', type: 'datetime-local', placeholder: '', required: true },
            { id: 'eventLocation', label: 'Location', type: 'text', placeholder: 'Event location', required: false },
            { id: 'eventDescription', label: 'Description', type: 'textarea', placeholder: 'Event description', required: false }
        ]
    };
    
    return baseFields[type] || [];
}

// Validate input based on QR type
function validateInput() {
    const type = document.getElementById('qrType').value;
    const validationMessage = document.getElementById('validationMessage');
    const validationStatus = document.getElementById('validationStatus');
    
    let isValid = true;
    let message = '';
    
    switch (type) {
        case 'url':
            const url = document.getElementById('url')?.value;
            if (url) {
                const urlPattern = /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)$/;
                isValid = urlPattern.test(url);
                message = isValid ? 'Valid URL format' : 'Please enter a valid URL (include http:// or https://)';
            } else {
                message = 'Please enter a URL';
                isValid = false;
            }
            break;
            
        case 'email':
            const email = document.getElementById('email')?.value;
            if (email) {
                const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                isValid = emailPattern.test(email);
                message = isValid ? 'Valid email format' : 'Please enter a valid email address';
            } else {
                message = 'Please enter an email address';
                isValid = false;
            }
            break;
            
        case 'phone':
        case 'sms':
            const phone = document.getElementById(type === 'phone' ? 'phone' : 'smsNumber')?.value;
            if (phone) {
                const phonePattern = /^[\+]?[1-9][\d]{0,15}$/;
                isValid = phonePattern.test(phone.replace(/[\s\-\(\)]/g, ''));
                message = isValid ? 'Valid phone number' : 'Please enter a valid phone number';
            } else {
                message = 'Please enter a phone number';
                isValid = false;
            }
            break;
            
        default:
            const requiredFields = getFieldsForType(type).filter(field => field.required);
            const emptyFields = requiredFields.filter(field => {
                const input = document.getElementById(field.id);
                return !input || !input.value.trim();
            });
            
            isValid = emptyFields.length === 0;
            message = isValid ? 'Ready to generate QR code' : `Please fill in all required fields`;
    }
    
    // Update validation display
    validationMessage.textContent = message;
    validationStatus.className = isValid ? 'validation-success' : 'validation-error';
    
    // Enable/disable generate button
    const generateBtn = document.getElementById('generateBtn');
    generateBtn.disabled = !isValid;
    generateBtn.className = isValid ? 
        'btn-primary w-full py-3 rounded-lg font-semibold' : 
        'btn-primary w-full py-3 rounded-lg font-semibold opacity-50 cursor-not-allowed';
    
    return isValid;
}

// Generate QR code
function generateQR() {
    const type = document.getElementById('qrType').value;
    const isBatchMode = document.getElementById('batchMode').checked;
    
    if (isBatchMode) {
        generateBatchQR();
    } else {
        generateSingleQR();
    }
}

// Generate single QR code
function generateSingleQR() {
    const content = getQRContent();
    if (!content) return;
    
    const size = parseInt(document.getElementById('qrSize').value);
    const foreground = document.getElementById('foregroundColor').value;
    const background = document.getElementById('backgroundColor').value;
    const errorLevel = QRCode.CorrectLevel[document.getElementById('errorLevel').value];
    
    // Clear previous QR code
    const display = document.getElementById('qrDisplay');
    display.innerHTML = '';
    
    // Create new QR code
    try {
        currentQR = new QRCode(display, {
            text: content,
            width: size,
            height: size,
            colorDark: foreground,
            colorLight: background,
            correctLevel: errorLevel
        });
        
        currentQRData = {
            type: document.getElementById('qrType').value,
            content: content,
            size: size,
            foreground: foreground,
            background: background,
            errorLevel: errorLevel,
            timestamp: new Date().toISOString()
        };
        
        // Show quality indicator and download options
        showQualityIndicator();
        showDownloadOptions();
        
        // Add to recent codes
        addToRecentCodes(currentQRData);
        
        // Animate QR code appearance
        anime({
            targets: display.querySelector('img') || display.querySelector('canvas'),
            scale: [0.8, 1],
            opacity: [0, 1],
            duration: 600,
            easing: 'easeOutQuart'
        });
        
    } catch (error) {
        console.error('Error generating QR code:', error);
        showError('Failed to generate QR code. Please check your input.');
    }
}

// Generate batch QR codes
function generateBatchQR() {
    if (batchEntries.length === 0) {
        alert('Please add at least one batch entry');
        return;
    }
    
    // Create a container for batch results
    const batchContainer = document.createElement('div');
    batchContainer.className = 'grid grid-cols-2 gap-4 mt-4';
    
    batchEntries.forEach((entry, index) => {
        const qrContainer = document.createElement('div');
        qrContainer.className = 'text-center p-4 bg-gray-50 rounded-lg';
        qrContainer.innerHTML = `<p class="text-sm font-medium mb-2">${entry.name}</p>`;
        
        const size = parseInt(document.getElementById('qrSize').value);
        const foreground = document.getElementById('foregroundColor').value;
        const background = document.getElementById('backgroundColor').value;
        const errorLevel = QRCode.CorrectLevel[document.getElementById('errorLevel').value];
        
        try {
            new QRCode(qrContainer, {
                text: entry.content,
                width: size / 2,
                height: size / 2,
                colorDark: foreground,
                colorLight: background,
                correctLevel: errorLevel
            });
        } catch (error) {
            qrContainer.innerHTML += '<p class="text-red-500 text-xs">Failed to generate</p>';
        }
        
        batchContainer.appendChild(qrContainer);
    });
    
    const display = document.getElementById('qrDisplay');
    display.innerHTML = '<h3 class="text-lg font-semibold mb-4">Batch QR Codes</h3>';
    display.appendChild(batchContainer);
    
    // Show batch download option
    showBatchDownloadOptions();
}

// Get QR content based on type
function getQRContent() {
    const type = document.getElementById('qrType').value;
    
    switch (type) {
        case 'url':
            return document.getElementById('url').value;
            
        case 'text':
            return document.getElementById('text').value;
            
        case 'email':
            const email = document.getElementById('email').value;
            const subject = document.getElementById('subject').value;
            const body = document.getElementById('body').value;
            let mailto = `mailto:${email}`;
            if (subject || body) {
                mailto += '?';
                if (subject) mailto += `subject=${encodeURIComponent(subject)}`;
                if (subject && body) mailto += '&';
                if (body) mailto += `body=${encodeURIComponent(body)}`;
            }
            return mailto;
            
        case 'phone':
            return `tel:${document.getElementById('phone').value.replace(/\D/g, '')}`;
            
        case 'wifi':
            const ssid = document.getElementById('ssid').value;
            const password = document.getElementById('password').value;
            const security = document.getElementById('security')?.value || 'WPA';
            return `WIFI:T:${security};S:${ssid};P:${password};;`;
            
        case 'sms':
            const smsNumber = document.getElementById('smsNumber').value.replace(/\D/g, '');
            const smsMessage = document.getElementById('smsMessage').value;
            return `smsto:${smsNumber}:${smsMessage}`;
            
        case 'vcard':
            return generateVCard();
            
        case 'event':
            return generateEvent();
            
        default:
            return '';
    }
}

// Generate VCard content
function generateVCard() {
    const name = document.getElementById('vcardName').value;
    const company = document.getElementById('vcardCompany').value;
    const title = document.getElementById('vcardTitle').value;
    const phone = document.getElementById('vcardPhone').value;
    const email = document.getElementById('vcardEmail').value;
    
    let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
    vcard += `FN:${name}\n`;
    if (company) vcard += `ORG:${company}\n`;
    if (title) vcard += `TITLE:${title}\n`;
    if (phone) vcard += `TEL:${phone}\n`;
    if (email) vcard += `EMAIL:${email}\n`;
    vcard += 'END:VCARD';
    
    return vcard;
}

// Generate Event content
function generateEvent() {
    const title = document.getElementById('eventTitle').value;
    const start = document.getElementById('eventStart').value;
    const end = document.getElementById('eventEnd').value;
    const location = document.getElementById('eventLocation').value;
    const description = document.getElementById('eventDescription').value;
    
    let event = 'BEGIN:VEVENT\n';
    event += `SUMMARY:${title}\n`;
    event += `DTSTART:${start.replace(/[-:]/g, '').replace('T', 'T')}00Z\n`;
    event += `DTEND:${end.replace(/[-:]/g, '').replace('T', 'T')}00Z\n`;
    if (location) event += `LOCATION:${location}\n`;
    if (description) event += `DESCRIPTION:${description}\n`;
    event += 'END:VEVENT';
    
    return event;
}

// Add batch entry
function addBatchEntry() {
    const type = document.getElementById('qrType').value;
    const content = getQRContent();
    
    if (!content) {
        alert('Please fill in the content for the batch entry');
        return;
    }
    
    const entry = {
        id: Date.now(),
        type: type,
        content: content,
        name: `Entry ${batchEntries.length + 1}`
    };
    
    batchEntries.push(entry);
    updateBatchList();
    
    // Clear input fields
    const inputs = document.querySelectorAll('#inputFields input, #inputFields textarea');
    inputs.forEach(input => input.value = '');
}

// Update batch list display
function updateBatchList() {
    const batchList = document.getElementById('batchList');
    batchList.innerHTML = '';
    
    batchEntries.forEach(entry => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'batch-entry p-3 flex justify-between items-center';
        entryDiv.innerHTML = `
            <div>
                <p class="text-sm font-medium">${entry.name}</p>
                <p class="text-xs text-gray-500">${entry.content.substring(0, 30)}...</p>
            </div>
            <button onclick="removeBatchEntry(${entry.id})" class="text-red-500 hover:text-red-600">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
            </button>
        `;
        batchList.appendChild(entryDiv);
    });
}

// Remove batch entry
function removeBatchEntry(id) {
    batchEntries = batchEntries.filter(entry => entry.id !== id);
    updateBatchList();
}

// Show quality indicator
function showQualityIndicator() {
    const qualityIndicator = document.getElementById('qualityIndicator');
    qualityIndicator.classList.remove('hidden');
    
    // Animate appearance
    anime({
        targets: qualityIndicator,
        opacity: [0, 1],
        translateY: [-10, 0],
        duration: 400,
        easing: 'easeOutQuart'
    });
}

// Show download options
function showDownloadOptions() {
    const downloadOptions = document.getElementById('downloadOptions');
    downloadOptions.classList.remove('hidden');
    
    // Animate appearance
    anime({
        targets: downloadOptions,
        opacity: [0, 1],
        translateY: [20, 0],
        duration: 600,
        delay: 200,
        easing: 'easeOutQuart'
    });
}

// Show batch download options
function showBatchDownloadOptions() {
    // Similar to showDownloadOptions but for batch mode
    const downloadOptions = document.getElementById('downloadOptions');
    downloadOptions.classList.remove('hidden');
    downloadOptions.innerHTML = `
        <button onclick="downloadBatchQR()" class="btn-primary w-full py-2 px-4 rounded-lg text-sm font-medium">
            Download All as ZIP
        </button>
    `;
}

// Download QR code
function downloadQR(format) {
    if (!currentQR) {
        alert('Please generate a QR code first');
        return;
    }
    
    const canvas = document.querySelector('#qrDisplay canvas');
    const img = document.querySelector('#qrDisplay img');
    
    if (format === 'png') {
        if (canvas) {
            const link = document.createElement('a');
            link.download = `qrcode-${Date.now()}.png`;
            link.href = canvas.toDataURL();
            link.click();
        } else if (img) {
            const link = document.createElement('a');
            link.download = `qrcode-${Date.now()}.png`;
            link.href = img.src;
            link.click();
        }
    } else if (format === 'svg') {
        // For SVG export, we'd need to create an SVG version
        // This is a simplified implementation
        alert('SVG export feature coming soon!');
    } else if (format === 'pdf') {
        // For PDF export, we'd typically use a library like jsPDF
        alert('PDF export feature coming soon!');
    }
}

// Download batch QR codes
function downloadBatchQR() {
    alert('Batch download feature coming soon!');
}

// Add to recent codes
function addToRecentCodes(qrData) {
    const recentCode = {
        ...qrData,
        id: Date.now(),
        preview: generateQRPreview(qrData)
    };
    
    recentCodes.unshift(recentCode);
    recentCodes = recentCodes.slice(0, 10); // Keep only last 10
    
    localStorage.setItem('recentCodes', JSON.stringify(recentCodes));
    updateRecentCodesCarousel();
}

// Generate QR preview for recent codes
function generateQRPreview(qrData) {
    // Create a small canvas for preview
    const canvas = document.createElement('canvas');
    canvas.width = 100;
    canvas.height = 100;
    
    // This would normally generate the actual QR code
    // For now, return a placeholder
    return canvas.toDataURL();
}

// Load recent codes
function loadRecentCodes() {
    updateRecentCodesCarousel();
}

// Update recent codes carousel
function updateRecentCodesCarousel() {
    const carouselList = document.getElementById('recentCodesList');
    carouselList.innerHTML = '';
    
    if (recentCodes.length === 0) {
        carouselList.innerHTML = `
            <li class="splide__slide text-center py-8">
                <p class="text-gray-500">No recent codes yet. Generate your first QR code!</p>
            </li>
        `;
        return;
    }
    
    recentCodes.forEach(code => {
        const slide = document.createElement('li');
        slide.className = 'splide__slide';
        slide.innerHTML = `
            <div class="bg-white p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer" onclick="loadRecentCode(${code.id})">
                <div class="text-center mb-3">
                    <div class="w-16 h-16 bg-gray-100 rounded-lg mx-auto flex items-center justify-center">
                        <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"></path>
                        </svg>
                    </div>
                </div>
                <p class="text-sm font-medium text-gray-900 truncate">${code.type.toUpperCase()}</p>
                <p class="text-xs text-gray-500 truncate">${new Date(code.timestamp).toLocaleDateString()}</p>
            </div>
        `;
        carouselList.appendChild(slide);
    });
    
    // Refresh carousel
    if (window.recentCodesSplide) {
        window.recentCodesSplide.refresh();
    }
}

// Load recent code
function loadRecentCode(id) {
    const code = recentCodes.find(c => c.id === id);
    if (!code) return;
    
    // Set QR type and restore content
    document.getElementById('qrType').value = code.type;
    updateInputFields(code.type);
    
    // Restore other settings
    document.getElementById('qrSize').value = code.size;
    document.getElementById('foregroundColor').value = code.foreground;
    document.getElementById('backgroundColor').value = code.background;
    document.getElementById('errorLevel').value = code.errorLevel;
    
    updateSizeDisplay();
    generateQR();
}

// Setup carousel
function setupCarousel() {
    if (document.getElementById('recentCodesCarousel')) {
        window.recentCodesSplide = new Splide('#recentCodesCarousel', {
            type: 'loop',
            perPage: 4,
            perMove: 1,
            gap: '1rem',
            autoplay: true,
            interval: 3000,
            breakpoints: {
                768: { perPage: 2 },
                480: { perPage: 1 }
            }
        });
        window.recentCodesSplide.mount();
    }
}

// Apply style preset
function applyPreset(presetName) {
    const presets = {
        corporate: {
            foreground: '#1F2937',
            background: '#FFFFFF',
            size: 256,
            errorLevel: 'M'
        },
        creative: {
            foreground: '#7C3AED',
            background: '#F3E8FF',
            size: 300,
            errorLevel: 'H'
        },
        minimal: {
            foreground: '#000000',
            background: '#FFFFFF',
            size: 200,
            errorLevel: 'L'
        },
        vibrant: {
            foreground: '#DC2626',
            background: '#FEF3C7',
            size: 350,
            errorLevel: 'Q'
        }
    };
    
    const preset = presets[presetName];
    if (preset) {
        document.getElementById('foregroundColor').value = preset.foreground;
        document.getElementById('backgroundColor').value = preset.background;
        document.getElementById('qrSize').value = preset.size;
        document.getElementById('errorLevel').value = preset.errorLevel;
        
        updateSizeDisplay();
        savePreferences();
        
        if (currentQR) {
            generateQR();
        }
        
        // Animate preset application
        anime({
            targets: '.control-panel',
            scale: [0.98, 1],
            duration: 200,
            easing: 'easeOutQuart'
        });
    }
}

// Save current style as preset
function savePreset() {
    const name = prompt('Enter preset name:');
    if (!name) return;
    
    const preset = {
        foreground: document.getElementById('foregroundColor').value,
        background: document.getElementById('backgroundColor').value,
        size: document.getElementById('qrSize').value,
        errorLevel: document.getElementById('errorLevel').value
    };
    
    savedPresets[name] = preset;
    localStorage.setItem('savedPresets', JSON.stringify(savedPresets));
    
    alert(`Preset "${name}" saved successfully!`);
}

// Handle logo upload
function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        handleLogoFile(file);
    }
}

// Handle logo file
function handleLogoFile(file) {
    if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const logoPreview = document.getElementById('logoPreview');
        const logoImg = document.getElementById('logoImg');
        
        logoImg.src = e.target.result;
        logoPreview.classList.remove('hidden');
        
        // Add logo to QR code (this would require a more complex implementation)
        // For now, just show the preview
    };
    reader.readAsDataURL(file);
}

// Remove logo
function removeLogo() {
    document.getElementById('logoPreview').classList.add('hidden');
    document.getElementById('logoFile').value = '';
    
    // Remove logo from QR code
    if (currentQR) {
        generateQR();
    }
}

// Update size display
function updateSizeDisplay() {
    const size = document.getElementById('qrSize').value;
    document.getElementById('sizeValue').textContent = `${size}px`;
}

// Save preferences
function savePreferences() {
    const prefs = {
        size: document.getElementById('qrSize').value,
        foreground: document.getElementById('foregroundColor').value,
        background: document.getElementById('backgroundColor').value,
        errorLevel: document.getElementById('errorLevel').value
    };
    
    localStorage.setItem('qrPrefs', JSON.stringify(prefs));
}

// Show error message
function showError(message) {
    const validationMessage = document.getElementById('validationMessage');
    const validationStatus = document.getElementById('validationStatus');
    
    validationMessage.textContent = message;
    validationStatus.className = 'validation-error';
    
    // Clear error after 5 seconds
    setTimeout(() => {
        validationStatus.className = 'validation-success';
        validationMessage.textContent = 'Ready to generate QR code';
    }, 5000);
}

// Scroll to generator
function scrollToGenerator() {
    document.getElementById('generator').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
}

// Initialize particle background
function initializeParticleBackground() {
    const container = document.getElementById('particle-container');
    if (!container) return;
    
    // Create canvas for particles
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    container.appendChild(canvas);
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Particle system
    const particles = [];
    const particleCount = 50;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
            this.radius = Math.random() * 2 + 1;
            this.opacity = Math.random() * 0.5 + 0.2;
        }
        
        update() {
            this.x += this.vx;
            this.y += this.vy;
            
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(79, 209, 199, ${this.opacity})`;
            ctx.fill();
        }
    }
    
    // Create particles
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    // Animation loop
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        
        // Draw connections
        particles.forEach((particle, i) => {
            particles.slice(i + 1).forEach(otherParticle => {
                const dx = particle.x - otherParticle.x;
                const dy = particle.y - otherParticle.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 100) {
                    ctx.beginPath();
                    ctx.moveTo(particle.x, particle.y);
                    ctx.lineTo(otherParticle.x, otherParticle.y);
                    ctx.strokeStyle = `rgba(79, 209, 199, ${0.1 * (1 - distance / 100)})`;
                    ctx.stroke();
                }
            });
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
}