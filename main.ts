import { TorClient } from './src/tor/tor-client';
import { ChatRoom } from './src/chat/chat-room';
import { Security } from './src/security/security';
import { CLI } from './src/cli/cli';
import { Encryption } from './src/encryption/encryption';

class TorchChat {
    private torClient: TorClient;
    private security: Security;
    private cli: CLI;
    private encryption: Encryption;
    private currentRoom: ChatRoom | null = null;

    constructor() {
        this.torClient = new TorClient();
        this.security = new Security();
        this.cli = new CLI();
        this.encryption = new Encryption();
    }

    async initialize(): Promise<void> {
        console.log('🔥 Initializing Torch Secure Chat...');
        
        // Initialize security features first
        await this.security.initialize();
        await this.torClient.initialize();
        await this.encryption.initialize();
        
        console.log('✅ Torch initialized successfully');
        this.cli.start(this);
    }

    async createRoom(): Promise<string> {
        const roomId = this.generateRoomId();
        this.currentRoom = new ChatRoom(roomId, this.torClient, this.encryption);
        await this.currentRoom.host();
        return roomId;
    }

    async joinRoom(roomId: string): Promise<boolean> {
        if (!this.isValidRoomId(roomId)) {
            throw new Error('Invalid room ID format');
        }
        
        this.currentRoom = new ChatRoom(roomId, this.torClient, this.encryption);
        return await this.currentRoom.join();
    }

    private generateRoomId(): string {
        return Math.random().toString(36).substr(2, 16);
    }

    private isValidRoomId(roomId: string): boolean {
        return /^[a-z0-9]{16}$/.test(roomId);
    }

    async shutdown(): Promise<void> {
        console.log('🔥 Emergency shutdown initiated...');
        await this.security.panicMode();
        if (this.currentRoom) {
            await this.currentRoom.destroy();
        }
        await this.torClient.shutdown();
        process.exit(0);
    }
}

// Main entry point
async function main() {
    try {
        const torch = new TorchChat();
        await torch.initialize();
    } catch (error) {
        console.error('❌ Failed to start Torch:', error);
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}