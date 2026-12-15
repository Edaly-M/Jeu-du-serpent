
window.onload = function() {

    // ======================================
    // 1. CONFIGURATION
    // ======================================

    var canvas = document.getElementById('game-canvas');
    var context = canvas.getContext('2d');

    var canvaswidth = 900;
    var canvasheight = 600;
    var blockSize = 30;

    var widthInBlocks = canvaswidth / blockSize;
    var heightInBlocks = canvasheight / blockSize;

    var delay = 100;

    var snakee;
    var applee;
    var score = 0;

    var gameState = 'ready';

    var currentDirection = 'right';
    var nextDirection = 'right';

    var scoreElement = document.getElementById('score');
    var finalScoreElement = document.getElementById('final-score');

    var startScreen = document.getElementById('start-screen');
    var gameOverScreen = document.getElementById('game-over-screen');

    var startButton = document.getElementById('start-btn');
    var restartButton = document.getElementById('restart-btn');


    // ======================================
    // 2. DÉMARRER UNE PARTIE
    // ======================================

    function startGame() {

        score = 0;
        scoreElement.textContent = score;

        gameState = 'playing';

        currentDirection = 'right';
        nextDirection = 'right';

        snakee = new snake(
            [[6, 4], [5, 4], [4, 4], [3, 4], [2, 4]],
            'right'
        );

        applee = new apple();

        startScreen.classList.add('hidden');
        gameOverScreen.classList.add('hidden');

        drawGame();

        setTimeout(refreshCanvas, delay);
    }


    // ======================================
    // 3. BOUCLE DU JEU
    // ======================================

    function refreshCanvas() {

        if (gameState !== 'playing') {
            return;
        }

        currentDirection = nextDirection;
        snakee.direction = currentDirection;

        snakee.advance(applee.position);

        if (snakee.checkCollision()) {
            endGame();
            return;
        }

        var head = snakee.body[0];

        if (
            head[0] === applee.position[0] &&
            head[1] === applee.position[1]
        ) {

            score++;
            scoreElement.textContent = score;

            applee.newPosition(snakee.body);

            if (!applee.position) {
                endGame();
                return;
            }
        }

        drawGame();

        setTimeout(refreshCanvas, delay);
    }


    // ======================================
    // 4. DESSIN DU JEU
    // ======================================

    function drawGame() {

        context.clearRect(0, 0, canvaswidth, canvasheight);

        context.fillStyle = '#182630';
        context.fillRect(0, 0, canvaswidth, canvasheight);

        // Grille
        context.strokeStyle = 'rgba(255,255,255,0.035)';
        context.lineWidth = 1;

        for (var x = 0; x <= canvaswidth; x += blockSize) {
            context.beginPath();
            context.moveTo(x, 0);
            context.lineTo(x, canvasheight);
            context.stroke();
        }

        for (var y = 0; y <= canvasheight; y += blockSize) {
            context.beginPath();
            context.moveTo(0, y);
            context.lineTo(canvaswidth, y);
            context.stroke();
        }

        // Signature
        context.save();
        context.translate(canvaswidth / 2, canvasheight / 2);
        context.rotate(-Math.PI / 12);
        context.fillStyle = 'rgba(255,255,255,0.04)';
        context.font = 'bold 85px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText("EDALIM'S", 0, 0);
        context.restore();

        snakee.draw();
        applee.draw();
    }


    // ======================================
    // 5. FIN DE PARTIE
    // ======================================

    function endGame() {

        gameState = 'gameover';

        finalScoreElement.textContent = score;

        gameOverScreen.classList.remove('hidden');
    }


    // ======================================
    // 6. GESTION DU CLAVIER
    // ======================================

    document.addEventListener('keydown', function(e) {

        var directions = {
            ArrowUp: 'up',
            ArrowDown: 'down',
            ArrowLeft: 'left',
            ArrowRight: 'right'
        };

        if (e.key === ' ' && gameState !== 'playing') {
            e.preventDefault();
            startGame();
            return;
        }

        var direction = directions[e.key];

        if (!direction) {
            return;
        }

        e.preventDefault();
        changeDirection(direction);
    });


    // ======================================
    // 7. BOUTONS DU TÉLÉPHONE
    // ======================================

    var mobileButtons = document.querySelectorAll(
        '#mobile-controls button'
    );

    mobileButtons.forEach(function(button) {

        button.addEventListener('click', function(e) {

            e.preventDefault();

            changeDirection(button.dataset.direction);
        });

    });


    // ======================================
    // 8. CHANGEMENT DE DIRECTION
    // ======================================

    function changeDirection(newDirection) {

        if (gameState !== 'playing') {
            return;
        }

        var opposites = {
            left: 'right',
            right: 'left',
            up: 'down',
            down: 'up'
        };

        if (newDirection !== opposites[currentDirection]) {
            nextDirection = newDirection;
        }
    }


    // ======================================
    // 9. BOUTONS JOUER ET REJOUER
    // ======================================

    startButton.addEventListener('click', startGame);
    restartButton.addEventListener('click', startGame);


    // ======================================
    // 10. CONSTRUCTEUR DU SERPENT
    // ======================================

    function snake(body, direction) {

        this.body = body;
        this.direction = direction;

        // Dessiner le serpent
        this.draw = function() {

            for (var i = 0; i < this.body.length; i++) {

                var x = this.body[i][0] * blockSize;
                var y = this.body[i][1] * blockSize;

                context.fillStyle =
                    i === 0 ? '#43e477' : '#27ae60';

                context.fillRect(
                    x + 2,
                    y + 2,
                    blockSize - 4,
                    blockSize - 4
                );
            }
        };


        // Déplacer le serpent
        this.advance = function(applePosition) {

            var nextPosition = this.body[0].slice();

            switch (this.direction) {

                case 'left':
                    nextPosition[0]--;
                    break;

                case 'right':
                    nextPosition[0]++;
                    break;

                case 'up':
                    nextPosition[1]--;
                    break;

                case 'down':
                    nextPosition[1]++;
                    break;
            }

            this.body.unshift(nextPosition);

            var ateApple =
                nextPosition[0] === applePosition[0] &&
                nextPosition[1] === applePosition[1];

            if (!ateApple) {
                this.body.pop();
            }
        };


        // Vérifier les collisions
        this.checkCollision = function() {

            var head = this.body[0];

            if (
                head[0] < 0 ||
                head[0] >= widthInBlocks ||
                head[1] < 0 ||
                head[1] >= heightInBlocks
            ) {
                return true;
            }

            for (var i = 1; i < this.body.length; i++) {

                if (
                    head[0] === this.body[i][0] &&
                    head[1] === this.body[i][1]
                ) {
                    return true;
                }
            }

            return false;
        };

    }


    // ======================================
    // 11. CONSTRUCTEUR DE LA POMME
    // ======================================

    function apple() {

        this.position = [];

        this.newPosition = function(snakeBody) {

            var availablePositions = [];

            for (var x = 0; x < widthInBlocks; x++) {

                for (var y = 0; y < heightInBlocks; y++) {

                    var occupied = snakeBody.some(function(part) {
                        return part[0] === x && part[1] === y;
                    });

                    if (!occupied) {
                        availablePositions.push([x, y]);
                    }
                }
            }

            if (availablePositions.length === 0) {
                this.position = null;
                return;
            }

            var randomIndex = Math.floor(
                Math.random() * availablePositions.length
            );

            this.position = availablePositions[randomIndex];
        };

        this.newPosition(snakee.body);


        // Dessiner la pomme
        this.draw = function() {

            if (!this.position) {
                return;
            }

            var radius = blockSize / 2;

            var x = this.position[0] * blockSize + radius;
            var y = this.position[1] * blockSize + radius;

            context.fillStyle = '#ff4d5a';

            context.beginPath();
            context.arc(x, y, radius - 3, 0, Math.PI * 2);
            context.fill();

            // Feuille
            context.fillStyle = '#43e477';
            context.beginPath();
            context.ellipse(
                x + 5, y - 10,
                5, 3,
                -0.5, 0, Math.PI * 2
            );
            context.fill();
        };

    }


    // ======================================
    // 12. ÉCRAN INITIAL
    // ======================================

    context.fillStyle = '#182630';
    context.fillRect(0, 0, canvaswidth, canvasheight);

};