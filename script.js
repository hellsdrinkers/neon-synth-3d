// --- 1. CONFIGURAÇÃO DO MIXER (UI) ---
const NUM_CHANNELS = 8;
const defaultFreqs = [440, 554.37, 659.25, 880, 0, 0, 0, 0]; // A Major Chord + Oitava
const defaultVols = [0.5, 0.5, 0.5, 0.3, 0, 0, 0, 0];

const mixerBoard = document.getElementById('mixer-board');
const btnPower = document.getElementById('btn-power');
const masterVolControl = document.getElementById('master-vol');
const waveTypeControl = document.getElementById('onda');

let isPlaying = false;

// Estado dos Canais
const channels = [];

for (let i = 0; i < NUM_CHANNELS; i++) {
    const ch = document.createElement('div');
    ch.className = 'channel';
    if(defaultVols[i] > 0) ch.classList.add('active');

    ch.innerHTML = `
        <div class="ch-title">CH ${i + 1}</div>
        <input type="number" class="freq-input" id="freq-${i}" value="${defaultFreqs[i]}">
        <div style="font-size: 0.7rem; color: #666;">Hz</div>
        
        <div class="fader-container">
            <input type="range" orient="vertical" id="vol-${i}" min="0" max="1" step="0.01" value="${defaultVols[i]}">
        </div>
        
        <div class="val-display" id="val-${i}">${Math.round(defaultVols[i] * 100)}%</div>
    `;
    mixerBoard.appendChild(ch);

    channels.push({
        freqInput: document.getElementById(`freq-${i}`),
        volInput: document.getElementById(`vol-${i}`),
        valDisplay: document.getElementById(`val-${i}`),
        uiEl: ch,
        oscillator: null,
        gainNode: null
    });

    // Eventos UI
    channels[i].volInput.addEventListener('input', (e) => {
        const val = e.target.value;
        channels[i].valDisplay.innerText = Math.round(val * 100) + '%';
        if (val > 0) channels[i].uiEl.classList.add('active');
        else channels[i].uiEl.classList.remove('active');
        updateAudio(i);
    });

    channels[i].freqInput.addEventListener('input', () => updateAudio(i));
}


// --- 2. MOTOR DE ÁUDIO (Web Audio API) ---
let audioCtx;
let masterGain;

function initAudio() {
    if (audioCtx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
    
    masterGain = audioCtx.createGain();
    masterGain.gain.value = masterVolControl.value;
    masterGain.connect(audioCtx.destination);

    // Criação dos nós
    for (let i = 0; i < NUM_CHANNELS; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = waveTypeControl.value;
        osc.frequency.value = parseFloat(channels[i].freqInput.value) || 0;
        
        gain.gain.value = isPlaying ? parseFloat(channels[i].volInput.value) : 0;

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start();

        channels[i].oscillator = osc;
        channels[i].gainNode = gain;
    }
}

function updateAudio(index) {
    if (!audioCtx || !isPlaying) return;
    const freq = parseFloat(channels[index].freqInput.value) || 0;
    const vol = parseFloat(channels[index].volInput.value) || 0;

    channels[index].oscillator.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.1);
    channels[index].gainNode.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.1);
}

masterVolControl.addEventListener('input', (e) => {
    if (masterGain) masterGain.gain.setTargetAtTime(e.target.value, audioCtx.currentTime, 0.1);
});

waveTypeControl.addEventListener('change', (e) => {
    if (!audioCtx) return;
    for (let i = 0; i < NUM_CHANNELS; i++) {
        channels[i].oscillator.type = e.target.value;
    }
});

btnPower.addEventListener('click', () => {
    if (!audioCtx) initAudio();

    isPlaying = !isPlaying;
    
    if (isPlaying) {
        audioCtx.resume();
        btnPower.innerText = 'POWER OFF / MUTE';
        btnPower.className = 'btn power-on';
        for (let i = 0; i < NUM_CHANNELS; i++) {
            channels[i].gainNode.gain.setTargetAtTime(parseFloat(channels[i].volInput.value), audioCtx.currentTime, 0.1);
        }
    } else {
        btnPower.innerText = 'POWER ON / PLAY SOUND';
        btnPower.className = 'btn power-off';
        for (let i = 0; i < NUM_CHANNELS; i++) {
            channels[i].gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
        }
    }
});


// --- 3. MOTOR GRÁFICO 3D (Three.js) ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

camera.position.set(0, 15, 40);
camera.lookAt(0, 0, 0);

// Criar Linhas da Onda
const pointsCount = 400;
const waveGroup = new THREE.Group();
scene.add(waveGroup);

const materials = [
    new THREE.LineBasicMaterial({ color: 0x00f3ff, transparent: true, opacity: 0.8 }),
    new THREE.LineBasicMaterial({ color: 0xff00ff, transparent: true, opacity: 0.8 }),
    new THREE.LineBasicMaterial({ color: 0x00ffaa, transparent: true, opacity: 0.8 })
];

const waveLines = [];
const geometries = [];

// Três linhas para dar um efeito 3D (Soma, e mais duas defasadas)
for (let j = 0; j < 3; j++) {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(pointsCount * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    
    const line = new THREE.Line(geo, materials[j]);
    line.position.z = j * 2 - 2; // Espalhadas no eixo Z
    
    waveGroup.add(line);
    waveLines.push(line);
    geometries.push(geo);
}

// Grelha de Chão Matrix
const gridHelper = new THREE.GridHelper(100, 50, 0xff00ff, 0x111133);
gridHelper.position.y = -10;
scene.add(gridHelper);

// Variável de tempo para animação
let time = 0;

function animate() {
    requestAnimationFrame(animate);

    time += 0.05;

    // Rotação suave da câmera
    camera.position.x = Math.sin(time * 0.1) * 10;
    camera.lookAt(0, 0, 0);

    // Calcular forma da onda baseada no áudio real e desenhar em 3D
    const type = waveTypeControl.value;

    for (let j = 0; j < 3; j++) {
        const positions = geometries[j].attributes.position.array;
        
        for (let i = 0; i < pointsCount; i++) {
            const x = (i / pointsCount) * 60 - 30; // Mapeia X de -30 a +30
            let y = 0;
            
            // Somar as ondas baseadas nos controles (Apenas aproximação visual rápida)
            for (let c = 0; c < NUM_CHANNELS; c++) {
                const freq = parseFloat(channels[c].freqInput.value) || 0;
                let vol = parseFloat(channels[c].volInput.value) || 0;
                
                // Se não está tocando, o visual fica "flat"
                if (!isPlaying) vol *= 0.1; 

                // Ajustar a frequência visual (divisão alta para não virar borrão na tela)
                const visFreq = freq / 100;
                
                // Defasagem baseada no índice da linha (j) para criar volume 3D
                const phase = time * (visFreq) + (j * 0.5); 
                const t = x * visFreq - phase;

                if (type === 'sine') {
                    y += Math.sin(t) * (vol * 5);
                } else if (type === 'square') {
                    y += Math.sign(Math.sin(t)) * (vol * 5);
                } else if (type === 'sawtooth') {
                    y += (t % Math.PI) / Math.PI * (vol * 10) - (vol * 5);
                } else {
                    y += Math.sin(t) * (vol * 5); // Fallback
                }
            }

            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = 0;
        }
        geometries[j].attributes.position.needsUpdate = true;
    }

    // Rotacionar levemente o grupo de ondas
    waveGroup.rotation.y = Math.sin(time * 0.05) * 0.2;
    waveGroup.rotation.z = Math.cos(time * 0.03) * 0.1;

    renderer.render(scene, camera);
}

// Redimensionamento de Janela
window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

// Iniciar Loop
animate();
