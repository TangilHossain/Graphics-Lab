// Canvas and Context
const canvas = document.getElementById('graphicsCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const algoButtons = document.querySelectorAll('.algo-btn');
const lineInputs = document.getElementById('line-inputs');
const circleInputs = document.getElementById('circle-inputs');
const drawBtn = document.getElementById('drawBtn');
const clearBtn = document.getElementById('clearBtn');
const stepsContainer = document.getElementById('stepsContainer');
const pixelTableBody = document.getElementById('pixelTableBody');
const algoTitle = document.getElementById('algoTitle');
const pixelCountDisplay = document.getElementById('pixelCount');
const mouseCoordsDisplay = document.getElementById('mouseCoords');

// Options
const showGridCheckbox = document.getElementById('showGrid');
const showAxesCheckbox = document.getElementById('showAxes');
const showPixelsCheckbox = document.getElementById('showPixels');
const animateCheckbox = document.getElementById('animateDrawing');

// Current algorithm
let currentAlgo = 'dda';
let plottedPixels = [];
let animationTimeout = null;

// Algorithm titles
const algoTitles = {
    'dda': 'DDA Line Drawing Algorithm',
    'bresenham': 'Bresenham Line Drawing Algorithm',
    'midpoint-circle': 'Midpoint Circle Drawing Algorithm'
};

// Initialize
init();

function init() {
    // Algorithm button clicks
    algoButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            algoButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentAlgo = btn.dataset.algo;
            algoTitle.textContent = algoTitles[currentAlgo];
            
            // Toggle input visibility
            if (currentAlgo === 'midpoint-circle') {
                lineInputs.classList.add('hidden');
                circleInputs.classList.remove('hidden');
            } else {
                lineInputs.classList.remove('hidden');
                circleInputs.classList.add('hidden');
            }
        });
    });

    // Draw button
    drawBtn.addEventListener('click', draw);
    
    // Clear button
    clearBtn.addEventListener('click', clearCanvas);

    // Options change
    [showGridCheckbox, showAxesCheckbox, showPixelsCheckbox].forEach(cb => {
        cb.addEventListener('change', redraw);
    });

    // Mouse tracking
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        mouseCoordsDisplay.textContent = `Mouse: (${x}, ${y})`;
    });

    canvas.addEventListener('mouseleave', () => {
        mouseCoordsDisplay.textContent = 'Mouse: (-, -)';
    });

    // Initial draw
    drawBackground();
}

function drawBackground() {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (showGridCheckbox.checked) {
        drawGrid();
    }
    
    if (showAxesCheckbox.checked) {
        drawAxes();
    }
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    const gridSize = 20;
    
    // Vertical lines
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    
    // Horizontal lines
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawAxes() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    
    // Y-axis
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    
    // Axis labels
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '12px Arial';
    ctx.fillText('X', canvas.width - 15, canvas.height / 2 - 10);
    ctx.fillText('Y', canvas.width / 2 + 10, 15);
    ctx.fillText('O', canvas.width / 2 + 5, canvas.height / 2 + 15);
}

function plotPixel(x, y, color = '#00ff88', size = 3, animate = false) {
    if (animate) {
        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    } else {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw pixel marker if enabled
    if (showPixelsCheckbox.checked && size > 2) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, size + 2, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function draw() {
    // Clear any running animation
    if (animationTimeout) {
        clearTimeout(animationTimeout);
    }
    
    clearCanvas();
    plottedPixels = [];
    
    switch (currentAlgo) {
        case 'dda':
            drawDDA();
            break;
        case 'bresenham':
            drawBresenham();
            break;
        case 'midpoint-circle':
            drawMidpointCircle();
            break;
    }
}

function clearCanvas() {
    if (animationTimeout) {
        clearTimeout(animationTimeout);
    }
    plottedPixels = [];
    drawBackground();
    stepsContainer.innerHTML = '<p class="placeholder-text">Click "Draw" to see algorithm steps...</p>';
    pixelTableBody.innerHTML = '<tr><td colspan="4" class="placeholder-text">No data yet</td></tr>';
    pixelCountDisplay.textContent = 'Pixels: 0';
}

function redraw() {
    drawBackground();
    plottedPixels.forEach(p => {
        plotPixel(p.x, p.y, p.color || '#00ff88', 3);
    });
}

// ==================== DDA LINE DRAWING ====================
function drawDDA() {
    const x1 = parseInt(document.getElementById('x1').value) || 0;
    const y1 = parseInt(document.getElementById('y1').value) || 0;
    const x2 = parseInt(document.getElementById('x2').value) || 0;
    const y2 = parseInt(document.getElementById('y2').value) || 0;
    
    const dx = x2 - x1;
    const dy = y2 - y1;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    
    const xIncrement = dx / steps;
    const yIncrement = dy / steps;
    
    let stepsHTML = `
        <p class="step-highlight">DDA Line Drawing Algorithm</p>
        <p>Start Point: (${x1}, ${y1})</p>
        <p>End Point: (${x2}, ${y2})</p>
        <p class="step-formula">Δx = ${dx}, Δy = ${dy}</p>
        <p class="step-formula">Steps = max(|Δx|, |Δy|) = ${steps}</p>
        <p class="step-formula">x_increment = Δx/steps = ${xIncrement.toFixed(4)}</p>
        <p class="step-formula">y_increment = Δy/steps = ${yIncrement.toFixed(4)}</p>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">
    `;
    
    let x = x1;
    let y = y1;
    const pixels = [];
    
    for (let i = 0; i <= steps; i++) {
        const px = Math.round(x);
        const py = Math.round(y);
        pixels.push({ x: px, y: py, step: i, decision: '-' });
        x += xIncrement;
        y += yIncrement;
    }
    
    // Update table
    updatePixelTable(pixels);
    
    // Draw pixels
    if (animateCheckbox.checked) {
        animatePixels(pixels, stepsHTML);
    } else {
        pixels.forEach(p => {
            plotPixel(p.x, p.y);
            plottedPixels.push({ x: p.x, y: p.y });
        });
        stepsContainer.innerHTML = stepsHTML;
        pixelCountDisplay.textContent = `Pixels: ${pixels.length}`;
    }
    
    // Draw start and end markers
    plotPixel(x1, y1, '#ff6b6b', 5);
    plotPixel(x2, y2, '#4ecdc4', 5);
}

// ==================== BRESENHAM LINE DRAWING ====================
function drawBresenham() {
    let x1 = parseInt(document.getElementById('x1').value) || 0;
    let y1 = parseInt(document.getElementById('y1').value) || 0;
    let x2 = parseInt(document.getElementById('x2').value) || 0;
    let y2 = parseInt(document.getElementById('y2').value) || 0;
    
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;
    
    let stepsHTML = `
        <p class="step-highlight">Bresenham Line Drawing Algorithm</p>
        <p>Start Point: (${x1}, ${y1})</p>
        <p>End Point: (${x2}, ${y2})</p>
        <p class="step-formula">Δx = ${dx}, Δy = ${dy}</p>
        <p class="step-formula">sx = ${sx}, sy = ${sy}</p>
    `;
    
    const pixels = [];
    let x = x1;
    let y = y1;
    let err = dx - dy;
    let step = 0;
    
    if (dx >= dy) {
        // Slope <= 1
        let p = 2 * dy - dx;
        stepsHTML += `<p class="step-formula">Initial p = 2Δy - Δx = ${p}</p><hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">`;
        
        while (true) {
            pixels.push({ x, y, step, decision: p });
            
            if (x === x2 && y === y2) break;
            
            if (p >= 0) {
                y += sy;
                p = p + 2 * dy - 2 * dx;
            } else {
                p = p + 2 * dy;
            }
            x += sx;
            step++;
        }
    } else {
        // Slope > 1
        let p = 2 * dx - dy;
        stepsHTML += `<p class="step-formula">Initial p = 2Δx - Δy = ${p}</p><hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">`;
        
        while (true) {
            pixels.push({ x, y, step, decision: p });
            
            if (x === x2 && y === y2) break;
            
            if (p >= 0) {
                x += sx;
                p = p + 2 * dx - 2 * dy;
            } else {
                p = p + 2 * dx;
            }
            y += sy;
            step++;
        }
    }
    
    // Update table
    updatePixelTable(pixels);
    
    // Draw pixels
    if (animateCheckbox.checked) {
        animatePixels(pixels, stepsHTML);
    } else {
        pixels.forEach(p => {
            plotPixel(p.x, p.y, '#00d9ff');
            plottedPixels.push({ x: p.x, y: p.y, color: '#00d9ff' });
        });
        stepsContainer.innerHTML = stepsHTML;
        pixelCountDisplay.textContent = `Pixels: ${pixels.length}`;
    }
    
    // Draw start and end markers
    plotPixel(x1, y1, '#ff6b6b', 5);
    plotPixel(x2, y2, '#4ecdc4', 5);
}

// ==================== MIDPOINT CIRCLE DRAWING ====================
function drawMidpointCircle() {
    const xc = parseInt(document.getElementById('xc').value) || 0;
    const yc = parseInt(document.getElementById('yc').value) || 0;
    const r = parseInt(document.getElementById('radius').value) || 50;
    
    let stepsHTML = `
        <p class="step-highlight">Midpoint Circle Drawing Algorithm</p>
        <p>Center: (${xc}, ${yc})</p>
        <p>Radius: ${r}</p>
        <p class="step-formula">Initial p = 1 - r = ${1 - r}</p>
        <p class="step-formula">Using 8-way symmetry</p>
        <hr style="border-color: rgba(255,255,255,0.1); margin: 10px 0;">
    `;
    
    let x = 0;
    let y = r;
    let p = 1 - r;
    
    const pixels = [];
    const octantPixels = [];
    let step = 0;
    
    // Plot initial point and its symmetric points
    while (x <= y) {
        octantPixels.push({ x, y, step, decision: p });
        
        // 8-way symmetry
        pixels.push({ x: xc + x, y: yc + y, step, decision: p });
        pixels.push({ x: xc - x, y: yc + y, step, decision: p });
        pixels.push({ x: xc + x, y: yc - y, step, decision: p });
        pixels.push({ x: xc - x, y: yc - y, step, decision: p });
        pixels.push({ x: xc + y, y: yc + x, step, decision: p });
        pixels.push({ x: xc - y, y: yc + x, step, decision: p });
        pixels.push({ x: xc + y, y: yc - x, step, decision: p });
        pixels.push({ x: xc - y, y: yc - x, step, decision: p });
        
        x++;
        
        if (p < 0) {
            p = p + 2 * x + 1;
        } else {
            y--;
            p = p + 2 * x - 2 * y + 1;
        }
        step++;
    }
    
    // Update table with octant pixels
    updatePixelTable(octantPixels, true);
    
    // Draw pixels
    if (animateCheckbox.checked) {
        animatePixels(pixels, stepsHTML, '#ff9f43');
    } else {
        pixels.forEach(p => {
            plotPixel(p.x, p.y, '#ff9f43');
            plottedPixels.push({ x: p.x, y: p.y, color: '#ff9f43' });
        });
        stepsContainer.innerHTML = stepsHTML;
        pixelCountDisplay.textContent = `Pixels: ${pixels.length}`;
    }
    
    // Draw center marker
    plotPixel(xc, yc, '#ff6b6b', 5);
}

// ==================== UTILITY FUNCTIONS ====================
function updatePixelTable(pixels, isCircle = false) {
    let html = '';
    
    if (isCircle) {
        // For circle, show octant points
        pixels.forEach((p, index) => {
            html += `
                <tr>
                    <td>${p.step}</td>
                    <td>${p.x}</td>
                    <td>${p.y}</td>
                    <td>${p.decision}</td>
                </tr>
            `;
        });
    } else {
        pixels.forEach(p => {
            html += `
                <tr>
                    <td>${p.step}</td>
                    <td>${p.x}</td>
                    <td>${p.y}</td>
                    <td>${p.decision}</td>
                </tr>
            `;
        });
    }
    
    pixelTableBody.innerHTML = html;
}

function animatePixels(pixels, stepsHTML, color = '#00ff88') {
    stepsContainer.innerHTML = stepsHTML;
    let index = 0;
    
    function plotNext() {
        if (index < pixels.length) {
            const p = pixels[index];
            plotPixel(p.x, p.y, color, 3, true);
            plottedPixels.push({ x: p.x, y: p.y, color });
            pixelCountDisplay.textContent = `Pixels: ${index + 1}`;
            index++;
            animationTimeout = setTimeout(plotNext, 30);
        }
    }
    
    plotNext();
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        draw();
    }
    if (e.key === 'Escape') {
        clearCanvas();
    }
});
