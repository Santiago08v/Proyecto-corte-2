import * as THREE from 'three';

let scene, camera, renderer, giftGroup, stars = [];
let isInitialized = false;
let animationId;
let modalOpen = false;

function initGift3D() {
    if (isInitialized) return;
    
    const container = document.getElementById('gift-3d-container');
    if (!container) return;

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Luces
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(5, 5, 5);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0xffd700, 2, 10);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);

    // Grupo de regalo
    giftGroup = new THREE.Group();
    scene.add(giftGroup);

    // Caja
    const boxGeo = new THREE.BoxGeometry(1.5, 1.5, 1.5);
    const boxMat = new THREE.MeshStandardMaterial({ color: 0xcc0000, roughness: 0.4, metalness: 0.1 });
    const box = new THREE.Mesh(boxGeo, boxMat);
    giftGroup.add(box);

    // Tapa
    const lidGeo = new THREE.BoxGeometry(1.6, 0.3, 1.6);
    const lidMat = new THREE.MeshStandardMaterial({ color: 0xaa0000, roughness: 0.4, metalness: 0.1 });
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.position.y = 0.8;
    giftGroup.add(lid);

    // Cintas (Ribbons)
    const ribbonMat = new THREE.MeshStandardMaterial({ color: 0xffd700, roughness: 0.2, metalness: 0.8 });
    
    const ribbon1 = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.2), ribbonMat);
    giftGroup.add(ribbon1);
    
    const ribbon2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.55, 1.55), ribbonMat);
    giftGroup.add(ribbon2);

    const bowGeo = new THREE.TorusGeometry(0.25, 0.05, 16, 100);
    const bow1 = new THREE.Mesh(bowGeo, ribbonMat);
    bow1.position.set(0.3, 1, 0);
    bow1.rotation.y = Math.PI / 4;
    giftGroup.add(bow1);

    const bow2 = new THREE.Mesh(bowGeo, ribbonMat);
    bow2.position.set(-0.3, 1, 0);
    bow2.rotation.y = -Math.PI / 4;
    giftGroup.add(bow2);

    // Estrellas
    const starGeo = new THREE.OctahedronGeometry(0.05, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    
    for (let i = 0; i < 20; i++) {
        const star = new THREE.Mesh(starGeo, starMat);
        star.position.set(
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 4,
            (Math.random() - 0.5) * 2
        );
        star.userData = {
            speed: Math.random() * 0.02 + 0.01,
            angle: Math.random() * Math.PI * 2,
            radius: Math.random() * 2 + 1.5
        };
        scene.add(star);
        stars.push(star);
    }

    isInitialized = true;

    // Interacción al hacer clic en el regalo
    container.addEventListener('click', () => {
        if (!modalOpen) {
            openGiftAction();
        }
    });

    animate();
}

function animate() {
    animationId = requestAnimationFrame(animate);

    if (giftGroup) {
        giftGroup.rotation.y += 0.01;
        giftGroup.position.y = Math.sin(Date.now() * 0.002) * 0.1;
    }

    stars.forEach(star => {
        star.userData.angle += star.userData.speed;
        star.position.x = Math.cos(star.userData.angle) * star.userData.radius;
        star.position.z = Math.sin(star.userData.angle) * star.userData.radius;
        star.rotation.y += 0.05;
        star.rotation.x += 0.05;
    });

    renderer.render(scene, camera);
}

function openGiftAction() {
    modalOpen = true;
    
    // Efecto de explosión de la caja o movimiento
    const lid = giftGroup.children[1];
    let startTime = Date.now();
    
    function animateOpen() {
        const elapsed = Date.now() - startTime;
        if (elapsed < 1000) {
            lid.position.y += 0.05;
            lid.rotation.x -= 0.05;
            lid.rotation.z += 0.02;
            
            giftGroup.scale.setScalar(1 + elapsed * 0.0005);
            
            requestAnimationFrame(animateOpen);
        } else {
            // Mostrar códigos
            document.getElementById('gift-codes').classList.remove('hidden');
            setTimeout(() => {
                document.getElementById('gift-codes').classList.add('show');
            }, 50);
        }
    }
    animateOpen();
}

// Lógica de UI
document.addEventListener('DOMContentLoaded', () => {
    const openBtn = document.getElementById('open-gift-btn');
    const modal = document.getElementById('gift-modal');
    const closeBtn = document.getElementById('close-gift-btn');
    
    if (openBtn && modal && closeBtn) {
        openBtn.addEventListener('click', (e) => {
            e.preventDefault();
            modal.classList.remove('hidden');
            
            if (!isInitialized) {
                // Pequeño timeout para asegurar que el contenedor es visible para medir
                setTimeout(initGift3D, 50);
            }
        });

        closeBtn.addEventListener('click', () => {
            modal.classList.add('hidden');
            document.getElementById('gift-codes').classList.remove('show');
            document.getElementById('gift-codes').classList.add('hidden');
            
            // Reiniciar estado
            modalOpen = false;
            if (giftGroup) {
                giftGroup.scale.setScalar(1);
                const lid = giftGroup.children[1];
                lid.position.set(0, 0.8, 0);
                lid.rotation.set(0, 0, 0);
            }
        });
    }
});
