if (!window.THREE) throw new Error("THREE.js not loaded");
if (!window.gsap) throw new Error("GSAP not loaded");

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
    45,
    innerWidth / innerHeight,
    0.1,
    2000
);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

document.body.style.margin = "0";
document.body.style.overflow = "hidden";
document.body.style.background = "#171319";

document.body.appendChild(renderer.domElement);

// Text particle generator
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

canvas.width = 1000;
canvas.height = 300;

const words = ["Hatchummm", "crazysky", "نور", "داليڠ سهاري"];
const particleCount = 0;

function createTextPoints(text) {
    ctx.clearRect(0, 0, 1000, 300);

    ctx.fillStyle = "#fff";
    ctx.font = "bold 130px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 500, 150);

    const image = ctx.getImageData(0, 0, 1000, 300);
    const points = [];

    for (let y = 0; y < 300; y += 5) {
        for (let x = 0; x < 1000; x += 5) {
            const index = (y * 1000 + x) * 4;

            if (image.data[index + 3] > 128) {
                points.push([
                    x - 500,
                    150 - y,
                    0
                ]);
            }
        }
    }

    return points;
}

// Use a fixed particle count for every word
const maxParticles = Math.max(
    ...words.map(word => createTextPoints(word).length)
);

const targets = words.map(word => {
    const points = createTextPoints(word);

    return Array.from(
        { length: maxParticles },
        (_, i) => points[i % points.length]
    );
});

const scatter = Array.from(
    { length: maxParticles },
    () => [
        (Math.random() - 0.5) * 1000,
        (Math.random() - 0.5) * 600,
        (Math.random() - 0.5) * 300
    ]
);

const positions = new Float32Array(maxParticles * 3);

scatter.forEach((point, i) => {
    positions.set(point, i * 3);
});

const geometry = new THREE.BufferGeometry();

geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(positions, 3)
);

const material = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 3,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.95
});

const particles = new THREE.Points(geometry, material);

scene.add(particles);

// Responsive camera
function resize() {
    const width = innerWidth;
    const height = innerHeight;

    camera.aspect = width / height;

    const fov = THREE.MathUtils.degToRad(camera.fov);
    const fitHeight = 300 / (2 * Math.tan(fov / 2));
    const fitWidth = 1000 / (
        2 * Math.tan(fov / 2) * camera.aspect
    );

    camera.position.z = Math.max(fitHeight, fitWidth) * 1.15;

    camera.updateProjectionMatrix();
    renderer.setSize(width, height);

    renderer.render(scene, camera);
}

window.addEventListener("resize", resize);

// Particle animation
const progress = { value: 0 };
let currentWord = 0;

function updateParticles() {
    const from = targets[currentWord];
    const to = targets[(currentWord + 1) % words.length];

    for (let i = 0; i < maxParticles; i++) {
        const a = from[i];
        const b = to[i];

        geometry.attributes.position.setXYZ(
            i,
            THREE.MathUtils.lerp(a[0], b[0], progress.value),
            THREE.MathUtils.lerp(a[1], b[1], progress.value),
            THREE.MathUtils.lerp(a[2], b[2], progress.value)
        );
    }

    geometry.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
}

function animateNext() {
    gsap.to(progress, {
        value: 1,
        duration: 2.5,
        ease: "power2.inOut",
        onUpdate: updateParticles,
        onComplete: () => {
            currentWord = (currentWord + 1) % words.length;
            progress.value = 0;

            gsap.delayedCall(1, animateNext);
        }
    });
}

// Start
resize();
updateParticles();
animateNext();
