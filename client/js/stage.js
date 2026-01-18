let scene, camera, renderer, stage, floor;
let spotLights = [];
let particles;

function initThreeJS() {
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.02);

    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 2, 0);

    renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('concert-canvas'), antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // 바닥
    const floorGeo = new THREE.PlaneGeometry(100, 100);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.5 });
    floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    // 무대
    const stageGeo = new THREE.BoxGeometry(10, 1, 6);
    const stageMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    stage = new THREE.Mesh(stageGeo, stageMat);
    stage.position.y = 0.5;
    scene.add(stage);

    // 조명
    const ambient = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambient);

    for(let i = 0; i < 4; i++) {
        const spot = new THREE.SpotLight(0xffffff, 2);
        spot.position.set((i - 1.5) * 5, 10, -5);
        spot.target = stage;
        spot.angle = Math.PI / 6;
        spot.penumbra = 0.5;
        scene.add(spot);
        spotLights.push(spot);
    }

    // 파티클 (관객 느낌)
    const pGeo = new THREE.BufferGeometry();
    const pCount = 1000;
    const pPos = new Float32Array(pCount * 3);
    for(let i = 0; i < pCount * 3; i++) {
        pPos[i] = (Math.random() - 0.5) * 40;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x00d4ff, size: 0.1 });
    particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    animate();
}

function animate() {
    requestAnimationFrame(animate);
    
    const time = Date.now() * 0.001;
    
    // 조명 연출 (비트 느낌)
    spotLights.forEach((spot, i) => {
        const intensity = Math.sin(time * 2 + i) + 1;
        spot.intensity = intensity * (1 + (window.cheerLevel || 0) * 0.1);
        spot.color.setHSL((time * 0.1 + i * 0.2) % 1, 1, 0.5);
    });

    // 카메라 약간의 움직임
    camera.position.x = Math.sin(time * 0.5) * 2;
    camera.lookAt(0, 2, 0);

    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
