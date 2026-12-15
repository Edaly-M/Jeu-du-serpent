
window.onload = function() {

    // ==========================================
    // 1. CONFIGURATION DU JEU
    // ==========================================

    // Dimensions du Canvas (zone de jeu)
    var canvaswidth = 900;
    var canvasheight = 600;

    // Variable qui permettra de dessiner sur le Canvas
    var context;

    // Vitesse du serpent : délai entre deux déplacements
    var delay = 100;

    // Taille d'une case du jeu en pixels
    var blockSize = 30;

    // Variables qui contiendront les objets serpent et pomme
    var snakee;
    var applee;

    // Calcul du nombre de cases disponibles horizontalement et verticalement
    var widthInBlocks = canvaswidth / blockSize;
    var heigthInBlocks = canvasheight / blockSize;

    // Score initial du joueur
    var score = 0;

    // Indique si la partie est terminée
    var gameOver = false;


    // ==========================================
    // 2. LANCEMENT DU JEU
    // ==========================================

    // On appelle la fonction init pour préparer le jeu
    init();

    function init() {

        // Création de la zone de jeu avec Canvas
        var canvas = document.createElement('canvas');

        // Définition de sa largeur et de sa hauteur
        canvas.width = canvaswidth;
        canvas.height = canvasheight;

        // Ajout d'une bordure grise
        canvas.style.border = '10px solid grey';

        // Centrage du Canvas
        canvas.style.margin = "0 auto";

        // Le Canvas est affiché comme un bloc
        canvas.style.display = "block";

        // Couleur de fond de la zone de jeu
        canvas.style.backgroundColor = "#ddd";

        // Ajout du Canvas dans la page HTML
        document.body.appendChild(canvas);

        // Récupération du contexte 2D pour dessiner
        context = canvas.getContext('2d');


        // ==========================================
        // 3. INITIALISATION DE LA PARTIE
        // ==========================================

        function startGame() {

            // Remise du score à zéro
            score = 0;

            // La partie n'est plus terminée
            gameOver = false;

            // Création du serpent avec 5 cases
            // Sa direction initiale est vers la droite
            snakee = new snake(
                [[6, 4], [5, 4], [4, 4], [3, 4], [2, 4]],
                'right'
            );

            // Création de la pomme à la position [10, 10]
            applee = new apple([10, 10]);

            // Démarrage de la boucle du jeu
            refreshCanvas();
        }

        // Premier lancement de la partie
        startGame();


        // ==========================================
        // 4. GESTION DU CLAVIER
        // ==========================================

        document.onkeydown = function handleKeyDown(e) {

            // Récupération de la touche pressée
            var key = e.key;

            // Variable qui contiendra la nouvelle direction
            var newDirection;

            // Si le joueur a perdu et appuie sur ESPACE
            // On redémarre la partie
            if (gameOver && key === ' ') {
                startGame();
                return;
            }

            // Détection des touches directionnelles
            switch (key) {

                case 'ArrowLeft':
                    newDirection = 'left';
                    break;

                case 'ArrowUp':
                    newDirection = 'up';
                    break;

                case 'ArrowRight':
                    newDirection = 'right';
                    break;

                case 'ArrowDown':
                    newDirection = 'down';
                    break;

                // Si une autre touche est utilisée, on arrête
                default:
                    return;
            }

            // Empêche la page de défiler avec les flèches
            e.preventDefault();

            // On change la direction uniquement si la partie est active
            if (!gameOver) {
                snakee.setDirection(newDirection);
            }
        };

        // Gestion des boutons tactiles du téléphone
        
            var mobileButtons = document.querySelectorAll(
                '#mobile-controls button'
            );

            mobileButtons.forEach(function(button) {

                button.addEventListener('pointerdown', function(e) {

                    e.preventDefault();

                    if (!gameOver) {
                        snakee.setDirection(button.dataset.direction);
                    }

                });

            });




        // ==========================================
        // 5. BOUCLE PRINCIPALE DU JEU
        // ==========================================

        function refreshCanvas() {

            // Si la partie est terminée, on arrête la boucle
            if (gameOver) {
                return;
            }

            // Déplacement du serpent
            // On transmet la position de la pomme
            snakee.advance(applee.position);


            // ======================================
            // 6. DÉTECTION DES COLLISIONS
            // ======================================

            // Vérification des collisions avec les murs ou le corps
            if (snakee.checkCollision()) {

                // La partie est terminée
                gameOver = true;

                // Affichage de l'écran Game Over
                drawGameOver();

                return;
            }


            // ======================================
            // 7. DÉTECTION DE LA POMME
            // ======================================

            // Récupération de la position de la tête du serpent
            var head = snakee.body[0];

            // Comparaison de la tête et de la position de la pomme
            if (
                head[0] === applee.position[0] &&
                head[1] === applee.position[1]
            ) {

                // Augmentation du score
                score++;

                // Génération d'une nouvelle position pour la pomme
                applee.newPosition(snakee.body);

                // Si aucune position libre n'existe
                if (gameOver) {
                    drawGameOver();
                    return;
                }
            }


            // ======================================
            // 8. AFFICHAGE DU JEU
            // ======================================

            // Nettoyage de l'ancien affichage du Canvas
            context.clearRect(
            0,
            0,
            canvaswidth,
            canvasheight
            );

            // Signature EDALIM'S en arrière-plan
            context.save();

            context.translate(canvaswidth / 2, canvasheight / 2);
            context.rotate(-Math.PI / 12);

            context.fillStyle = 'rgba(0, 0, 0, 0.08)';
            context.font = 'bold 85px Arial';
            context.textAlign = 'center';
            context.textBaseline = 'middle';

            context.fillText("EDALIM'S", 0, 0);

            context.restore();

            // Dessiner le serpent et la pomme
            snakee.draw();
            applee.draw();


            // ======================================
            // 9. AFFICHAGE DU SCORE
            // ======================================

            // Couleur du texte
            context.fillStyle = 'black';

            // Taille et police du texte
            context.font = '20px Arial';

            // Alignement du texte à gauche
            context.textAlign = 'left';

            // Affichage du score en haut à gauche
            context.fillText(
                'Score : ' + score,
                10,
                25
            );

            // Relance la fonction après le délai défini
            // Cela permet de faire avancer le jeu en continu
            setTimeout(refreshCanvas, delay);
        }


        // ==========================================
        // 10. ÉCRAN GAME OVER
        // ==========================================

        function drawGameOver() {

            // Effacement de la zone de jeu
            context.clearRect(0, 0, canvaswidth, canvasheight);

            // Couleur du texte
            context.fillStyle = 'black';

            // Alignement du texte au centre
            context.textAlign = 'center';

            // Affichage du message GAME OVER
            context.font = '40px Arial';

            context.fillText(
                'GAME OVER',
                canvaswidth / 2,
                canvasheight / 2 - 40
            );

            // Affichage du score final
            context.font = '24px Arial';

            context.fillText(
                'Score : ' + score,
                canvaswidth / 2,
                canvasheight / 2 + 5
            );

            // Message indiquant comment recommencer
            context.font = '20px Arial';

            context.fillText(
                'Appuie sur ESPACE pour rejouer',
                canvaswidth / 2,
                canvasheight / 2 + 55
            );
        }


        // ==========================================
        // 11. FONCTION POUR DESSINER UNE CASE
        // ==========================================

        function drawBlock(context, position) {

            // Calcul de la position horizontale en pixels
            var x = position[0] * blockSize;

            // Calcul de la position verticale en pixels
            var y = position[1] * blockSize;

            // Couleur rouge du bloc
            context.fillStyle = '#ff0000';

            // Dessin du carré
            context.fillRect(
                x,
                y,
                blockSize,
                blockSize
            );
        }


        // ==========================================
        // 12. CONSTRUCTEUR DE LA POMME
        // ==========================================

        function apple(position) {

            // Stockage de la position initiale de la pomme
            this.position = position;

            // Méthode pour dessiner la pomme
            this.draw = function() {

                // Sauvegarde des paramètres graphiques
                context.save();

                // Couleur verte de la pomme
                context.fillStyle = '#33cc33';

                // Préparation du dessin d'une forme
                context.beginPath();

                // Calcul du rayon de la pomme
                var radius = blockSize / 2;

                // Calcul de la position horizontale du centre
                var x =
                    this.position[0] * blockSize + radius;

                // Calcul de la position verticale du centre
                var y =
                    this.position[1] * blockSize + radius;

                // Dessin d'un cercle
                context.arc(
                    x,
                    y,
                    radius,
                    0,
                    Math.PI * 2,
                    true
                );

                // Remplissage du cercle avec la couleur verte
                context.fill();

                // Restauration des paramètres graphiques
                context.restore();
            };


            // ======================================
            // 13. NOUVELLE POSITION ALÉATOIRE DE LA POMME
            // ======================================

            this.newPosition = function(snakeBody) {

                // Tableau qui contiendra toutes les cases disponibles
                var availablePositions = [];

                // Parcours de toutes les cases horizontales
                for (var x = 0; x < widthInBlocks; x++) {

                    // Parcours de toutes les cases verticales
                    for (var y = 0; y < heigthInBlocks; y++) {

                        // On suppose que la case est libre
                        var occupied = false;

                        // Vérification de toutes les parties du serpent
                        for (var i = 0; i < snakeBody.length; i++) {

                            // Vérifie si le serpent occupe cette case
                            if (
                                snakeBody[i][0] === x &&
                                snakeBody[i][1] === y
                            ) {
                                occupied = true;
                                break;
                            }
                        }

                        // Si la case n'est pas occupée
                        // On l'ajoute aux positions disponibles
                        if (!occupied) {
                            availablePositions.push([x, y]);
                        }
                    }
                }

                // Vérification : reste-t-il une case disponible ?
                if (availablePositions.length === 0) {

                    // Le serpent a rempli toute la zone
                    gameOver = true;
                    return;
                }

                // Choix d'un indice aléatoire dans le tableau
                var randomIndex = Math.floor(
                    Math.random() * availablePositions.length
                );

                // Attribution de la nouvelle position à la pomme
                this.position = availablePositions[randomIndex];
            };
        }


        // ==========================================
        // 14. CONSTRUCTEUR DU SERPENT
        // ==========================================

        function snake(body, direction) {

            // Stockage de la direction du serpent
            this.direction = direction;

            // Stockage des positions de toutes ses cases
            this.body = body;


            // ======================================
            // 15. DESSIN DU SERPENT
            // ======================================

            this.draw = function() {

                // Sauvegarde des paramètres graphiques
                context.save();

                // Parcours de toutes les cases du serpent
                for (var i = 0; i < this.body.length; i++) {

                    // Dessin de chaque case du serpent
                    drawBlock(context, this.body[i]);
                }

                // Restauration des paramètres graphiques
                context.restore();
            };


            // ======================================
            // 16. DÉPLACEMENT ET CROISSANCE DU SERPENT
            // ======================================

            this.advance = function(applePosition) {

                // Copie de la position actuelle de la tête
                var nextPosition = this.body[0].slice();

                // Modification de la position selon la direction
                switch (this.direction) {

                    case 'left':
                        nextPosition[0] -= 1;
                        break;

                    case 'right':
                        nextPosition[0] += 1;
                        break;

                    case 'up':
                        nextPosition[1] -= 1;
                        break;

                    case 'down':
                        nextPosition[1] += 1;
                        break;

                    default:
                        throw('Invalid Direction');
                }

                // Ajout de la nouvelle tête au début du tableau
                this.body.unshift(nextPosition);

                // Vérification : le serpent a-t-il mangé la pomme ?
                var ateApple =
                    nextPosition[0] === applePosition[0] &&
                    nextPosition[1] === applePosition[1];

                // Si le serpent n'a pas mangé
                // On supprime la dernière case de sa queue
                if (!ateApple) {
                    this.body.pop();
                }

                // Si le serpent mange la pomme,
                // on ne supprime pas sa queue.
                // Il grandit donc d'une case.
            };


            // ======================================
            // 17. VÉRIFICATION DES COLLISIONS
            // ======================================

            this.checkCollision = function() {

                // Récupération de la tête du serpent
                var head = this.body[0];

                // Coordonnées horizontale et verticale
                var snakeX = head[0];
                var snakeY = head[1];

                // Vérification des collisions avec les murs
                if (
                    snakeX < 0 ||
                    snakeX >= widthInBlocks ||
                    snakeY < 0 ||
                    snakeY >= heigthInBlocks
                ) {
                    return true;
                }

                // Vérification des collisions avec le corps
                // On commence à 1 car la position 0 est la tête
                for (var i = 1; i < this.body.length; i++) {

                    // Comparaison de la tête avec chaque partie du corps
                    if (
                        snakeX === this.body[i][0] &&
                        snakeY === this.body[i][1]
                    ) {
                        return true;
                    }
                }

                // Aucune collision détectée
                return false;
            };


            // ======================================
            // 18. CHANGEMENT DE DIRECTION
            // ======================================

            this.setDirection = function(newDirection) {

                // Tableau des directions autorisées
                var allowedDirections;

                // Détermination des directions possibles
                // Le serpent ne peut pas faire demi-tour directement
                switch (this.direction) {

                    case 'left':
                    case 'right':
                        allowedDirections = ['up', 'down'];
                        break;

                    case 'up':
                    case 'down':
                        allowedDirections = ['left', 'right'];
                        break;

                    default:
                        throw('Invalid Direction');
                }

                // Vérifie si la nouvelle direction est autorisée
                if (
                    allowedDirections.indexOf(newDirection) > -1
                ) {
                    // Mise à jour de la direction du serpent
                    this.direction = newDirection;
                }
            };
        }
    }
};
