import Phaser from 'phaser';

export default class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    preload() {
        // Pozadí pro lobby
        let mCanvas = this.textures.createCanvas('menuBg', 256, 384);
        let ctx = mCanvas.context;
        let gradient = ctx.createLinearGradient(0, 0, 0, 384);
        gradient.addColorStop(0, '#020208');
        gradient.addColorStop(0.5, '#0a0a1f');
        gradient.addColorStop(1, '#151535');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, 256, 384);
        mCanvas.refresh();
    }

    create() {
        // Retro mřížka
        this.add.grid(128, 192, 256, 384, 16, 16, 0x00d2ff, 0.15).setOrigin(0.5);

        // Plastový předěl jako na NDS
        let border = this.add.graphics();
        border.fillStyle(0x1a1a24, 1);
        border.fillRect(0, 192, 256, 16);
        border.lineStyle(2, 0x000000, 1);
        border.strokeRect(0, 192, 256, 16);

        // --- HORNÍ DISPLEJ ---
        this.add.text(128, 55, 'NEON SPACE', { fontSize: '24px', fill: '#00d2ff', fontFamily: 'Courier New', fontStyle: 'bold' }).setOrigin(0.5);
        this.add.text(128, 85, 'STRIKER', { fontSize: '28px', fill: '#ff007f', fontFamily: 'Courier New', fontStyle: 'bold' }).setOrigin(0.5);
        this.add.text(128, 125, '[ NDS HOMEBREW LOBBY ]', { fontSize: '9px', fill: '#555577', fontFamily: 'Courier New' }).setOrigin(0.5);

        // --- SPODNÍ DISPLEJ ---
        this.add.text(128, 225, '--- CHOOSE MISSION ---', { fontSize: '11px', fill: '#00ff66', fontFamily: 'Courier New', fontStyle: 'bold' }).setOrigin(0.5);

        // Tlačítko START
        let startBtn = this.add.text(128, 265, '🎮 LAUNCH MISSION ', { fontSize: '12px', fill: '#00ff66', fontFamily: 'Courier New', backgroundColor: '#112211', padding: 8 })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        // Tlačítko CREDITS
        let creditsBtn = this.add.text(128, 315, '📝 PILOT INFO     ', { fontSize: '12px', fill: '#ffffff', fontFamily: 'Courier New', backgroundColor: '#222233', padding: 8 })
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        // Efekty pro START
        startBtn.on('pointerover', () => startBtn.setStyle({ fill: '#ffffff', backgroundColor: '#00ff66' }));
        startBtn.on('pointerout', () => startBtn.setStyle({ fill: '#00ff66', backgroundColor: '#112211' }));
        startBtn.on('pointerdown', () => this.scene.start('GameScene'));

        // Efekty pro CREDITS
        creditsBtn.on('pointerover', () => creditsBtn.setStyle({ fill: '#00d2ff', backgroundColor: '#444466' }));
        creditsBtn.on('pointerout', () => creditsBtn.setStyle({ fill: '#ffffff', backgroundColor: '#222233' }));
        creditsBtn.on('pointerdown', () => alert('NEON SPACE STRIKER\n\nControls: Arrow Keys to move, Spacebar to shoot.\nCreated for bukac. 😎'));
    }
}
