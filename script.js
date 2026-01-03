import DiceBox from "./dice-box.es.min.js";

const rollSound = new Audio('assets/sounds/roll.mp3');

// --- THE ELEMENTAL SPELLBOOK ---
const themes = {
    "fire": { hex: "#8b0000", text: "#ffaa00" },
    "frost": { hex: "#008b8b", text: "#e0ffff" },
    "wind": { hex: "#708090", text: "#f0f8ff" },
    "earth": { hex: "#3e2723", text: "#90ee90" },
    "electro": { hex: "#2f1b4e", text: "#ffff00" }
};

// --- RANDOM THOUGHTS LIST ---
const loadingMessages = [
    "Something is plotting very this moment...",
    "Trying to make a smart move...",
    "Checking if luck is on your side...",
    "Trying to convince Hale...",
    "Gathering the energy of positivism...",
    "Thinking about an orc...",
    "Daydreaming...",
    "Selling the souls of the dead...",
    "Counting dragons to sleep..."
];

// Set "Fire" as the starting theme
let currentTheme = themes['fire'];

// CONFIGURATION
const box = new DiceBox({
  container: "#dice-box",
  assetPath: "/assets/", 
  scale: 12,           
  themeColor: currentTheme.hex,
  themeColorText: currentTheme.text,
  gravity: 3,
  mass: 5,
  friction: 0.8
});

box.init().then(() => {
    console.log("Adventure Awaits!");
});

let dicePool = []; 

// --- EVENT LISTENERS ---
document.querySelectorAll('.die-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const sides = Number(btn.dataset.sides);
        addToPool(sides);
    });
});

document.getElementById('roll-btn').addEventListener('click', rollAll);
document.querySelector('.clear-btn').addEventListener('click', clearPool);

document.getElementById('theme-select').addEventListener('change', (e) => {
    const selected = e.target.value;
    currentTheme = themes[selected];
    box.updateConfig({
        themeColor: currentTheme.hex,
        themeColorText: currentTheme.text
    });
});

// --- HELPER FUNCTIONS ---
function addToPool(sides) {
    dicePool.push(sides);
    updateStagingArea();
    if (navigator.vibrate) navigator.vibrate(5);
}

function removeDie(index) {
    dicePool.splice(index, 1);
    updateStagingArea();
}

function clearPool() {
    dicePool = [];
    updateStagingArea();
    box.clear();
    document.getElementById('result-display').innerText = "0";
    document.getElementById('breakdown-display').innerText = "Ready for Adventure...";
}

function updateStagingArea() {
    const stagingDiv = document.getElementById('staging-area');
    stagingDiv.innerHTML = ""; 

    if (dicePool.length === 0) {
        stagingDiv.innerText = "Select runes...";
        stagingDiv.style.color = "#888";
        return;
    }

    dicePool.forEach((sides, index) => {
        const token = document.createElement('div');
        token.className = 'die-token';
        token.innerText = "d" + sides;
        token.onclick = () => removeDie(index);
        token.style.animationDelay = `${index * 0.05}s`;
        
        token.style.background = currentTheme.hex;
        token.style.color = currentTheme.text;
        token.style.borderColor = currentTheme.text;

        stagingDiv.appendChild(token);
    });
}

// --- ROLL FUNCTION WITH RANDOM TEXT ---
async function rollAll() {
    if (dicePool.length === 0) return;

    try {
        const soundClone = rollSound.cloneNode(true);
        soundClone.volume = 0.6;
        soundClone.play();
    } catch(e) {}

    document.getElementById('result-display').innerText = "...";

    // 1. PICK A RANDOM MESSAGE
    const randomMsg = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
    document.getElementById('breakdown-display').innerText = randomMsg;

    const rollList = dicePool.map(sides => {
        return {
            sides: sides,
            qty: 1,
            themeColor: currentTheme.hex,
            themeColorText: currentTheme.text
        };
    });
    
    try {
        const results = await box.roll(rollList);
        
        let total = 0;
        let details = [];

        const collectResults = (data) => {
            if (Array.isArray(data)) {
                data.forEach(item => collectResults(item));
            }
            else if (data.rolls) {
                collectResults(data.rolls);
            }
            else if (data.hasOwnProperty('value')) {
                total += data.value;
                const label = data.sides ? `d${data.sides}` : `d?`;
                details.push(`${label}: ${data.value}`);
            }
        };

        collectResults(results);

        document.getElementById('result-display').innerText = total;
        document.getElementById('breakdown-display').innerText = details.join(',  ');

        if (navigator.vibrate) navigator.vibrate([50, 50, 50]);
        
    } catch (e) {
        console.error("Roll error:", e);
        document.getElementById('result-display').innerText = "Fizzle...";
    }
}