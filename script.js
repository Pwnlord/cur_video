// Get DOM elements
const imageInput = document.getElementById('imageInput');
const textInput1 = document.getElementById('textInput1');
const textInput2 = document.getElementById('textInput2');
const fontSizeInput = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const fillColorInput = document.getElementById('fillColor');
const canvas = document.getElementById('memeCanvas');
const downloadBtn = document.getElementById('downloadBtn');
const templateButtons = document.querySelectorAll('.template-option');
const ctx = canvas.getContext('2d');

// State
let image = null;
let fontSize = 40;
let text1X = 400; // Default center X position for text 1
let text1Y = 200; // Default position for text 1
let text2X = 400; // Default center X position for text 2
let text2Y = 400; // Default position for text 2
let isDragging = false;
let draggingText = null; // 'text1' or 'text2'
let dragOffsetX = 0;
let dragOffsetY = 0;
let fillColor = '#ffffff';
const strokeColor = '#000000';

// Initialize canvas
function initCanvas() {
    canvas.width = 800;
    canvas.height = 600;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}


function setCanvasDimensionsForImage(img) {
    const maxWidth = 800;
    const maxHeight = 600;
    let { width, height } = img;

    if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = width * ratio;
        height = height * ratio;
    }

    canvas.width = width;
    canvas.height = height;

    text1X = width / 2;
    text1Y = height * 0.25;
    text2X = width / 2;
    text2Y = height * 0.75;
}

function clearTemplateSelection() {
    templateButtons.forEach((btn) => btn.classList.remove('active'));
}

// Update font size display
fontSizeInput.addEventListener('input', (e) => {
    fontSize = parseInt(e.target.value);
    fontSizeValue.textContent = fontSize;
    if (image) {
        drawMeme();
    }
});

fillColorInput.addEventListener('input', (e) => {
    fillColor = e.target.value;
    if (image) {
        drawMeme();
    }
});

// Update meme when text changes
textInput1.addEventListener('input', () => {
    if (image) {
        drawMeme();
    }
});

textInput2.addEventListener('input', () => {
    if (image) {
        drawMeme();
    }
});

// Helper function to check if point is within text bounds
function isPointInText(canvasX, canvasY, textX, textY, text, fontSize) {
    ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    const textWidth = ctx.measureText(text).width;
    const textHeight = fontSize;
    
    const textLeft = textX - textWidth / 2;
    const textRight = textX + textWidth / 2;
    const textTop = textY - textHeight / 2;
    const textBottom = textY + textHeight / 2;
    
    const padding = 20;
    return canvasX >= textLeft - padding && canvasX <= textRight + padding &&
           canvasY >= textTop - padding && canvasY <= textBottom + padding;
}

// Canvas mouse events for dragging text
canvas.addEventListener('mousedown', (e) => {
    if (!image) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Scale coordinates to match canvas size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;
    
    // Check if click is on text 1
    if (textInput1.value && isPointInText(canvasX, canvasY, text1X, text1Y, textInput1.value, fontSize)) {
        isDragging = true;
        draggingText = 'text1';
        dragOffsetX = canvasX - text1X;
        dragOffsetY = canvasY - text1Y;
        canvas.style.cursor = 'grabbing';
        return;
    }
    
    // Check if click is on text 2
    if (textInput2.value && isPointInText(canvasX, canvasY, text2X, text2Y, textInput2.value, fontSize)) {
        isDragging = true;
        draggingText = 'text2';
        dragOffsetX = canvasX - text2X;
        dragOffsetY = canvasY - text2Y;
        canvas.style.cursor = 'grabbing';
    }
});

canvas.addEventListener('mousemove', (e) => {
    if (!image) {
        canvas.style.cursor = 'default';
        return;
    }
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Scale coordinates to match canvas size
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const canvasX = x * scaleX;
    const canvasY = y * scaleY;
    
    if (isDragging && draggingText) {
        if (draggingText === 'text1') {
            text1X = canvasX - dragOffsetX;
            text1Y = canvasY - dragOffsetY;
        } else if (draggingText === 'text2') {
            text2X = canvasX - dragOffsetX;
            text2Y = canvasY - dragOffsetY;
        }
        drawMeme();
    } else {
        // Check if mouse is over either text to show grab cursor
        let overText = false;
        if (textInput1.value && isPointInText(canvasX, canvasY, text1X, text1Y, textInput1.value, fontSize)) {
            canvas.style.cursor = 'grab';
            overText = true;
        } else if (textInput2.value && isPointInText(canvasX, canvasY, text2X, text2Y, textInput2.value, fontSize)) {
            canvas.style.cursor = 'grab';
            overText = true;
        }
        
        if (!overText) {
            canvas.style.cursor = 'default';
        }
    }
});

canvas.addEventListener('mouseup', () => {
    if (isDragging) {
        isDragging = false;
        draggingText = null;
        canvas.style.cursor = 'default';
    }
});

canvas.addEventListener('mouseleave', () => {
    if (isDragging) {
        isDragging = false;
        draggingText = null;
        canvas.style.cursor = 'default';
    }
});

// Draw meme on canvas
function drawMeme() {
    if (!image) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw image
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    
    // Set text properties
    ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle'; // Center vertically on the Y position
    
    // Text styling - use selected colors
    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = Math.max(2, fontSize / 20); // Scale stroke width with font size
    
    // Draw text 1 if it exists
    const text1 = textInput1.value;
    if (text1) {
        ctx.strokeText(text1, text1X, text1Y);
        ctx.fillText(text1, text1X, text1Y);
    }
    
    // Draw text 2 if it exists
    const text2 = textInput2.value;
    if (text2) {
        ctx.strokeText(text2, text2X, text2Y);
        ctx.fillText(text2, text2X, text2Y);
    }
}

// Reset text position when image is loaded
imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            image = img;
            setCanvasDimensionsForImage(img);
            drawMeme();
            clearTemplateSelection();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

templateButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const src = button.dataset.src;
        if (!src) return;

        const img = new Image();
        img.onload = () => {
            image = img;
            setCanvasDimensionsForImage(img);
            drawMeme();
            imageInput.value = '';
            templateButtons.forEach((btn) => btn.classList.toggle('active', btn === button));
        };
        img.onerror = () => {
            alert('Unable to load that template. Please try another option.');
        };
        img.src = src;
    });
});

// Download meme
downloadBtn.addEventListener('click', () => {
    if (!image) {
        alert('Please select an image first!');
        return;
    }
    
    canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'meme.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
});

// Initialize on page load
initCanvas();

