import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- CONFIGURACIÓN ESCENA Y RENDERER ---
const container = document.getElementById('three-canvas-container');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableZoom = false; 
controls.autoRotate = true;
controls.autoRotateSpeed = 2.0;

// --- ILUMINACIÓN ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const pointLight1 = new THREE.PointLight(0x00ffff, 1.5, 50);
pointLight1.position.set(5, 5, 5);
scene.add(pointLight1);

const pointLight2 = new THREE.PointLight(0x00ffff, 1, 50);
pointLight2.position.set(-5, -5, 5);
scene.add(pointLight2);

// --- MODELO DE LA VISIÓN (3D) ---
const visionGroup = new THREE.Group();
scene.add(visionGroup);

const textureLoader = new THREE.TextureLoader();
const initialTexture = textureLoader.load('https://static.wikia.nocookie.net/gensin-impact/images/a/a4/Element_Anemo.png');

const gemGeometry = new THREE.SphereGeometry(1, 64, 64);
const gemMaterial = new THREE.MeshStandardMaterial({
    color: 0x00ffff,
    metalness: 0.5,
    roughness: 0.1,
    transparent: true,
    opacity: 0.3,
    emissive: 0x008888,
    emissiveIntensity: 0.2,
    /* 
       DepthWrite en false es necesario para que el icono interno sea visible a través 
       del cristal transparente de la gema, esta parte fue difícil de implementar D:
    
    */
    depthWrite: false 
});
const gem = new THREE.Mesh(gemGeometry, gemMaterial);
visionGroup.add(gem);

const iconPlaneGeo = new THREE.CircleGeometry(0.75, 64);
const iconPlaneMat = new THREE.MeshBasicMaterial({
    map: initialTexture,
    transparent: true,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: false
});
const iconPlane = new THREE.Mesh(iconPlaneGeo, iconPlaneMat);
iconPlane.position.set(0, 0, 0); 
visionGroup.add(iconPlane);

const casingGeometry = new THREE.TorusGeometry(1.3, 0.2, 32, 100);
const casingMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd700, 
    metalness: 1.0,
    roughness: 0.3,
});
const casing = new THREE.Mesh(casingGeometry, casingMaterial);
visionGroup.add(casing);

const detailGeometry = new THREE.ConeGeometry(0.3, 0.8, 4);
for (let i = 0; i < 4; i++) {
    const detail = new THREE.Mesh(detailGeometry, casingMaterial);
    detail.position.x = Math.cos((i * Math.PI) / 2) * 1.5;
    detail.position.y = Math.sin((i * Math.PI) / 2) * 1.5;
    detail.rotation.z = (i * Math.PI) / 2 - Math.PI / 2;
    visionGroup.add(detail);
}

// --- SISTEMA DE PARTÍCULAS ---
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 300;
const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 15;
}
particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

const particlesMaterial = new THREE.PointsMaterial({
    size: 0.05,
    color: 0x00ffff,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});
const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
scene.add(particlesMesh);

// --- ANIMACIÓN ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    const elapsedTime = clock.getElapsedTime();

    visionGroup.position.y = Math.sin(elapsedTime * 2) * 0.15;
    particlesMesh.rotation.y = elapsedTime * 0.05;
    
    gem.rotation.y = elapsedTime * 0.15;
    if (iconPlane) {
        iconPlane.rotation.y = elapsedTime * 0.15;
    }

    controls.update();
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    if(container.clientWidth > 0 && container.clientHeight > 0) {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    }
});

// --- GESTIÓN DE ELEMENTOS ---
const elements = [
    { name: 'Anemo', color: 0x00ffcc, emissive: 0x008888, img: 'https://static.wikia.nocookie.net/gensin-impact/images/a/a4/Element_Anemo.png', desc: 'Los portadores son personas que anhelan la libertad pero suelen cargar con pesadas responsabilidades o pérdidas, encontrando su camino a través del servicio a otros o la autosuficiencia.' },
    { name: 'Geo', color: 0xffcc00, emissive: 0x996600, img: 'https://static.wikia.nocookie.net/gensin-impact/images/4/4a/Element_Geo.png', desc: 'Los portadores son individuos extremadamente perseverantes, leales a sus principios y con una voluntad inquebrantable para cumplir sus contratos o metas personales.' },
    { name: 'Electro', color: 0xcc00ff, emissive: 0x660099, img: 'https://static.wikia.nocookie.net/gensin-impact/images/7/73/Element_Electro.png', desc: 'Los portadores son personas que se sienten "extrañas" o diferentes en su entorno, destacando por su individualidad y una mentalidad que desafía lo convencional.' },
    { name: 'Dendro', color: 0x33cc33, emissive: 0x116611, img: 'https://static.wikia.nocookie.net/gensin-impact/images/f/f4/Element_Dendro.png', desc: 'Los portadores son buscadores de la verdad y el conocimiento, personas profundamente observadoras que valoran el crecimiento, la sabiduría y la conexión con el entorno.' },
    { name: 'Hydro', color: 0x0066ff, emissive: 0x0022aa, img: 'https://static.wikia.nocookie.net/gensin-impact/images/3/35/Element_Hydro.png', desc: 'Los portadores son personas con un fuerte sentido de la justicia o el deber, que a menudo perfeccionan una habilidad o ideal con una pureza y fluidez excepcionales.' },
    { name: 'Pyro', color: 0xff3300, emissive: 0xaa1100, img: 'https://static.wikia.nocookie.net/gensin-impact/images/e/e8/Element_Pyro.png', desc: 'Los portadores son almas apasionadas y entusiastas, impulsadas por un deseo ardiente o una chispa de creatividad que los mantiene avanzando con optimismo.' },
    { name: 'Cryo', color: 0x99ffff, emissive: 0x338888, img: 'https://static.wikia.nocookie.net/gensin-impact/images/8/88/Element_Cryo.png', desc: 'Los portadores son personas que viven en un estado de contradicción o conflicto interno, lidiando con pasados complejos o identidades duales que los mantienen en un equilibrio frío.' }
];

let currentElementIndex = 0;
let elementIconBtns = [];

function updateElement(index) {
    const newElement = elements[index];
    currentElementIndex = index;
    
    elementIconBtns.forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
    });
    
    textureLoader.load(newElement.img, (texture) => {
        iconPlaneMat.map = texture;
        iconPlaneMat.needsUpdate = true;
    });
    
    gemMaterial.color.setHex(newElement.color);
    gemMaterial.emissive.setHex(newElement.emissive);
    particlesMaterial.color.setHex(newElement.color);
    pointLight1.color.setHex(newElement.color);
    pointLight2.color.setHex(newElement.color);
}

const elementsRow = document.getElementById('elements-row');
if (elementsRow) {
    elements.forEach((el, i) => {
        const img = document.createElement('img');
        img.src = el.img;
        img.alt = el.name;
        img.title = el.name;
        img.classList.add('element-icon-btn');
        if (i === 0) img.classList.add('active');
        img.addEventListener('click', () => updateElement(i));
        elementsRow.appendChild(img);
        elementIconBtns.push(img);
    });
}

// --- MODAL DE INFORMACIÓN ---
const selectBtn = document.getElementById('select-vision-btn');
const modal = document.getElementById('vision-info-modal');
const closeModal = document.getElementById('close-vision-modal');
const modalTitle = document.getElementById('modal-element-title');
const modalDesc = document.getElementById('modal-element-desc');

if (selectBtn && modal && closeModal) {
    selectBtn.addEventListener('click', () => {
        const current = elements[currentElementIndex];
        if (modalTitle && modalDesc) {
            modalTitle.textContent = current.name;
            modalTitle.style.color = '#' + current.color.toString(16).padStart(6, '0');
            modalDesc.textContent = current.desc;
        }
        modal.classList.remove('hidden');
    });

    closeModal.addEventListener('click', () => modal.classList.add('hidden'));

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.add('hidden');
    });
}
