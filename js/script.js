import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { randFloatSpread } from 'three/src/math/MathUtils.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
const loader = new GLTFLoader();

loader.setMeshoptDecoder(MeshoptDecoder);

const visor = document.getElementById('visualizacao');
const botoesAngulo = document.querySelectorAll('[data-angulo]');
const botoesCor = document.querySelectorAll('[data-cor]');
let porsche;
let corSelecionada;
let scale = 75;
const centroCarro = new THREE.Vector3();
const cena = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(25, visor.clientWidth / visor.clientHeight, 0.1, 1000);
const renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });

renderizador.setSize(visor.clientWidth, visor.clientHeight);
visor.appendChild(renderizador.domElement);
cena.add(new THREE.HemisphereLight(0xffffff, 0x555566, 2));

const luz = new THREE.DirectionalLight(0xffffff, 3);
luz.position.set(5, 8, 6);
cena.add(luz);

camera.position.set(0, 1.2, 7);
const controles = new OrbitControls(camera, renderizador.domElement);
controles.enableDamping = true;
controles.dampingFactor = 0.05;
controles.enableZoom = true;
controles.enablePan = false;
controles.minDistance = 600;
controles.maxDistance = 600;
controles.maxPolarAngle = Math.PI / 2;

function posicionarVista(deslocamento, vistaSuperior = false, elevarCarro = false) {
    const superiorVertical = vistaSuperior && window.innerWidth < 440;
    camera.up.set(
        vistaSuperior && !superiorVertical ? 1 : 0,
        vistaSuperior ? 0 : 1,
        superiorVertical ? 1 : 0
    );
    const alvo = centroCarro.clone();
    if (elevarCarro) alvo.y -= 20;
    controles.target.copy(alvo);
    camera.position.set(
        alvo.x + deslocamento[0],
        alvo.y + deslocamento[1],
        alvo.z + deslocamento[2]
    );
    controles.update();
}



loader.load('/assets/Model_3D/porsche_otimizado.glb', ({ scene: carro }) => {
        scale = window.innerWidth < 440 ? 40 : 75;
        carro.scale.set(scale, scale, scale);
        cena.add(carro);
        carro.position.set(0, -15, -10);
        porsche = carro;
        visor.querySelector('.texto-reserva')?.remove();
        new THREE.Box3().setFromObject(porsche).getCenter(centroCarro);
        posicionarVista([0, 1.2, 7], false, true);
        if (corSelecionada) pintarCarro(corSelecionada);
    }, undefined, (erro) => {
        console.error('Erro ao carregar Porsche:', erro);
    });

function redimensionar() {
    camera.aspect = visor.clientWidth / visor.clientHeight;
    camera.updateProjectionMatrix();
    renderizador.setSize(visor.clientWidth, visor.clientHeight);
    if (porsche) {
        scale = window.innerWidth < 440 ? 40 : 75;
        porsche.scale.set(scale, scale, scale);
        new THREE.Box3().setFromObject(porsche).getCenter(centroCarro);
        posicionarVista([0, 1.2, 7], false, true);
    }
}
window.addEventListener('resize', redimensionar);

function animar() {
    requestAnimationFrame(animar);
    controles.update();
    renderizador.render(cena, camera);
}
animar();


botoesAngulo.forEach(botao => {
    botao.addEventListener('click', () => {
        const angulo = botao.getAttribute('data-angulo');
        console.log(angulo);

        if (!porsche) return;

        const vistas = {
            traseiro: [0, 0.8, -7],
            frontal: [0, 0, 7],
            lateral: [-7, 0.8, 0],
            superior: [0, 7, 0]
        };
        const deslocamento = vistas[angulo];
        if (!deslocamento) return;

        posicionarVista(deslocamento, angulo === 'superior');
    });
});

const cores = {
    branca: '#f5f5f2',
    vermelha: '#b7192d',
    preta: '#171717',
    cinza: '#8b8b87',
    azul: '#1e90ff',
    roxo: '#800080',
    laranja: '#ff5100',
    rosa: '#ff61b0'
};

function pintarCarro(cor) {
    
    porsche.traverse((objeto) => {
        if (!objeto.isMesh) return;

        const materiais = Array.isArray(objeto.material)
            ? objeto.material
            : [objeto.material];

        materiais.forEach((material) => {
            const nomeMaterial = material.name.toLowerCase();
            if (nomeMaterial === 'body' || nomeMaterial.includes('paint')) {
                material.vertexColors = false;
                material.color.set(cor);
                material.needsUpdate = true;
            }
        });
    });
}

botoesCor.forEach((botao) => {
    botao.addEventListener('click', () => {
        corSelecionada = cores[botao.dataset.cor];
        if (porsche && corSelecionada) pintarCarro(corSelecionada);
    });
});
