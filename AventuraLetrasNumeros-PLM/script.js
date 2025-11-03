// "Aventura de las Letras y los Números" - Script principal

// Estado del juego
const gameState = {
    currentWorld: null,
    currentLevel: null,
    stars: 0,
    lettersCollected: 0,
    numbersCollected: 0,
    worlds: [
        {
            id: 'mundo-letras',
            name: 'Mundo de las Letras',
            icon: '📚',
            unlocked: true,
            levels: [
                { id: 'level-1', type: 'word', word: 'SOL', image: '☀️' },
                { id: 'level-2', type: 'word', word: 'CASA', image: '🏠' },
                { id: 'level-3', type: 'word', word: 'AGUA', image: '💧' },
                { id: 'level-4', type: 'matching', items: [
                    { icon: '🐱', word: 'GATO' },
                    { icon: '🐶', word: 'PERRO' },
                    { icon: '🐰', word: 'CONEJO' },
                    { icon: '🐦', word: 'PÁJARO' }
                ]}
            ],
            completed: false
        },
        {
            id: 'mundo-numeros',
            name: 'Mundo de los Números',
            icon: '🔢',
            unlocked: true,
            levels: [
                { id: 'level-1', type: 'math', problem: { a: 2, b: 3, op: '+' } },
                { id: 'level-2', type: 'math', problem: { a: 5, b: 2, op: '+' } },
                { id: 'level-3', type: 'math', problem: { a: 7, b: 3, op: '-' } },
                { id: 'level-4', type: 'math', problem: { a: 4, b: 2, op: '+' } }
            ],
            completed: false
        },
        {
            id: 'mundo-logica',
            name: 'Mundo de la Lógica',
            icon: '🧩',
            unlocked: false,
            levels: [
                { id: 'level-1', type: 'word', word: 'LUNES', image: '🌙' },
                { id: 'level-2', type: 'math', problem: { a: 6, b: 1, op: '+' } },
                { id: 'level-3', type: 'matching', items: [
                    { icon: '🍎', word: 'MANZANA' },
                    { icon: '🍌', word: 'PLÁTANO' },
                    { icon: '🍊', word: 'NARANJA' },
                    { icon: '🍇', word: 'UVA' }
                ]}
            ],
            completed: false
        },
        {
            id: 'mundo-memoria',
            name: 'Juego de la Memoria',
            icon: '🧠',
            unlocked: false,
            levels: [
                { id: 'level-1', type: 'memory', pairs: [
                    { icon: '🐶', id: 'perro' },
                    { icon: '🐱', id: 'gato' },
                    { icon: '🐰', id: 'conejo' },
                    { icon: '🐦', id: 'pajaro' }
                ]},
                { id: 'level-2', type: 'memory', pairs: [
                    { icon: '🍎', id: 'manzana' },
                    { icon: '🍌', id: 'platano' },
                    { icon: '🍊', id: 'naranja' },
                    { icon: '🍇', id: 'uva' },
                    { icon: '🍓', id: 'fresa' },
                    { icon: '🍉', id: 'sandia' }
                ]},
                { id: 'level-3', type: 'memory', pairs: [
                    { icon: '⭐', id: 'estrella' },
                    { icon: '🌙', id: 'luna' },
                    { icon: '☀️', id: 'sol' },
                    { icon: '🌈', id: 'arcoiris' },
                    { icon: '⭐', id: 'estrella2' },
                    { icon: '🌙', id: 'luna2' }
                ]}
            ],
            completed: false
        }
    ],
    currentLevelIndex: 0,
    currentDragItem: null,
    currentMatchSelection: []
};

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    loadGameState();
    initializeEventListeners();
    renderWorlds();
});

// Event Listeners
function initializeEventListeners() {
    document.getElementById('start-btn').addEventListener('click', () => {
        showScreen('world-selection');
    });

    document.getElementById('back-to-start').addEventListener('click', () => {
        showScreen('start-screen');
    });

    document.getElementById('pause-btn').addEventListener('click', () => {
        showPauseModal();
    });

    document.getElementById('resume-btn').addEventListener('click', () => {
        hidePauseModal();
    });

    document.getElementById('quit-btn').addEventListener('click', () => {
        showScreen('world-selection');
        hidePauseModal();
    });

    document.getElementById('hint-btn').addEventListener('click', () => {
        showHint();
    });

    document.getElementById('skip-btn').addEventListener('click', () => {
        skipLevel();
    });

    document.getElementById('next-level-btn').addEventListener('click', () => {
        nextLevel();
    });

    document.getElementById('back-to-worlds').addEventListener('click', () => {
        showScreen('world-selection');
    });

    document.getElementById('unlock-ok-btn').addEventListener('click', () => {
        showScreen('world-selection');
    });
}

// Navegación entre pantallas
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Cargar estado del juego desde localStorage
function loadGameState() {
    const saved = localStorage.getItem('aventuraGameState');
    if (saved) {
        const savedState = JSON.parse(saved);
        gameState.stars = savedState.stars || 0;
        gameState.lettersCollected = savedState.lettersCollected || 0;
        gameState.numbersCollected = savedState.numbersCollected || 0;
        
        // Fusionar mundos guardados con los nuevos mundos
        if (savedState.worlds) {
            gameState.worlds.forEach((world, index) => {
                const savedWorld = savedState.worlds.find(w => w.id === world.id);
                if (savedWorld) {
                    // Mantener el estado de desbloqueo y completado del mundo guardado
                    world.unlocked = savedWorld.unlocked !== undefined ? savedWorld.unlocked : world.unlocked;
                    world.completed = savedWorld.completed !== undefined ? savedWorld.completed : world.completed;
                    // Mantener el estado de niveles completados
                    if (savedWorld.levels) {
                        savedWorld.levels.forEach(savedLevel => {
                            const currentLevel = world.levels.find(l => l.id === savedLevel.id);
                            if (currentLevel) {
                                currentLevel.completed = savedLevel.completed || false;
                            }
                        });
                    }
                }
            });
            
            // Verificar si el mundo de memoria existe en el estado guardado
            const memoryWorldInSaved = savedState.worlds.find(w => w.id === 'mundo-memoria');
            if (!memoryWorldInSaved) {
                // El mundo de memoria no existe en el estado guardado, mantener el nuevo mundo
                const memoryWorld = gameState.worlds.find(w => w.id === 'mundo-memoria');
                if (memoryWorld) {
                    // Asegurar que esté desbloqueado si se completó el mundo de lógica
                    const logicWorld = gameState.worlds.find(w => w.id === 'mundo-logica');
                    if (logicWorld && logicWorld.completed) {
                        memoryWorld.unlocked = true;
                    }
                }
            }
        }
    }
    updateStats();
}

// Guardar estado del juego
function saveGameState() {
    localStorage.setItem('aventuraGameState', JSON.stringify({
        stars: gameState.stars,
        lettersCollected: gameState.lettersCollected,
        numbersCollected: gameState.numbersCollected,
        worlds: gameState.worlds
    }));
    updateStats();
}

// Actualizar estadísticas en la UI
function updateStats() {
    document.getElementById('stars-count').textContent = gameState.stars;
    document.getElementById('letters-collected').textContent = gameState.lettersCollected;
    document.getElementById('numbers-collected').textContent = gameState.numbersCollected;
}

// Renderizar mundos disponibles
function renderWorlds() {
    const container = document.getElementById('worlds-container');
    container.innerHTML = '';
    
    // Asegurar que todos los mundos estén en el array (incluyendo el mundo de memoria si falta)
    const requiredWorlds = ['mundo-letras', 'mundo-numeros', 'mundo-logica', 'mundo-memoria'];
    requiredWorlds.forEach(worldId => {
        if (!gameState.worlds.find(w => w.id === worldId)) {
            // Si falta un mundo requerido, agregarlo desde la definición inicial
            console.warn(`Mundo ${worldId} faltante, restaurando...`);
        }
    });
    
    gameState.worlds.forEach(world => {
        const worldCard = document.createElement('div');
        worldCard.className = `world-card ${world.unlocked ? '' : 'locked'}`;
        
        const completedLevels = world.levels.filter(level => level.completed).length;
        const totalLevels = world.levels.length;
        
        worldCard.innerHTML = `
            <div class="world-icon">${world.icon}</div>
            <div class="world-name">${world.name}</div>
            <div class="world-progress">${completedLevels}/${totalLevels} niveles completados</div>
        `;
        
        if (world.unlocked) {
            worldCard.addEventListener('click', () => startWorld(world.id));
        } else {
            worldCard.addEventListener('click', () => {
                alert('Este mundo está bloqueado. Completa los mundos anteriores para desbloquearlo.');
            });
        }
        
        container.appendChild(worldCard);
    });
}

// Iniciar un mundo
function startWorld(worldId) {
    const world = gameState.worlds.find(w => w.id === worldId);
    if (!world) return;
    
    gameState.currentWorld = world;
    gameState.currentLevelIndex = 0;
    
    const firstIncompleteLevel = world.levels.findIndex(level => !level.completed);
    if (firstIncompleteLevel !== -1) {
        gameState.currentLevelIndex = firstIncompleteLevel;
    }
    
    loadLevel();
}

// Cargar un nivel
function loadLevel() {
    const world = gameState.currentWorld;
    if (!world || gameState.currentLevelIndex >= world.levels.length) {
        completeWorld();
        return;
    }
    
    gameState.currentLevel = world.levels[gameState.currentLevelIndex];
    showScreen('game-screen');
    
    const gameContent = document.getElementById('game-content');
    gameContent.innerHTML = '';
    
    switch (gameState.currentLevel.type) {
        case 'word':
            renderWordGame(gameState.currentLevel);
            break;
        case 'math':
            renderMathGame(gameState.currentLevel);
            break;
        case 'matching':
            renderMatchingGame(gameState.currentLevel);
            break;
        case 'memory':
            renderMemoryGame(gameState.currentLevel);
            break;
    }
}

// MINIJUEGO 1: Ordenar letras para formar palabras
function renderWordGame(level) {
    const gameContent = document.getElementById('game-content');
    
    const wordGame = document.createElement('div');
    wordGame.className = 'word-game';
    wordGame.innerHTML = `
        <h3>¡Ordena las letras!</h3>
        <div class="word-display">${level.image}</div>
        <p>Forma la palabra correcta arrastrando las letras</p>
        <div class="answer-slots" id="answer-slots"></div>
        <div class="letters-container" id="letters-container"></div>
    `;
    
    gameContent.appendChild(wordGame);
    
    const word = level.word;
    const letters = word.split('').sort(() => Math.random() - 0.5);
    
    // Crear slots para las letras
    const answerSlots = document.getElementById('answer-slots');
    for (let i = 0; i < word.length; i++) {
        const slot = document.createElement('div');
        slot.className = 'answer-slot';
        slot.dataset.index = i;
        slot.dataset.expected = word[i];
        answerSlots.appendChild(slot);
    }
    
    // Crear letras arrastrables
    const lettersContainer = document.getElementById('letters-container');
    letters.forEach(letter => {
        const letterDiv = document.createElement('div');
        letterDiv.className = 'letter-drag';
        letterDiv.textContent = letter;
        letterDiv.draggable = true;
        letterDiv.dataset.letter = letter;
        
        letterDiv.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', letter);
            gameState.currentDragItem = letterDiv;
            letterDiv.classList.add('dragging');
        });
        
        letterDiv.addEventListener('dragend', () => {
            letterDiv.classList.remove('dragging');
        });
        
        lettersContainer.appendChild(letterDiv);
    });
    
    // Hacer slots droppable
    document.querySelectorAll('.answer-slot').forEach(slot => {
        slot.addEventListener('dragover', (e) => {
            e.preventDefault();
            slot.classList.add('drag-over');
        });
        
        slot.addEventListener('dragleave', () => {
            slot.classList.remove('drag-over');
        });
        
        slot.addEventListener('drop', (e) => {
            e.preventDefault();
            slot.classList.remove('drag-over');
            
            const letter = e.dataTransfer.getData('text/plain');
            const expectedLetter = slot.dataset.expected;
            
            if (slot.children.length > 0) {
                // Si ya hay una letra, devolverla al contenedor
                const existing = slot.firstChild;
                document.getElementById('letters-container').appendChild(existing);
            }
            
            if (letter === expectedLetter && gameState.currentDragItem) {
                const letterDiv = gameState.currentDragItem;
                slot.appendChild(letterDiv);
                slot.classList.add('filled');
                
                // Verificar si se completó la palabra
                setTimeout(() => checkWordComplete(), 300);
            }
        });
    });
}

function checkWordComplete() {
    const slots = document.querySelectorAll('.answer-slot');
    let allFilled = true;
    let allCorrect = true;
    
    slots.forEach(slot => {
        if (slot.children.length === 0) {
            allFilled = false;
        } else {
            const letter = slot.children[0].textContent;
            const expected = slot.dataset.expected;
            if (letter !== expected) {
                allCorrect = false;
            }
        }
    });
    
    if (allFilled && allCorrect) {
        completeLevel(3, 1, 0); // 3 estrellas, 1 letra, 0 números
    }
}

// MINIJUEGO 2: Resolver sumas y restas
function renderMathGame(level) {
    const gameContent = document.getElementById('game-content');
    
    const problem = level.problem;
    let correctAnswer;
    if (problem.op === '+') {
        correctAnswer = problem.a + problem.b;
    } else {
        correctAnswer = problem.a - problem.b;
    }
    
    const gameDiv = document.createElement('div');
    gameDiv.className = 'math-game';
    gameDiv.innerHTML = `
        <h3>¡Resuelve la operación!</h3>
        <div class="math-problem">${problem.a} ${problem.op} ${problem.b} = ?</div>
        <p>Selecciona la respuesta correcta</p>
        <div class="answer-options" id="answer-options"></div>
    `;
    
    gameContent.appendChild(gameDiv);
    
    // Generar opciones de respuesta
    const options = [correctAnswer];
    while (options.length < 4) {
        const wrongAnswer = correctAnswer + Math.floor(Math.random() * 10) - 5;
        if (wrongAnswer !== correctAnswer && wrongAnswer > 0 && !options.includes(wrongAnswer)) {
            options.push(wrongAnswer);
        }
    }
    
    // Mezclar opciones
    options.sort(() => Math.random() - 0.5);
    
    const answerOptions = document.getElementById('answer-options');
    options.forEach(answer => {
        const optionBtn = document.createElement('button');
        optionBtn.className = 'answer-option';
        optionBtn.textContent = answer;
        
        optionBtn.addEventListener('click', () => {
            if (answer === correctAnswer) {
                optionBtn.classList.add('correct');
                setTimeout(() => {
                    completeLevel(3, 0, 1); // 3 estrellas, 0 letras, 1 número
                }, 1000);
            } else {
                optionBtn.classList.add('incorrect');
                setTimeout(() => {
                    alert('¡Inténtalo de nuevo! 💪');
                    loadLevel();
                }, 1000);
            }
            
            // Deshabilitar todos los botones
            document.querySelectorAll('.answer-option').forEach(btn => {
                btn.disabled = true;
            });
        });
        
        answerOptions.appendChild(optionBtn);
    });
}

// MINIJUEGO 3: Unir objetos con su nombre
function renderMatchingGame(level) {
    const gameContent = document.getElementById('game-content');
    
    const gameDiv = document.createElement('div');
    gameDiv.className = 'matching-game';
    gameDiv.innerHTML = `
        <h3>¡Une cada objeto con su nombre!</h3>
        <p>Haz clic en un objeto y luego en su nombre correcto</p>
        <div class="matching-grid" id="matching-grid"></div>
    `;
    
    gameContent.appendChild(gameDiv);
    
    const items = [...level.items];
    const words = items.map(item => item.word).sort(() => Math.random() - 0.5);
    const allItems = [
        ...items.map(item => ({ ...item, type: 'icon' })),
        ...words.map(word => ({ word, type: 'word' }))
    ].sort(() => Math.random() - 0.5);
    
    gameState.currentMatchSelection = [];
    gameState.matchedPairs = 0;
    
    const matchingGrid = document.getElementById('matching-grid');
    allItems.forEach(item => {
        const matchItem = document.createElement('div');
        matchItem.className = 'match-item';
        
        if (item.type === 'icon') {
            matchItem.innerHTML = `
                <div class="match-icon">${item.icon}</div>
            `;
            matchItem.dataset.type = 'icon';
            matchItem.dataset.word = item.word;
        } else {
            matchItem.innerHTML = `
                <div class="match-text">${item.word}</div>
            `;
            matchItem.dataset.type = 'word';
            matchItem.dataset.word = item.word;
        }
        
        matchItem.addEventListener('click', () => {
            handleMatchSelection(matchItem);
        });
        
        matchingGrid.appendChild(matchItem);
    });
}

function handleMatchSelection(item) {
    if (item.classList.contains('matched')) return;
    
    if (!item.classList.contains('selected')) {
        // Seleccionar item
        item.classList.add('selected');
        gameState.currentMatchSelection.push(item);
        
        if (gameState.currentMatchSelection.length === 2) {
            // Verificar si coinciden
            const [item1, item2] = gameState.currentMatchSelection;
            
            if (item1.dataset.word === item2.dataset.word && 
                item1.dataset.type !== item2.dataset.type) {
                // ¡Correcto!
                item1.classList.remove('selected');
                item2.classList.remove('selected');
                item1.classList.add('matched');
                item2.classList.add('matched');
                
                gameState.matchedPairs = (gameState.matchedPairs || 0) + 1;
                
                // Verificar si se completaron todos los pares
                const totalPairs = document.querySelectorAll('.match-item[data-type="icon"]').length;
                if (gameState.matchedPairs >= totalPairs) {
                    setTimeout(() => {
                        completeLevel(3, 1, 0); // 3 estrellas, 1 letra, 0 números
                    }, 500);
                }
            } else {
                // Incorrecto, deseleccionar
                setTimeout(() => {
                    item1.classList.remove('selected');
                    item2.classList.remove('selected');
                }, 1000);
            }
            
            gameState.currentMatchSelection = [];
        }
    } else {
        // Deseleccionar
        item.classList.remove('selected');
        gameState.currentMatchSelection = gameState.currentMatchSelection.filter(i => i !== item);
    }
}

// Completar nivel
function completeLevel(stars, letters, numbers) {
    gameState.currentLevel.completed = true;
    gameState.stars += stars;
    gameState.lettersCollected += letters;
    gameState.numbersCollected += numbers;
    
    saveGameState();
    
    // Mostrar pantalla de resultados
    showResultsScreen(stars, letters, numbers);
}

// Mostrar pantalla de resultados
function showResultsScreen(stars, letters, numbers) {
    showScreen('results-screen');
    
    document.getElementById('stars-earned').textContent = stars;
    document.getElementById('letters-earned').textContent = letters;
    document.getElementById('numbers-earned').textContent = numbers;
    
    document.getElementById('result-title').textContent = '¡Excelente! 🎉';
    document.getElementById('result-message').textContent = 'Has completado este nivel. ¡Sigue así!';
    
    document.getElementById('next-level-btn').style.display = 'block';
}

// Siguiente nivel
function nextLevel() {
    gameState.currentLevelIndex++;
    loadLevel();
}

// Completar mundo
function completeWorld() {
    const world = gameState.currentWorld;
    world.completed = true;
    
    // Desbloquear siguiente mundo
    const worldIndex = gameState.worlds.findIndex(w => w.id === world.id);
    if (worldIndex < gameState.worlds.length - 1) {
        gameState.worlds[worldIndex + 1].unlocked = true;
    }
    
    saveGameState();
    renderWorlds();
    
    // Mostrar pantalla de desbloqueo
    showUnlockScreen(world);
}

// Mostrar pantalla de desbloqueo
function showUnlockScreen(world) {
    showScreen('unlock-screen');
    
    let reward = '';
    let message = '';
    
    if (world.id === 'mundo-letras') {
        reward = '📚';
        message = '¡Has desbloqueado el Libro Mágico de las Letras! Ahora puedes acceder al Mundo de los Números.';
    } else if (world.id === 'mundo-numeros') {
        reward = '🏰';
        message = '¡Has desbloqueado el Castillo Numérico! Ahora puedes acceder al Mundo de la Lógica.';
    } else if (world.id === 'mundo-logica') {
        reward = '🧠';
        message = '¡Has desbloqueado el Juego de la Memoria! Ahora puedes ejercitar tu memoria.';
    } else {
        reward = '🌟';
        message = '¡Has completado todos los mundos! Eres un verdadero explorador.';
    }
    
    document.getElementById('unlock-reward').textContent = reward;
    document.getElementById('unlock-message').textContent = message;
}

// Funciones auxiliares
function showPauseModal() {
    document.getElementById('pause-modal').classList.add('active');
}

function hidePauseModal() {
    document.getElementById('pause-modal').classList.remove('active');
}

function showHint() {
    alert('💡 Pista: ¡Piensa con calma y observa bien!');
}

function skipLevel() {
    if (confirm('¿Seguro que quieres saltar este nivel?')) {
        gameState.currentLevelIndex++;
        loadLevel();
    }
}

// MINIJUEGO 4: Juego de la Memoria
function renderMemoryGame(level) {
    const gameContent = document.getElementById('game-content');
    
    const memoryGame = document.createElement('div');
    memoryGame.className = 'memory-game';
    memoryGame.innerHTML = `
        <h3>¡Encuentra las parejas!</h3>
        <p>Voltea las cartas para encontrar las parejas</p>
        <div class="memory-grid" id="memory-grid"></div>
        <div class="memory-stats">
            <span>Parejas encontradas: <span id="pairs-found">0</span>/<span id="total-pairs">0</span></span>
        </div>
    `;
    
    gameContent.appendChild(memoryGame);
    
    const pairs = level.pairs;
    // Crear pares duplicados y mezclarlos
    const allCards = [];
    pairs.forEach(pair => {
        allCards.push({ ...pair, uniqueId: `${pair.id}_1` });
        allCards.push({ ...pair, uniqueId: `${pair.id}_2` });
    });
    
    // Mezclar las cartas
    allCards.sort(() => Math.random() - 0.5);
    
    // Inicializar estado del juego de memoria
    gameState.memoryCards = allCards;
    gameState.memoryFlipped = [];
    gameState.memoryMatched = [];
    gameState.memoryCanFlip = true;
    gameState.memoryPairsFound = 0;
    
    // Mostrar total de parejas
    document.getElementById('total-pairs').textContent = pairs.length;
    document.getElementById('pairs-found').textContent = '0';
    
    // Calcular número de columnas según el número de parejas
    const numPairs = pairs.length;
    let columns = 4;
    if (numPairs === 4) columns = 4;
    else if (numPairs === 6) columns = 4;
    else if (numPairs === 3) columns = 3;
    
    const memoryGrid = document.getElementById('memory-grid');
    memoryGrid.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;
    
    allCards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'memory-card';
        cardElement.dataset.cardId = card.uniqueId;
        cardElement.dataset.pairId = card.id;
        cardElement.innerHTML = `
            <div class="memory-card-front">?</div>
            <div class="memory-card-back">${card.icon}</div>
        `;
        
        cardElement.addEventListener('click', () => {
            handleMemoryCardClick(cardElement);
        });
        
        memoryGrid.appendChild(cardElement);
    });
}

function handleMemoryCardClick(cardElement) {
    // Si ya está volteada o emparejada, o no se pueden voltear más, ignorar
    if (cardElement.classList.contains('flipped') || 
        cardElement.classList.contains('matched') ||
        !gameState.memoryCanFlip) {
        return;
    }
    
    // Voltear la carta
    cardElement.classList.add('flipped');
    gameState.memoryFlipped.push(cardElement);
    
    // Si hay dos cartas volteadas, verificar si coinciden
    if (gameState.memoryFlipped.length === 2) {
        gameState.memoryCanFlip = false;
        const [card1, card2] = gameState.memoryFlipped;
        
        if (card1.dataset.pairId === card2.dataset.pairId) {
            // ¡Pareja encontrada!
            card1.classList.add('matched');
            card2.classList.add('matched');
            gameState.memoryMatched.push(card1, card2);
            gameState.memoryPairsFound++;
            
            // Actualizar contador
            document.getElementById('pairs-found').textContent = gameState.memoryPairsFound;
            
            // Verificar si se completaron todas las parejas
            const totalPairs = gameState.memoryCards.length / 2;
            if (gameState.memoryPairsFound >= totalPairs) {
                setTimeout(() => {
                    completeLevel(3, 1, 1); // 3 estrellas, 1 letra, 1 número
                }, 1000);
            } else {
                gameState.memoryCanFlip = true;
            }
            
            gameState.memoryFlipped = [];
        } else {
            // No coinciden, volver a voltear después de un tiempo
            setTimeout(() => {
                card1.classList.remove('flipped');
                card2.classList.remove('flipped');
                gameState.memoryFlipped = [];
                gameState.memoryCanFlip = true;
            }, 1500);
        }
    }
}

