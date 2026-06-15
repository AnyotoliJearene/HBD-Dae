// Select the envelope element from the HTML using its class name
// querySelector() finds the first element matching the '.envelope' selector
const envelope = document.querySelector('.envelope');

// Select the info element (the "Open Me!" text) from the HTML
// This gets the first element with class 'info'
const info = document.querySelector('.info');

// Select the letter container so it can be shown after click
const letter = document.querySelector('.letter');

// Create the canvas and context for custom confetti
const canvas = document.getElementById('confetti-holder');
const ctx = canvas.getContext('2d');
let confettiPieces = [];
let animationId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function randomRange(min, max) {
    return Math.random() * (max - min) + min;
}

class ConfettiPiece {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = randomRange(6, 12);
        this.speedX = randomRange(-6, 6);
        this.speedY = randomRange(-10, -3);
        this.gravity = 0.10;
        this.rotation = randomRange(0, 360);
        this.rotationSpeed = randomRange(-10, 8);
        this.alpha = 1;
        this.color = `hsl(${Math.floor(randomRange(0, 360))}, 100%, 60%)`;
        this.shape = Math.random() > 0.5 ? 'square' : 'circle';
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.speedY += this.gravity;
        this.rotation += this.rotationSpeed;
        this.alpha -= 0.01;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate((this.rotation * Math.PI) / 180);
        ctx.fillStyle = this.color;

        if (this.shape === 'square') {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else {
            ctx.beginPath();
            ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

function renderConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    confettiPieces = confettiPieces.filter(piece => piece.alpha > 0);

    if (confettiPieces.length === 0) {
        cancelAnimationFrame(animationId);
        animationId = null;
        return;
    }

    confettiPieces.forEach(piece => {
        piece.update();
        piece.draw();
    });

    animationId = requestAnimationFrame(renderConfetti);
}

function burstConfetti(x, y) {
    for (let i = 0; i < 80; i++) {
        confettiPieces.push(new ConfettiPiece(x, y));
    }

    if (!animationId) {
        renderConfetti();
    }
}

// Add a click event listener to the envelope
// When the envelope is clicked, the function inside will run
envelope.addEventListener('click', function() {
    // Add the 'hidden' class to the envelope
    // This triggers the CSS transition we created (opacity: 0)
    // The element will fade out over 1.5 seconds
    envelope.classList.add('hidden');
    
    // Add the 'hidden' class to the info text as well
    // This makes the "Open Me!" text fade out at the same time
    info.classList.add('hidden');

    // Compute the center of the envelope element so the burst appears at the click target
    const rect = envelope.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    // Create a burst of confetti from the envelope center
    burstConfetti(centerX, centerY);

    // Reveal the letter content after a short delay so the pop feels complete
    setTimeout(() => {
        letter.classList.add('show');
    }, 700);
});
