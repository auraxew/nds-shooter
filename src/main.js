import Phaser from 'phaser';
import MenuScene from './MenuScene'; // Načtení lobby z druhého souboru

class GameScene extends Phaser.Scene {
    constructor() { super({ key: 'GameScene' }); }
    init() {
        this.player = null; this.cursors = null; this.fireKey = null; this.bullets = null; this.enemies = null;
        this.explosions = null; this.starfield = null; this.score = 0; this.scoreText = null;
        this.lives = 3; this.livesText = null; this.lastFired = 0; this.nextEnemyTime = 0;
        this.wave = 1; this.waveText = null; this.gameOver = false; this.restartText = null;
    }
    playRetroSound(type) {
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator(); const gain = ctx.createGain();
            osc.connect(gain); gain.connect(ctx.destination);
            if (type === 'shoot') {
                osc.type = 'triangle'; osc.frequency.setValueAtTime(400, ctx.currentTime);
                gain.gain.setValueAtTime(0.2, ctx.currentTime);
            } else {
                osc.type = 'sawtooth'; osc.frequency.setValueAtTime(150, ctx.currentTime);
                gain.gain.setValueAtTime(0.4, ctx.currentTime);
            }
            osc.start(); osc.stop(ctx.currentTime + 0.1);
        } catch (e) {}
    }
    preload() {
        if (!this.textures.exists('playerShip')) {
            let pCanvas = this.textures.createCanvas('playerShip', 24, 24); let ctx = pCanvas.context;
            ctx.fillStyle = '#00d2ff'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(24, 24); ctx.lineTo(12, 18); ctx.lineTo(0, 24); ctx.closePath(); ctx.fill(); pCanvas.refresh();
        }
        if (!this.textures.exists('enemyShip')) {
            let eCanvas = this.textures.createCanvas('enemyShip', 20, 20); let ctx = eCanvas.context;
            ctx.fillStyle = '#ff007f'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(20, 0); ctx.lineTo(15, 12); ctx.lineTo(10, 20); ctx.lineTo(5, 12); ctx.closePath(); ctx.fill(); eCanvas.refresh();
        }
        if (!this.textures.exists('laser')) {
            let bCanvas = this.textures.createCanvas('laser', 4, 12); let ctx = bCanvas.context;
            ctx.fillStyle = '#00ff66'; ctx.fillRect(0, 0, 4, 12); bCanvas.refresh();
        }
    }
    create() {
        this.add.grid(128, 96, 256, 192, 16, 16, 0x111122, 0.3).setOrigin(0.5);
        let border = this.add.graphics(); border.fillStyle(0x22222b, 1); border.fillRect(0, 192, 256, 16);
        
        this.starfield = this.add.group();
        for (let i = 0; i < 20; i++) {
            this.starfield.add(this.add.rectangle(Phaser.Math.Between(0, 256), Phaser.Math.Between(0, 192), 1, 1, 0xffffff, 0.5));
        }
        this.player = this.physics.add.image(128, 165, 'playerShip');
        this.player.setCollideWorldBounds(true).body.setBoundsRectangle(new Phaser.Geom.Rectangle(0, 0, 256, 192));
        this.bullets = this.physics.add.group(); this.enemies = this.physics.add.group();
        this.explosions = this.add.particles(0, 0, 'laser', { scale: { start: 1, end: 0 }, speed: { min: 50, max: 150 }, lifespan: 200, active: true });
        this.explosions.stop();
        this.cursors = this.input.keyboard.createCursorKeys();
        this.fireKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.physics.add.overlap(this.bullets, this.enemies, this.destroyEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, null, this);
        this.add.grid(128, 296, 256, 176, 32, 32, 0x151528, 0.4).setOrigin(0.5);
        this.scoreText = this.add.text(20, 250, 'SCORE: 0000', { fontSize: '14px', fill: '#00ff66', fontFamily: 'Courier New' });
        this.livesText = this.add.text(20, 280, 'LIVES: ❤️❤️❤️', { fontSize: '14px', fill: '#ff0055', fontFamily: 'Courier New' });
        this.waveText = this.add.text(20, 310, 'WAVE: 1', { fontSize: '14px', fill: '#00d2ff', fontFamily: 'Courier New' });
        this.restartText = this.add.text(128, 355, '', { fontSize: '11px', fill: '#ffffff', backgroundColor: '#333344', padding: 6 }).setOrigin(0.5).setInteractive({ useHandCursor: true });
        this.restartText.on('pointerdown', () => { if (this.gameOver) this.scene.start('MenuScene'); });
    }
    update(time) {
        if (this.gameOver) return;
        this.starfield.getChildren().forEach(star => { star.y += 0.5; if (star.y > 192) { star.y = 0; star.x = Phaser.Math.Between(0, 256); } });
        if (this.cursors.left.isDown) this.player.setVelocityX(-160);
        else if (this.cursors.right.isDown) this.player.setVelocityX(160);
        else this.player.setVelocityX(0);
        if (this.fireKey.isDown && time > this.lastFired) {
            let b = this.bullets.create(this.player.x, this.player.y - 12, 'laser');
            if (b) { b.setVelocityY(-300); this.playRetroSound('shoot'); this.lastFired = time + 250; }
        }
        this.bullets.getChildren().forEach(b => { if (b && b.y < 0) b.destroy(); });
        if (time > this.nextEnemyTime) {
            let enemy = this.enemies.create(Phaser.Math.Between(15, 241), -10, 'enemyShip');
            if (enemy) enemy.setVelocityY(Phaser.Math.Between(40, 60 + (this.wave * 10)));
            this.nextEnemyTime = time + Math.max(400, 1500 - (this.wave * 100));
        }
        this.enemies.getChildren().forEach(e => { if (e && e.y > 192) { e.destroy(); this.score = Math.max(0, this.score - 5); this.scoreText.setText('SCORE: ' + String(this.score).padStart(4, '0')); } });
        if (this.score > this.wave * 100) { this.wave++; this.waveText.setText('WAVE: ' + this.wave); }
    }
    destroyEnemy(bullet, enemy) { this.explosions.explode(15, enemy.x, enemy.y); this.playRetroSound('explode'); bullet.destroy(); enemy.destroy(); this.score += 10; this.scoreText.setText('SCORE: ' + String(this.score).padStart(4, '0')); }
    hitPlayer(playerObj, enemy) {
        this.explosions.explode(25, playerObj.x, playerObj.y); this.playRetroSound('explode'); enemy.destroy(); this.lives--;
        this.livesText.setText('LIVES: ' + ('❤️'.repeat(Math.max(0, this.lives)) || 'GAME OVER'));
        if (this.lives <= 0) { this.physics.pause(); this.player.setTint(0xff0000); this.gameOver = true; this.restartText.setText('🎮 GAME OVER - TAP TO MAIN MENU'); }
    }
}

const config = {
    type: Phaser.AUTO, width: 256, height: 384, backgroundColor: '#0a0a12',
    physics: { default: 'arcade', arcade: { gravity: { y: 0 } } },
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    scene: [MenuScene, GameScene] // Načte se MenuScene jako první
};
const game = new Phaser.Game(config);
