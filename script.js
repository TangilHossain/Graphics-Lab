const canvas = document.getElementById('graphicsCanvas');
const ctx = canvas.getContext('2d');

const algoButtons = document.querySelectorAll('.algo-btn');
const drawBtn = document.getElementById('drawBtn');
const clearBtn = document.getElementById('clearBtn');
const stepsContainer = document.getElementById('stepsContainer');
const pixelTableBody = document.getElementById('pixelTableBody');
const algoTitle = document.getElementById('algoTitle');
const pixelCountDisplay = document.getElementById('pixelCount');
const mouseCoordsDisplay = document.getElementById('mouseCoords');
const tableHeaders = document.querySelectorAll('#pixelTable thead th');

const showGridCheckbox = document.getElementById('showGrid');
const showAxesCheckbox = document.getElementById('showAxes');
const showPixelsCheckbox = document.getElementById('showPixels');
const animateCheckbox = document.getElementById('animateDrawing');

const inputSections = {
    line: document.getElementById('line-inputs'),
    circle: document.getElementById('circle-inputs'),
    fill: document.getElementById('fill-inputs'),
    transform: document.getElementById('transform-inputs'),
    clip: document.getElementById('clip-inputs'),
    hidden: document.getElementById('hidden-inputs')
};

let currentAlgo = 'dda';
let hasDrawn = false;
let animationTimeout = null;

const algoTitles = {
    'dda': 'DDA Line Drawing Algorithm',
    'bresenham': 'Bresenham Line Drawing Algorithm',
    'midpoint-circle': 'Midpoint Circle Drawing Algorithm',
    'boundary-fill': 'Boundary Fill Algorithm',
    'flood-fill': 'Flood Fill Algorithm',
    'transform-2d': 'Basic 2D Transformations',
    'cohen-sutherland': 'Cohen-Sutherland Line Clipping',
    'sutherland-hodgman': 'Sutherland-Hodgman Polygon Clipping',
    'back-face-culling': 'Back-Face Culling',
    'z-buffer': 'Z-Buffer Algorithm',
    'painters': "Painter's Algorithm"
};

const sectionByAlgo = {
    'dda': ['line'],
    'bresenham': ['line'],
    'midpoint-circle': ['circle'],
    'boundary-fill': ['fill'],
    'flood-fill': ['fill'],
    'transform-2d': ['transform'],
    'cohen-sutherland': ['clip'],
    'sutherland-hodgman': ['clip'],
    'back-face-culling': ['hidden'],
    'z-buffer': ['hidden'],
    'painters': ['hidden']
};

init();

function init() {
    algoButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            algoButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            currentAlgo = btn.dataset.algo;
            algoTitle.textContent = algoTitles[currentAlgo];
            toggleInputSections();
            clearCanvas();
        });
    });

    drawBtn.addEventListener('click', draw);
    clearBtn.addEventListener('click', clearCanvas);

    [showGridCheckbox, showAxesCheckbox, showPixelsCheckbox].forEach((cb) => {
        cb.addEventListener('change', redraw);
    });

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = Math.round(e.clientX - rect.left);
        const y = Math.round(e.clientY - rect.top);
        mouseCoordsDisplay.textContent = `Mouse: (${x}, ${y})`;
    });

    canvas.addEventListener('mouseleave', () => {
        mouseCoordsDisplay.textContent = 'Mouse: (-, -)';
    });

    toggleInputSections();
    drawBackground();
}

function toggleInputSections() {
    Object.values(inputSections).forEach((section) => section.classList.add('hidden'));
    (sectionByAlgo[currentAlgo] || []).forEach((key) => inputSections[key].classList.remove('hidden'));
}

function drawBackground() {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (showGridCheckbox.checked) drawGrid();
    if (showAxesCheckbox.checked) drawAxes();
}

function drawGrid() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    const gridSize = 20;
    for (let x = 0; x <= canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawAxes() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height / 2);
    ctx.lineTo(canvas.width, canvas.height / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
}

function clearCanvas() {
    if (animationTimeout) clearTimeout(animationTimeout);
    hasDrawn = false;
    drawBackground();
    setSteps('<p class="placeholder-text">Click "Draw" to see algorithm steps...</p>');
    setTableHeaders('Value 1', 'Value 2', 'Value 3');
    pixelTableBody.innerHTML = '<tr><td colspan="4" class="placeholder-text">No data yet</td></tr>';
    pixelCountDisplay.textContent = 'Pixels: 0';
}

function redraw() {
    if (hasDrawn) {
        draw();
    } else {
        drawBackground();
    }
}

function draw() {
    if (animationTimeout) clearTimeout(animationTimeout);
    drawBackground();
    hasDrawn = true;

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
        case 'boundary-fill':
            drawBoundaryFill();
            break;
        case 'flood-fill':
            drawFloodFill();
            break;
        case 'transform-2d':
            drawTransform2D();
            break;
        case 'cohen-sutherland':
            drawCohenSutherland();
            break;
        case 'sutherland-hodgman':
            drawSutherlandHodgman();
            break;
        case 'back-face-culling':
            drawBackFaceCulling();
            break;
        case 'z-buffer':
            drawZBuffer();
            break;
        case 'painters':
            drawPainters();
            break;
        default:
            break;
    }
}

function setSteps(html) {
    stepsContainer.innerHTML = html;
}

function setTableHeaders(v1, v2, v3) {
    tableHeaders[1].textContent = v1;
    tableHeaders[2].textContent = v2;
    tableHeaders[3].textContent = v3;
}

function updateTableRows(rows) {
    if (!rows.length) {
        pixelTableBody.innerHTML = '<tr><td colspan="4" class="placeholder-text">No data yet</td></tr>';
        return;
    }
    pixelTableBody.innerHTML = rows
        .map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`)
        .join('');
}

function plotPixel(x, y, color = '#00ff88', size = 2.5) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
    if (showPixelsCheckbox.checked && size >= 2.5) {
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(x, y, size + 1.6, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function linePointsBresenham(x1, y1, x2, y2) {
    const points = [];
    let x = Math.round(x1);
    let y = Math.round(y1);
    const tx = Math.round(x2);
    const ty = Math.round(y2);
    const dx = Math.abs(tx - x);
    const dy = Math.abs(ty - y);
    const sx = x < tx ? 1 : -1;
    const sy = y < ty ? 1 : -1;
    let err = dx - dy;
    while (true) {
        points.push({ x, y });
        if (x === tx && y === ty) break;
        const e2 = 2 * err;
        if (e2 > -dy) {
            err -= dy;
            x += sx;
        }
        if (e2 < dx) {
            err += dx;
            y += sy;
        }
    }
    return points;
}

function parsePointList(text) {
    return text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
            const parts = line.split(',').map((p) => Number(p.trim()));
            return { x: parts[0], y: parts[1] };
        })
        .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
}

function drawPolygon(points, color = '#ffffff', lineWidth = 2, dashed = false) {
    if (points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    if (dashed) ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
}

function drawPolyline(points, color = '#ffffff', lineWidth = 2) {
    if (points.length < 2) return;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i].x, points[i].y);
    ctx.stroke();
    ctx.restore();
}

function getInputNumber(id, fallback = 0) {
    const value = Number(document.getElementById(id).value);
    return Number.isFinite(value) ? value : fallback;
}

function colorHexToRgba(hex) {
    const c = hex.replace('#', '');
    const r = parseInt(c.slice(0, 2), 16);
    const g = parseInt(c.slice(2, 4), 16);
    const b = parseInt(c.slice(4, 6), 16);
    return [r, g, b, 255];
}

function sameColor(a, b) {
    return a[0] === b[0] && a[1] === b[1] && a[2] === b[2] && a[3] === b[3];
}

function getPixelFromData(imageData, x, y) {
    if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) return null;
    const idx = (y * canvas.width + x) * 4;
    return [
        imageData.data[idx],
        imageData.data[idx + 1],
        imageData.data[idx + 2],
        imageData.data[idx + 3]
    ];
}

function setPixelInData(imageData, x, y, rgba) {
    if (x < 0 || x >= canvas.width || y < 0 || y >= canvas.height) return;
    const idx = (y * canvas.width + x) * 4;
    imageData.data[idx] = rgba[0];
    imageData.data[idx + 1] = rgba[1];
    imageData.data[idx + 2] = rgba[2];
    imageData.data[idx + 3] = rgba[3];
}

function animatePointList(points, color, done) {
    if (!animateCheckbox.checked) {
        points.forEach((p) => plotPixel(p.x, p.y, color));
        done(points.length);
        return;
    }
    let i = 0;
    function next() {
        if (i >= points.length) {
            done(points.length);
            return;
        }
        plotPixel(points[i].x, points[i].y, color);
        pixelCountDisplay.textContent = `Pixels: ${i + 1}`;
        i += 1;
        animationTimeout = setTimeout(next, 16);
    }
    next();
}

function drawDDA() {
    const x1 = getInputNumber('x1');
    const y1 = getInputNumber('y1');
    const x2 = getInputNumber('x2');
    const y2 = getInputNumber('y2');
    const dx = x2 - x1;
    const dy = y2 - y1;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    const xi = steps === 0 ? 0 : dx / steps;
    const yi = steps === 0 ? 0 : dy / steps;

    let x = x1;
    let y = y1;
    const points = [];
    const rows = [];
    for (let i = 0; i <= steps; i++) {
        const px = Math.round(x);
        const py = Math.round(y);
        points.push({ x: px, y: py });
        rows.push([i, px, py, '-']);
        x += xi;
        y += yi;
    }

    setTableHeaders('X', 'Y', 'Decision');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">DDA Line Drawing</p>
         <p>Start (${x1}, ${y1}) End (${x2}, ${y2})</p>
         <p class="step-formula">dx = ${dx}, dy = ${dy}, steps = ${steps}</p>
         <p class="step-formula">x_inc = ${xi.toFixed(3)}, y_inc = ${yi.toFixed(3)}</p>`
    );
    animatePointList(points, '#00ff88', (count) => {
        pixelCountDisplay.textContent = `Pixels: ${count}`;
        plotPixel(x1, y1, '#ff6b6b', 4);
        plotPixel(x2, y2, '#4ecdc4', 4);
    });
}

function drawBresenham() {
    const x1 = getInputNumber('x1');
    const y1 = getInputNumber('y1');
    const x2 = getInputNumber('x2');
    const y2 = getInputNumber('y2');
    const points = linePointsBresenham(x1, y1, x2, y2);
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    const sx = x1 < x2 ? 1 : -1;
    const sy = y1 < y2 ? 1 : -1;

    const rows = points.map((p, i) => [i, p.x, p.y, `sx:${sx}, sy:${sy}`]);
    setTableHeaders('X', 'Y', 'Decision');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Bresenham Line Drawing</p>
         <p>Start (${x1}, ${y1}) End (${x2}, ${y2})</p>
         <p class="step-formula">dx = ${dx}, dy = ${dy}, sx = ${sx}, sy = ${sy}</p>`
    );

    animatePointList(points, '#00d9ff', (count) => {
        pixelCountDisplay.textContent = `Pixels: ${count}`;
        plotPixel(x1, y1, '#ff6b6b', 4);
        plotPixel(x2, y2, '#4ecdc4', 4);
    });
}

function drawMidpointCircle() {
    const xc = getInputNumber('xc');
    const yc = getInputNumber('yc');
    const r = Math.max(1, Math.round(getInputNumber('radius', 50)));
    let x = 0;
    let y = r;
    let p = 1 - r;
    let step = 0;
    const points = [];
    const rows = [];

    while (x <= y) {
        const oct = [
            { x: xc + x, y: yc + y },
            { x: xc - x, y: yc + y },
            { x: xc + x, y: yc - y },
            { x: xc - x, y: yc - y },
            { x: xc + y, y: yc + x },
            { x: xc - y, y: yc + x },
            { x: xc + y, y: yc - x },
            { x: xc - y, y: yc - x }
        ];
        points.push(...oct);
        rows.push([step, x, y, p]);
        x += 1;
        if (p < 0) {
            p = p + (2 * x) + 1;
        } else {
            y -= 1;
            p = p + (2 * x) - (2 * y) + 1;
        }
        step += 1;
    }

    setTableHeaders('x', 'y', 'p');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Midpoint Circle Drawing</p>
         <p>Center (${xc}, ${yc}), radius ${r}</p>
         <p class="step-formula">Initial p = 1 - r = ${1 - r}</p>`
    );

    animatePointList(points, '#ff9f43', (count) => {
        pixelCountDisplay.textContent = `Pixels: ${count}`;
        plotPixel(xc, yc, '#ff6b6b', 4);
    });
}

function drawBoundaryFill() {
    const polygon = parsePointList(document.getElementById('fillPolygon').value);
    const seedX = Math.round(getInputNumber('seedX'));
    const seedY = Math.round(getInputNumber('seedY'));
    if (polygon.length < 3) {
        setSteps('<p class="placeholder-text">Please enter at least 3 polygon vertices.</p>');
        return;
    }

    const boundary = colorHexToRgba('ffffff');
    const fill = colorHexToRgba('00ff88');
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < polygon.length; i++) {
        const a = polygon[i];
        const b = polygon[(i + 1) % polygon.length];
        const edge = linePointsBresenham(a.x, a.y, b.x, b.y);
        edge.forEach((pt) => setPixelInData(imageData, pt.x, pt.y, boundary));
    }

    const stack = [{ x: seedX, y: seedY }];
    const rows = [];
    let count = 0;
    const maxFill = canvas.width * canvas.height;
    while (stack.length && count < maxFill) {
        const p = stack.pop();
        const current = getPixelFromData(imageData, p.x, p.y);
        if (!current) continue;
        if (sameColor(current, boundary) || sameColor(current, fill)) continue;
        setPixelInData(imageData, p.x, p.y, fill);
        count += 1;
        if (rows.length < 250) rows.push([count, p.x, p.y, 'filled']);
        stack.push({ x: p.x + 1, y: p.y });
        stack.push({ x: p.x - 1, y: p.y });
        stack.push({ x: p.x, y: p.y + 1 });
        stack.push({ x: p.x, y: p.y - 1 });
    }

    ctx.putImageData(imageData, 0, 0);
    plotPixel(seedX, seedY, '#ff6b6b', 4);
    setTableHeaders('X', 'Y', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Boundary Fill (4-connected)</p>
         <p>Boundary drawn from polygon edges, seed = (${seedX}, ${seedY})</p>
         <p class="step-formula">Stop condition: boundary color or already-filled color</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${count}`;
}

function drawFloodFill() {
    const polygon = parsePointList(document.getElementById('fillPolygon').value);
    const seedX = Math.round(getInputNumber('seedX'));
    const seedY = Math.round(getInputNumber('seedY'));
    if (polygon.length < 3) {
        setSteps('<p class="placeholder-text">Please enter at least 3 polygon vertices.</p>');
        return;
    }

    ctx.save();
    ctx.fillStyle = '#20304d';
    drawPolygon(polygon, '#20304d', 1);
    ctx.beginPath();
    ctx.moveTo(polygon[0].x, polygon[0].y);
    for (let i = 1; i < polygon.length; i++) ctx.lineTo(polygon[i].x, polygon[i].y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawPolygon(polygon, '#ffffff', 2);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const target = getPixelFromData(imageData, seedX, seedY);
    const fill = colorHexToRgba('00d9ff');
    if (!target || sameColor(target, fill)) {
        setSteps('<p class="placeholder-text">Seed point is invalid or already filled.</p>');
        return;
    }

    const stack = [{ x: seedX, y: seedY }];
    const rows = [];
    let count = 0;
    const maxFill = canvas.width * canvas.height;
    while (stack.length && count < maxFill) {
        const p = stack.pop();
        const current = getPixelFromData(imageData, p.x, p.y);
        if (!current || !sameColor(current, target)) continue;
        setPixelInData(imageData, p.x, p.y, fill);
        count += 1;
        if (rows.length < 250) rows.push([count, p.x, p.y, 'filled']);
        stack.push({ x: p.x + 1, y: p.y });
        stack.push({ x: p.x - 1, y: p.y });
        stack.push({ x: p.x, y: p.y + 1 });
        stack.push({ x: p.x, y: p.y - 1 });
    }

    ctx.putImageData(imageData, 0, 0);
    plotPixel(seedX, seedY, '#ff6b6b', 4);
    setTableHeaders('X', 'Y', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Flood Fill (4-connected)</p>
         <p>Seed = (${seedX}, ${seedY}), target color replaced by fill color</p>
         <p class="step-formula">Condition: current pixel must match original seed color</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${count}`;
}

function toCanvasCoord(p) {
    return {
        x: (canvas.width / 2) + p.x,
        y: (canvas.height / 2) - p.y
    };
}

function transformPoint(p, type) {
    const tx = getInputNumber('tx');
    const ty = getInputNumber('ty');
    const sx = getInputNumber('sx', 1);
    const sy = getInputNumber('sy', 1);
    const shx = getInputNumber('shx', 0);
    const shy = getInputNumber('shy', 0);
    const deg = getInputNumber('rotAngle', 0);
    const rad = (deg * Math.PI) / 180;
    const axis = document.getElementById('reflectionAxis').value;

    if (type === 'translation') return { x: p.x + tx, y: p.y + ty };
    if (type === 'scaling') return { x: p.x * sx, y: p.y * sy };
    if (type === 'rotation') return {
        x: p.x * Math.cos(rad) - p.y * Math.sin(rad),
        y: p.x * Math.sin(rad) + p.y * Math.cos(rad)
    };
    if (type === 'shearing') return { x: p.x + shx * p.y, y: p.y + shy * p.x };
    if (type === 'reflection') {
        if (axis === 'x') return { x: p.x, y: -p.y };
        if (axis === 'y') return { x: -p.x, y: p.y };
        if (axis === 'origin') return { x: -p.x, y: -p.y };
        return { x: p.y, y: p.x };
    }
    return p;
}

function drawTransform2D() {
    const base = parsePointList(document.getElementById('transformPolygon').value);
    const type = document.getElementById('transformType').value;
    if (base.length < 3) {
        setSteps('<p class="placeholder-text">Please enter at least 3 object vertices.</p>');
        return;
    }

    const transformed = base.map((p) => transformPoint(p, type));
    const baseCanvas = base.map(toCanvasCoord);
    const transformedCanvas = transformed.map(toCanvasCoord);

    drawPolygon(baseCanvas, 'rgba(255,255,255,0.7)', 2);
    drawPolygon(transformedCanvas, '#00ff88', 2.5);

    const rows = base.map((p, i) => [
        i,
        `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`,
        `(${transformed[i].x.toFixed(2)}, ${transformed[i].y.toFixed(2)})`,
        type
    ]);
    setTableHeaders('Original', 'Transformed', 'Type');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">2D Transformation: ${type}</p>
         <p>White polygon: original object</p>
         <p>Green polygon: transformed object</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${base.length + transformed.length}`;
}

const INSIDE = 0;
const LEFT = 1;
const RIGHT = 2;
const BOTTOM = 4;
const TOP = 8;

function computeCode(x, y, xmin, ymin, xmax, ymax) {
    let code = INSIDE;
    if (x < xmin) code |= LEFT;
    else if (x > xmax) code |= RIGHT;
    if (y < ymin) code |= TOP;
    else if (y > ymax) code |= BOTTOM;
    return code;
}

function cohenSutherlandClip(x1, y1, x2, y2, xmin, ymin, xmax, ymax) {
    let code1 = computeCode(x1, y1, xmin, ymin, xmax, ymax);
    let code2 = computeCode(x2, y2, xmin, ymin, xmax, ymax);
    let accept = false;

    while (true) {
        if ((code1 | code2) === 0) {
            accept = true;
            break;
        }
        if ((code1 & code2) !== 0) break;

        const out = code1 !== 0 ? code1 : code2;
        let x = 0;
        let y = 0;
        if (out & TOP) {
            x = x1 + ((x2 - x1) * (ymin - y1)) / (y2 - y1);
            y = ymin;
        } else if (out & BOTTOM) {
            x = x1 + ((x2 - x1) * (ymax - y1)) / (y2 - y1);
            y = ymax;
        } else if (out & RIGHT) {
            y = y1 + ((y2 - y1) * (xmax - x1)) / (x2 - x1);
            x = xmax;
        } else if (out & LEFT) {
            y = y1 + ((y2 - y1) * (xmin - x1)) / (x2 - x1);
            x = xmin;
        }

        if (out === code1) {
            x1 = x;
            y1 = y;
            code1 = computeCode(x1, y1, xmin, ymin, xmax, ymax);
        } else {
            x2 = x;
            y2 = y;
            code2 = computeCode(x2, y2, xmin, ymin, xmax, ymax);
        }
    }

    return accept ? { x1, y1, x2, y2 } : null;
}

function drawCohenSutherland() {
    const xmin = getInputNumber('xmin');
    const ymin = getInputNumber('ymin');
    const xmax = getInputNumber('xmax');
    const ymax = getInputNumber('ymax');
    const x1 = getInputNumber('clipX1');
    const y1 = getInputNumber('clipY1');
    const x2 = getInputNumber('clipX2');
    const y2 = getInputNumber('clipY2');

    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);
    drawPolyline([{ x: x1, y: y1 }, { x: x2, y: y2 }], 'rgba(255,107,107,0.8)', 2);
    const clipped = cohenSutherlandClip(x1, y1, x2, y2, xmin, ymin, xmax, ymax);

    const rows = [
        [1, x1.toFixed(2), y1.toFixed(2), computeCode(x1, y1, xmin, ymin, xmax, ymax)],
        [2, x2.toFixed(2), y2.toFixed(2), computeCode(x2, y2, xmin, ymin, xmax, ymax)]
    ];

    if (clipped) {
        drawPolyline(
            [{ x: clipped.x1, y: clipped.y1 }, { x: clipped.x2, y: clipped.y2 }],
            '#00ff88',
            3
        );
        rows.push([3, clipped.x1.toFixed(2), clipped.y1.toFixed(2), 'clipped start']);
        rows.push([4, clipped.x2.toFixed(2), clipped.y2.toFixed(2), 'clipped end']);
        pixelCountDisplay.textContent = 'Pixels: 2';
    } else {
        pixelCountDisplay.textContent = 'Pixels: 0';
    }

    setTableHeaders('X', 'Y', 'Outcode/State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Cohen-Sutherland Line Clipping</p>
         <p>Yellow: clipping window, Red: original line, Green: clipped line</p>
         <p class="step-formula">Outcodes use LEFT=1, RIGHT=2, BOTTOM=4, TOP=8</p>`
    );
}

function clipAgainstEdge(subject, edge) {
    const inside = (p) => {
        if (edge.type === 'left') return p.x >= edge.value;
        if (edge.type === 'right') return p.x <= edge.value;
        if (edge.type === 'top') return p.y >= edge.value;
        return p.y <= edge.value;
    };

    const intersect = (s, e) => {
        if (edge.type === 'left' || edge.type === 'right') {
            const x = edge.value;
            const t = (x - s.x) / (e.x - s.x);
            return { x, y: s.y + t * (e.y - s.y) };
        }
        const y = edge.value;
        const t = (y - s.y) / (e.y - s.y);
        return { x: s.x + t * (e.x - s.x), y };
    };

    const output = [];
    for (let i = 0; i < subject.length; i++) {
        const curr = subject[i];
        const prev = subject[(i + subject.length - 1) % subject.length];
        const currIn = inside(curr);
        const prevIn = inside(prev);
        if (currIn) {
            if (!prevIn) output.push(intersect(prev, curr));
            output.push(curr);
        } else if (prevIn) {
            output.push(intersect(prev, curr));
        }
    }
    return output;
}

function drawSutherlandHodgman() {
    const subject = parsePointList(document.getElementById('clipPolygon').value);
    const xmin = getInputNumber('xmin');
    const ymin = getInputNumber('ymin');
    const xmax = getInputNumber('xmax');
    const ymax = getInputNumber('ymax');
    if (subject.length < 3) {
        setSteps('<p class="placeholder-text">Please enter at least 3 polygon vertices.</p>');
        return;
    }

    drawPolygon(subject, 'rgba(255,107,107,0.9)', 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.strokeRect(xmin, ymin, xmax - xmin, ymax - ymin);

    const edges = [
        { type: 'left', value: xmin },
        { type: 'right', value: xmax },
        { type: 'top', value: ymin },
        { type: 'bottom', value: ymax }
    ];
    let clipped = subject.slice();
    edges.forEach((edge) => {
        clipped = clipAgainstEdge(clipped, edge);
    });

    if (clipped.length >= 3) {
        ctx.save();
        ctx.fillStyle = 'rgba(0,255,136,0.18)';
        ctx.beginPath();
        ctx.moveTo(clipped[0].x, clipped[0].y);
        for (let i = 1; i < clipped.length; i++) ctx.lineTo(clipped[i].x, clipped[i].y);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        drawPolygon(clipped, '#00ff88', 2.5);
    }

    const rows = clipped.slice(0, 300).map((p, i) => [i, p.x.toFixed(2), p.y.toFixed(2), 'clipped']);
    setTableHeaders('X', 'Y', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Sutherland-Hodgman Polygon Clipping</p>
         <p>Red: original polygon, Green: clipped polygon</p>
         <p class="step-formula">Clip order: left, right, top, bottom edges</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${clipped.length}`;
}

function rotateX(v, a) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return { x: v.x, y: (v.y * c) - (v.z * s), z: (v.y * s) + (v.z * c) };
}

function rotateY(v, a) {
    const c = Math.cos(a);
    const s = Math.sin(a);
    return { x: (v.x * c) + (v.z * s), y: v.y, z: (-v.x * s) + (v.z * c) };
}

function sub3(a, b) {
    return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

function cross(a, b) {
    return {
        x: (a.y * b.z) - (a.z * b.y),
        y: (a.z * b.x) - (a.x * b.z),
        z: (a.x * b.y) - (a.y * b.x)
    };
}

function dot(a, b) {
    return (a.x * b.x) + (a.y * b.y) + (a.z * b.z);
}

function getModelTriangles(modelName) {
    if (modelName === 'pyramid') {
        const v = [
            { x: -1, y: -1, z: -1 },
            { x: 1, y: -1, z: -1 },
            { x: 1, y: -1, z: 1 },
            { x: -1, y: -1, z: 1 },
            { x: 0, y: 1.4, z: 0 }
        ];
        return [
            { idx: [0, 1, 4], color: '#ef476f' },
            { idx: [1, 2, 4], color: '#ffd166' },
            { idx: [2, 3, 4], color: '#06d6a0' },
            { idx: [3, 0, 4], color: '#118ab2' },
            { idx: [0, 1, 2], color: '#8338ec' },
            { idx: [0, 2, 3], color: '#8338ec' }
        ].map((t) => ({ ...t, vertices: t.idx.map((i) => v[i]) }));
    }

    const v = [
        { x: -1, y: -1, z: -1 },
        { x: 1, y: -1, z: -1 },
        { x: 1, y: 1, z: -1 },
        { x: -1, y: 1, z: -1 },
        { x: -1, y: -1, z: 1 },
        { x: 1, y: -1, z: 1 },
        { x: 1, y: 1, z: 1 },
        { x: -1, y: 1, z: 1 }
    ];
    const faces = [
        [0, 1, 2], [0, 2, 3],
        [4, 5, 6], [4, 6, 7],
        [0, 1, 5], [0, 5, 4],
        [1, 2, 6], [1, 6, 5],
        [2, 3, 7], [2, 7, 6],
        [3, 0, 4], [3, 4, 7]
    ];
    const colors = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#ff9f1c', '#8338ec'];
    return faces.map((f, i) => ({
        vertices: f.map((idx) => v[idx]),
        color: colors[i % colors.length]
    }));
}

function project3D(p) {
    const cameraZ = 5;
    const f = cameraZ / (cameraZ - p.z);
    const scale = 130;
    return {
        x: (canvas.width / 2) + (p.x * f * scale),
        y: (canvas.height / 2) - (p.y * f * scale),
        depth: cameraZ - p.z
    };
}

function prepareTriangles() {
    const rx = (getInputNumber('rotX3d', 20) * Math.PI) / 180;
    const ry = (getInputNumber('rotY3d', 35) * Math.PI) / 180;
    const model = document.getElementById('model3d').value;
    const tris = getModelTriangles(model).map((t, i) => {
        const world = t.vertices.map((v) => rotateY(rotateX(v, rx), ry));
        const p0 = world[0];
        const p1 = world[1];
        const p2 = world[2];
        const normal = cross(sub3(p1, p0), sub3(p2, p0));
        const view = sub3({ x: 0, y: 0, z: 5 }, p0);
        const facing = dot(normal, view) > 0;
        const projected = world.map(project3D);
        const avgDepth = (projected[0].depth + projected[1].depth + projected[2].depth) / 3;
        return { id: i, world, projected, normal, facing, avgDepth, color: t.color };
    });
    return tris;
}

function drawTriangleProjected(tri, alpha = 0.35) {
    ctx.save();
    ctx.fillStyle = hexWithAlpha(tri.color, alpha);
    ctx.strokeStyle = tri.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tri.projected[0].x, tri.projected[0].y);
    ctx.lineTo(tri.projected[1].x, tri.projected[1].y);
    ctx.lineTo(tri.projected[2].x, tri.projected[2].y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
}

function hexWithAlpha(hex, alpha) {
    const [r, g, b] = colorHexToRgba(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawBackFaceCulling() {
    const tris = prepareTriangles();
    const visible = tris.filter((t) => t.facing);
    visible.forEach((tri) => drawTriangleProjected(tri, 0.42));

    const rows = tris.slice(0, 300).map((t) => [
        t.id,
        t.normal.z.toFixed(3),
        t.avgDepth.toFixed(3),
        t.facing ? 'visible' : 'culled'
    ]);
    setTableHeaders('Normal.z', 'Avg Depth', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Back-Face Culling</p>
         <p>Faces with normal dot view-vector <= 0 are culled.</p>
         <p class="step-formula">Visible faces: ${visible.length} / ${tris.length}</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${visible.length}`;
}

function edgeFunction(a, b, c) {
    return ((c.x - a.x) * (b.y - a.y)) - ((c.y - a.y) * (b.x - a.x));
}

function rasterizeTriangleToBuffers(imageData, depthBuffer, tri) {
    const v0 = tri.projected[0];
    const v1 = tri.projected[1];
    const v2 = tri.projected[2];
    const minX = Math.max(0, Math.floor(Math.min(v0.x, v1.x, v2.x)));
    const maxX = Math.min(canvas.width - 1, Math.ceil(Math.max(v0.x, v1.x, v2.x)));
    const minY = Math.max(0, Math.floor(Math.min(v0.y, v1.y, v2.y)));
    const maxY = Math.min(canvas.height - 1, Math.ceil(Math.max(v0.y, v1.y, v2.y)));
    const area = edgeFunction(v0, v1, v2);
    if (area === 0) return 0;

    const color = colorHexToRgba(tri.color);
    let count = 0;
    for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
            const p = { x: x + 0.5, y: y + 0.5 };
            const w0 = edgeFunction(v1, v2, p);
            const w1 = edgeFunction(v2, v0, p);
            const w2 = edgeFunction(v0, v1, p);
            const hasNeg = (w0 < 0) || (w1 < 0) || (w2 < 0);
            const hasPos = (w0 > 0) || (w1 > 0) || (w2 > 0);
            if (hasNeg && hasPos) continue;

            const a = w0 / area;
            const b = w1 / area;
            const c = w2 / area;
            const depth = (a * v0.depth) + (b * v1.depth) + (c * v2.depth);
            const idx = y * canvas.width + x;
            if (depth < depthBuffer[idx]) {
                depthBuffer[idx] = depth;
                const bi = idx * 4;
                imageData.data[bi] = color[0];
                imageData.data[bi + 1] = color[1];
                imageData.data[bi + 2] = color[2];
                imageData.data[bi + 3] = 255;
                count += 1;
            }
        }
    }
    return count;
}

function drawZBuffer() {
    const tris = prepareTriangles().filter((t) => t.facing);
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const depthBuffer = new Float32Array(canvas.width * canvas.height);
    depthBuffer.fill(Infinity);
    let covered = 0;
    tris.forEach((tri) => {
        covered += rasterizeTriangleToBuffers(imageData, depthBuffer, tri);
    });
    ctx.putImageData(imageData, 0, 0);

    const rows = tris.slice(0, 300).map((t) => [t.id, t.avgDepth.toFixed(3), t.color, 'drawn']);
    setTableHeaders('Avg Depth', 'Color', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Z-Buffer Hidden Surface Detection</p>
         <p>Per-pixel depth test keeps nearest fragment.</p>
         <p class="step-formula">Depth comparison: newDepth < zBuffer[x,y]</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${covered}`;
}

function drawPainters() {
    const tris = prepareTriangles().filter((t) => t.facing);
    const sorted = tris.slice().sort((a, b) => {
        const depthDiff = b.avgDepth - a.avgDepth;
        return Math.abs(depthDiff) < 1e-6 ? a.id - b.id : depthDiff;
    });
    sorted.forEach((tri) => drawTriangleProjected(tri, 0.55));

    const rows = sorted.slice(0, 300).map((t, i) => [i, t.id, t.avgDepth.toFixed(3), 'painted']);
    setTableHeaders('Face Id', 'Avg Depth', 'State');
    updateTableRows(rows);
    setSteps(
        `<p class="step-highlight">Painter's Algorithm</p>
         <p>Faces are sorted from far to near and painted in order.</p>
         <p class="step-formula">Sort key: average depth (descending)</p>`
    );
    pixelCountDisplay.textContent = `Pixels: ${sorted.length}`;
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) draw();
    if (e.key === 'Escape') clearCanvas();
});
