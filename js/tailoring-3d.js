/* =====================================================
   TEXORA 2050
   INTERACTIVE 3D TEXTILE FACTORY
   THREE.JS + ORBIT CONTROLS
===================================================== */

import * as THREE from "three";

import { OrbitControls } from
"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";


(() => {

    "use strict";


    /* ================================================
       01. DOM ELEMENTS
    ================================================ */

    const container =
        document.getElementById("production3DScene");

    const loading =
        document.getElementById("threeLoading");


    if (!container) {
        console.error("TEXORA 3D: Scene container missing.");
        return;
    }


    /* ================================================
       02. WEBGL CHECK
    ================================================ */

    function checkWebGL() {

        try {

            const canvas = document.createElement("canvas");

            return !!(
                window.WebGLRenderingContext &&
                (
                    canvas.getContext("webgl") ||
                    canvas.getContext("experimental-webgl")
                )
            );

        } catch (error) {

            return false;

        }

    }


    if (!checkWebGL()) {

        if (loading) {

            loading.innerHTML = `
                <p>3D rendering is not supported by this browser.</p>
            `;

        }

        console.error("TEXORA 3D: WebGL unavailable.");

        return;

    }


    /* ================================================
       03. SCENE
    ================================================ */

    const scene = new THREE.Scene();

    scene.background = new THREE.Color("#F5F0FA");

    scene.fog = new THREE.Fog(
        "#F5F0FA",
        18,
        45
    );


    /* ================================================
       04. CAMERA
    ================================================ */

    const camera = new THREE.PerspectiveCamera(
        45,
        1,
        0.1,
        100
    );

    camera.position.set(10, 8, 12);


    /* ================================================
       05. RENDERER
    ================================================ */

    let renderer;

    try {

        renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });

    } catch (error) {

        console.error("TEXORA 3D Renderer:", error);

        if (loading) {
            loading.innerHTML = "<p>Unable to initialize 3D factory.</p>";
        }

        return;

    }


    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 1.75)
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.shadowMap.enabled = true;

    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = "";

    container.appendChild(renderer.domElement);


    /* ================================================
       06. CAMERA CONTROLS
    ================================================ */

    const controls = new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.enableDamping = true;

    controls.dampingFactor = 0.06;

    controls.enablePan = true;

    controls.minDistance = 5;

    controls.maxDistance = 22;

    controls.maxPolarAngle = Math.PI / 2.05;

    controls.target.set(0, 1, 0);


    /* ================================================
       07. LIGHTING
    ================================================ */

    scene.add(
        new THREE.HemisphereLight(
            "#FFFFFF",
            "#D5C5E5",
            2.1
        )
    );


    const mainLight = new THREE.DirectionalLight(
        "#FFFFFF",
        3
    );

    mainLight.position.set(8, 14, 9);

    mainLight.castShadow = true;

    mainLight.shadow.mapSize.set(1024, 1024);

    scene.add(mainLight);


    const purpleLight = new THREE.PointLight(
        "#B99AFF",
        32,
        25
    );

    purpleLight.position.set(-5, 5, 4);

    scene.add(purpleLight);


    const goldLight = new THREE.PointLight(
        "#E9C77E",
        25,
        25
    );

    goldLight.position.set(5, 5, -5);

    scene.add(goldLight);


    /* ================================================
       08. MATERIALS
    ================================================ */

    const materials = {

        floor: new THREE.MeshStandardMaterial({
            color: "#E9E2F0",
            roughness: 0.85
        }),

        metal: new THREE.MeshStandardMaterial({
            color: "#B8B4C4",
            metalness: 0.65,
            roughness: 0.3
        }),

        purple: new THREE.MeshStandardMaterial({
            color: "#8063B5",
            metalness: 0.3,
            roughness: 0.4
        }),

        gold: new THREE.MeshStandardMaterial({
            color: "#C6A66D",
            metalness: 0.65,
            roughness: 0.3
        }),

        fabric: new THREE.MeshStandardMaterial({
            color: "#A78ACB",
            roughness: 0.95,
            side: THREE.DoubleSide
        }),

        white: new THREE.MeshStandardMaterial({
            color: "#FFFFFF",
            roughness: 0.4
        }),

        dark: new THREE.MeshStandardMaterial({
            color: "#493B58",
            metalness: 0.4,
            roughness: 0.4
        })

    };


    /* ================================================
       09. OBJECT HELPER
    ================================================ */

    function createBox(
        parent,
        width,
        height,
        depth,
        material,
        x,
        y,
        z
    ) {

        const mesh = new THREE.Mesh(

            new THREE.BoxGeometry(
                width,
                height,
                depth
            ),

            material

        );

        mesh.position.set(x, y, z);

        mesh.castShadow = true;

        mesh.receiveShadow = true;

        parent.add(mesh);

        return mesh;

    }


    /* ================================================
       10. FACTORY FLOOR
    ================================================ */

    const floor = new THREE.Mesh(

        new THREE.PlaneGeometry(24, 24),

        materials.floor

    );

    floor.rotation.x = -Math.PI / 2;

    floor.position.y = -0.15;

    floor.receiveShadow = true;

    scene.add(floor);


    const grid = new THREE.GridHelper(
        24,
        24,
        "#BBA6D7",
        "#D8CDE7"
    );

    grid.position.y = -0.13;

    scene.add(grid);


    /* ================================================
       11. FABRIC TABLE
    ================================================ */

    const tableGroup = new THREE.Group();

    createBox(
        tableGroup,
        5,
        0.25,
        3,
        materials.metal,
        0,
        1.1,
        0
    );


    [-2, 2].forEach(x => {

        [-1, 1].forEach(z => {

            createBox(
                tableGroup,
                0.18,
                1.1,
                0.18,
                materials.dark,
                x,
                0.5,
                z
            );

        });

    });


    const fabric = new THREE.Mesh(

        new THREE.PlaneGeometry(4.5, 2.5, 30, 20),

        materials.fabric

    );

    fabric.rotation.x = -Math.PI / 2;

    fabric.position.set(0, 1.26, 0);

    tableGroup.add(fabric);


    scene.add(tableGroup);


    /* ================================================
       12. CUTTING MACHINE
    ================================================ */

    const cuttingMachine = new THREE.Group();

    createBox(
        cuttingMachine,
        2.5,
        0.25,
        1.5,
        materials.dark,
        0,
        2.2,
        0
    );


    [-1, 1].forEach(x => {

        createBox(
            cuttingMachine,
            0.25,
            1.8,
            0.25,
            materials.metal,
            x,
            1.1,
            0
        );

    });


    const cutter = createBox(
        cuttingMachine,
        0.25,
        0.5,
        0.3,
        materials.gold,
        0,
        1.85,
        0
    );


    scene.add(cuttingMachine);


    /* ================================================
       13. SEWING MACHINE
    ================================================ */

    const sewingMachine = new THREE.Group();

    createBox(
        sewingMachine,
        2.2,
        0.2,
        1.2,
        materials.metal,
        0,
        1.1,
        0
    );


    createBox(
        sewingMachine,
        0.3,
        1.4,
        0.3,
        materials.dark,
        -0.8,
        0.4,
        0
    );


    createBox(
        sewingMachine,
        1.2,
        0.5,
        0.7,
        materials.purple,
        0,
        1.55,
        0
    );


    const needle = createBox(
        sewingMachine,
        0.06,
        0.55,
        0.06,
        materials.gold,
        0.35,
        1.15,
        0
    );


    scene.add(sewingMachine);


    /* ================================================
       14. INSPECTION SCANNER
    ================================================ */

    const scanner = new THREE.Group();


    createBox(
        scanner,
        2.8,
        0.15,
        0.25,
        materials.dark,
        0,
        2.7,
        0
    );


    [-1.3, 1.3].forEach(x => {

        createBox(
            scanner,
            0.15,
            2.7,
            0.25,
            materials.metal,
            x,
            1.35,
            0
        );

    });


    const scannerBeam = createBox(
        scanner,
        2.5,
        0.035,
        0.04,
        new THREE.MeshBasicMaterial({
            color: "#B58AFF"
        }),
        0,
        2.1,
        0.2
    );


    scene.add(scanner);


    /* ================================================
       15. QUALITY CHECK
    ================================================ */

    const qualityFrame = new THREE.Group();


    createBox(
        qualityFrame,
        2.5,
        0.15,
        0.15,
        materials.gold,
        0,
        2.4,
        0
    );


    [-1.2, 1.2].forEach(x => {

        createBox(
            qualityFrame,
            0.15,
            2.4,
            0.15,
            materials.gold,
            x,
            1.2,
            0
        );

    });


    scene.add(qualityFrame);


    /* ================================================
       16. PACKAGING
    ================================================ */

    const packaging = new THREE.Group();


    createBox(
        packaging,
        1.6,
        1,
        1.4,
        materials.gold,
        0,
        0.5,
        0
    );


    const boxTop = createBox(
        packaging,
        1.7,
        0.08,
        1.5,
        materials.white,
        0,
        1.05,
        0
    );


    scene.add(packaging);


    /* ================================================
       17. DELIVERY VEHICLE
    ================================================ */

    const delivery = new THREE.Group();


    createBox(
        delivery,
        2.8,
        1,
        1.2,
        materials.white,
        0,
        0.9,
        0
    );


    createBox(
        delivery,
        1,
        0.75,
        1.1,
        materials.purple,
        1.4,
        0.8,
        0
    );


    const wheels = [];


    [-0.9, 1.3].forEach(x => {

        [-0.65, 0.65].forEach(z => {

            const wheel = new THREE.Mesh(

                new THREE.CylinderGeometry(
                    0.35,
                    0.35,
                    0.18,
                    24
                ),

                materials.dark

            );

            wheel.rotation.x = Math.PI / 2;

            wheel.position.set(x, 0.35, z);

            delivery.add(wheel);

            wheels.push(wheel);

        });

    });


    scene.add(delivery);


    /* ================================================
       18. STAGE CONFIGURATION
    ================================================ */

    const stageObjects = [

        scanner,
        cuttingMachine,
        sewingMachine,
        qualityFrame,
        packaging,
        delivery

    ];


    const stageNames = [

        "Fabric Inspection",
        "Fabric Cutting",
        "Stitching",
        "Quality Check",
        "Packaging",
        "Delivery"

    ];


    let currentStage = 0;


    function showStage(stageIndex) {

        if (
            !Number.isInteger(stageIndex) ||
            stageIndex < 0 ||
            stageIndex >= stageObjects.length
        ) {
            return;
        }


        currentStage = stageIndex;


        stageObjects.forEach((object, index) => {

            object.visible = index === stageIndex;

        });


        tableGroup.visible = true;


        camera.position.set(10, 8, 12);

        controls.target.set(0, 1, 0);

        controls.update();


        console.log(
            "TEXORA 3D STAGE:",
            stageNames[stageIndex]
        );

    }


    /* ================================================
       19. STAGE CHANGE EVENT
    ================================================ */

    window.addEventListener(
        "texora:stagechange",
        event => {

            const stageIndex =
                event.detail?.index ??
                event.detail?.stageIndex;


            if (typeof stageIndex === "number") {

                showStage(stageIndex);

            }

        }
    );


    /* ================================================
       20. ANIMATION
    ================================================ */

    const clock = new THREE.Clock();

    let animationFrame = null;


    function animate() {

        animationFrame = requestAnimationFrame(animate);

        const elapsed = clock.getElapsedTime();


        cutter.position.x =
            Math.sin(elapsed * 2) * 0.8;


        needle.position.y =
            1.15 +
            Math.abs(Math.sin(elapsed * 12)) * 0.35;


        scannerBeam.position.z =
            Math.sin(elapsed * 2) * 0.7;


        packaging.rotation.y =
            currentStage === 4
                ? Math.sin(elapsed * 1.5) * 0.15
                : 0;


        if (currentStage === 5) {

            wheels.forEach(wheel => {

                wheel.rotation.z += 0.025;

            });

        }


        purpleLight.position.x =
            Math.sin(elapsed * 0.5) * 5;


        controls.update();

        renderer.render(scene, camera);

    }


    /* ================================================
       21. RESPONSIVE RESIZE
    ================================================ */

    function resizeRenderer() {

        const width = container.clientWidth;

        const height = container.clientHeight;


        if (!width || !height) return;


        camera.aspect = width / height;

        camera.updateProjectionMatrix();


        renderer.setSize(
            width,
            height,
            false
        );

    }


    const resizeObserver = new ResizeObserver(
        resizeRenderer
    );

    resizeObserver.observe(container);

    window.addEventListener(
        "resize",
        resizeRenderer
    );


    /* ================================================
       22. INITIALIZE
    ================================================ */

    resizeRenderer();

    showStage(0);

    animate();


    if (loading) {

        loading.style.display = "none";

    }


    /* ================================================
       23. GLOBAL CONTROL
    ================================================ */

    window.TEXORA_FACTORY_3D = {

        showStage,

        getCurrentStage() {
            return currentStage;
        },

        destroy() {

            cancelAnimationFrame(animationFrame);

            resizeObserver.disconnect();

            controls.dispose();

            renderer.dispose();

        }

    };


    console.log(
        "TEXORA 2050 — INTERACTIVE 3D FACTORY ONLINE"
    );


})();