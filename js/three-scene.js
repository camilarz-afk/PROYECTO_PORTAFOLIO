(function(){
    // Fullscreen 3D scene with parallax mouse interaction.
    const container = document.getElementById('canvas-container');
    const statusEl = document.getElementById('model-status');

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a14);
    scene.fog = new THREE.Fog(0x0a0a14, 50, 200);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowShadowMap;
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.style.position = 'fixed';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    container.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 1.5, 6);
    camera.lookAt(0, 0, 0);

    // Enhanced lighting for better visibility
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x404040, 0.8);
    scene.add(hemi);

    const directional = new THREE.DirectionalLight(0xffffff, 1.2);
    directional.position.set(8, 12, 5);
    directional.castShadow = true;
    directional.shadow.mapSize.set(2048, 2048);
    directional.shadow.camera.far = 50;
    directional.shadow.camera.left = -20;
    directional.shadow.camera.right = 20;
    directional.shadow.camera.top = 20;
    directional.shadow.camera.bottom = -20;
    scene.add(directional);

    const rimLight = new THREE.DirectionalLight(0x99ddff, 0.5);
    rimLight.position.set(-8, 5, -8);
    scene.add(rimLight);

    // Ground plane for shadows
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.2 });
    const groundGeo = new THREE.PlaneGeometry(300, 300);
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -2;
    ground.receiveShadow = true;
    scene.add(ground);

    let modelRoot = null;
    let modelLoaded = false;

    function setStatus(text) {
        if (statusEl) {
            statusEl.textContent = text;
            statusEl.style.opacity = '0.7';
            statusEl.style.fontSize = '14px';
            statusEl.style.padding = '10px';
            statusEl.style.background = 'rgba(0,0,0,0.5)';
            statusEl.style.borderRadius = '5px';
        }
    }

    // Load external model
    const loader = new THREE.GLTFLoader();
    loader.load(
        'src/models/SET_UPMODELADO.glb',
        function(gltf) {
            modelRoot = gltf.scene || gltf.scenes[0];
            modelRoot.traverse(function(node) {
                if (node.isMesh) {
                    node.castShadow = true;
                    node.receiveShadow = true;
                    if (node.material) {
                        node.material.side = THREE.FrontSide;
                    }
                }
            });

            modelRoot.position.set(0, -0.5, 0);
            scene.add(modelRoot);
            modelLoaded = true;
            setStatus('✓ Modelo cargado — mueve el cursor para ver el efecto');
        },
        function(xhr) {
            if (xhr.total > 0) {
                const pct = Math.round((xhr.loaded / xhr.total) * 100);
                setStatus('Cargando: ' + pct + '%');
            }
        },
        function(err) {
            console.warn('No se encontró SET_UPMODELADO.glb, usando modelo placeholder', err);
            createPlaceholderModel();
        }
    );

    // Fallback: create a nice placeholder model if .glb not found
    function createPlaceholderModel() {
        modelRoot = new THREE.Group();

        // Create a stylized cube/polyhedron
        const icosahedronGeo = new THREE.IcosahedronGeometry(1.5, 4);
        const gradMat = new THREE.MeshStandardMaterial({
            color: 0xff6bcd,
            metalness: 0.3,
            roughness: 0.4,
            emissive: 0x330033,
            emissiveIntensity: 0.3
        });
        const icoMesh = new THREE.Mesh(icosahedronGeo, gradMat);
        icoMesh.castShadow = true;
        icoMesh.receiveShadow = true;
        modelRoot.add(icoMesh);

        // Add rotating rings around it
        const ringGeo = new THREE.TorusGeometry(2.2, 0.15, 16, 100);
        const ringMat = new THREE.MeshStandardMaterial({
            color: 0xb967ff,
            metalness: 0.5,
            roughness: 0.3,
            emissive: 0x6b3fbf,
            emissiveIntensity: 0.2
        });

        const ring1 = new THREE.Mesh(ringGeo, ringMat);
        ring1.rotation.x = Math.PI * 0.3;
        ring1.castShadow = true;
        modelRoot.add(ring1);

        const ring2 = new THREE.Mesh(ringGeo.clone(), ringMat);
        ring2.rotation.z = Math.PI * 0.4;
        ring2.castShadow = true;
        modelRoot.add(ring2);

        const ring3 = new THREE.Mesh(ringGeo.clone(), ringMat);
        ring3.rotation.y = Math.PI * 0.5;
        ring3.scale.set(0.7, 0.7, 0.7);
        ring3.castShadow = true;
        modelRoot.add(ring3);

        modelRoot.position.set(0, 0, 0);
        scene.add(modelRoot);
        modelLoaded = true;
        setStatus('Placeholder 3D — coloca SET_UPMODELADO.glb en src/models/ para cargar tu modelo');
    }

    // Mouse parallax
    const mouse = { x: 0, y: 0 };
    const targetMouse = { x: 0, y: 0 };

    window.addEventListener('mousemove', function(e) {
        targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    }, { passive: true });

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    // Handle window resize
    function onWindowResize() {
        const w = window.innerWidth;
        const h = window.innerHeight;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }

    window.addEventListener('resize', onWindowResize, false);

    // Animation loop
    function animate() {
        requestAnimationFrame(animate);

        // Smooth mouse follow
        mouse.x = lerp(mouse.x, targetMouse.x, 0.08);
        mouse.y = lerp(mouse.y, targetMouse.y, 0.08);

        if (modelLoaded && modelRoot) {
            // Rotate based on mouse position
            const targetRotY = mouse.x * Math.PI * 0.3; // rotation sensitivity
            const targetRotX = mouse.y * Math.PI * 0.2;

            modelRoot.rotation.y = lerp(modelRoot.rotation.y, targetRotY, 0.1);
            modelRoot.rotation.x = lerp(modelRoot.rotation.x, targetRotX, 0.1);

            // Subtle position parallax
            modelRoot.position.x = lerp(modelRoot.position.x, mouse.x * 1.5, 0.08);
            modelRoot.position.y = lerp(modelRoot.position.y, -0.5 - mouse.y * 0.8, 0.08);

            // Auto-rotate if not moving (optional subtle rotation)
            if (Math.abs(mouse.x) < 0.1 && Math.abs(mouse.y) < 0.1) {
                modelRoot.rotation.z += 0.0002;
            }
        }

        renderer.render(scene, camera);
    }

    animate();

    // Help on status click
    if (statusEl) {
        statusEl.style.cursor = 'pointer';
        statusEl.style.position = 'fixed';
        statusEl.style.top = '100px';
        statusEl.style.left = '50%';
        statusEl.style.transform = 'translateX(-50%)';
        statusEl.style.zIndex = '100';
        statusEl.style.color = '#fff';
        statusEl.style.maxWidth = '300px';
        statusEl.style.textAlign = 'center';

        statusEl.addEventListener('click', function(){
            alert('Exporta tu modelo en Blender como glTF 2.0 Binary (.glb) y coloca el archivo en:\nsrc/models/SET_UPMODELADO.glb\n\nLuego recarga la página para verlo.');
        });
    }

})();
