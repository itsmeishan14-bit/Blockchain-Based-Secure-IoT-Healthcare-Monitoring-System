// ==========================================
// Blockchain IoT Healthcare - Blockchain Sim
// ==========================================

class Block {
    constructor(index, timestamp, data, previousHash = '') {
        this.index = index;
        this.timestamp = timestamp;
        this.data = data;
        this.previousHash = previousHash;
        this.nonce = 0;
        this.hash = this.calculateHash();
    }

    async calculateHash() {
        const str = this.index + this.previousHash + this.timestamp + JSON.stringify(this.data) + this.nonce;
        const encoder = new TextEncoder();
        const dataBuffer = encoder.encode(str);
        const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
}

class HealthBlockchain {
    constructor() {
        this.chain = [];
        this.pendingTransactions = [];
    }

    async init() {
        if (this.chain.length > 0) return;
        const genesis = new Block(0, new Date().toISOString(), { type: 'GENESIS', message: 'HealthChain Genesis Block' }, '0');
        genesis.hash = await genesis.calculateHash();
        this.chain.push(genesis);
    }

    async addBlock(data) {
        const prevBlock = this.chain[this.chain.length - 1];
        const prevHash = await prevBlock.hash;
        const newBlock = new Block(
            this.chain.length,
            new Date().toISOString(),
            data,
            prevHash
        );
        newBlock.hash = await newBlock.calculateHash();
        this.chain.push(newBlock);
        return newBlock;
    }

    async addPatientRecord(patientData) {
        return await this.addBlock({
            type: 'PATIENT_RECORD',
            action: patientData.action || 'CREATE',
            patientId: patientData.id,
            patientName: patientData.name,
            recordedBy: patientData.recordedBy || 'System'
        });
    }

    async addVitalsRecord(vitalsData) {
        return await this.addBlock({
            type: 'VITALS_UPDATE',
            deviceId: vitalsData.deviceId,
            patientId: vitalsData.patientId,
            heartRate: vitalsData.heartRate,
            spo2: vitalsData.spo2,
            temperature: vitalsData.temperature,
            bloodPressure: vitalsData.bloodPressure
        });
    }

    async addDeviceEvent(deviceData) {
        return await this.addBlock({
            type: 'DEVICE_EVENT',
            action: deviceData.action,
            deviceId: deviceData.deviceId,
            deviceName: deviceData.deviceName
        });
    }

    getChain() {
        return this.chain;
    }

    async isValid() {
        for (let i = 1; i < this.chain.length; i++) {
            const current = this.chain[i];
            const previous = this.chain[i - 1];
            const currentHash = await current.hash;
            const previousHash = await previous.hash;
            const recalculated = await new Block(current.index, current.timestamp, current.data, current.previousHash).calculateHash();
            if (currentHash !== recalculated) return false;
            if (current.previousHash !== previousHash) return false;
        }
        return true;
    }
}

// Generate deterministic short hash for display
function shortHash(hash) {
    if (typeof hash === 'string') {
        return '0x' + hash.substring(0, 10) + '...';
    }
    return '0x...pending';
}

// Format hash for display with copy capability
function formatHash(hash) {
    if (typeof hash === 'string') {
        return hash;
    }
    return 'pending...';
}

// Global blockchain instance
const healthchain = new HealthBlockchain();

// Seed some initial blocks for demo
async function seedBlockchain() {
    await healthchain.init();

    if (healthchain.chain.length === 1) {
        await healthchain.addPatientRecord({ id: 'P001', name: 'John Smith', action: 'CREATE', recordedBy: 'Dr. Adams' });
        await healthchain.addVitalsRecord({ deviceId: 'IoT-HR-001', patientId: 'P001', heartRate: 72, spo2: 98, temperature: 36.6, bloodPressure: '120/80' });
        await healthchain.addPatientRecord({ id: 'P002', name: 'Sarah Johnson', action: 'CREATE', recordedBy: 'Dr. Lee' });
        await healthchain.addVitalsRecord({ deviceId: 'IoT-BP-003', patientId: 'P002', heartRate: 68, spo2: 97, temperature: 36.8, bloodPressure: '118/75' });
        await healthchain.addDeviceEvent({ action: 'REGISTERED', deviceId: 'IoT-TEMP-005', deviceName: 'Smart Thermometer #5' });
        await healthchain.addVitalsRecord({ deviceId: 'IoT-HR-001', patientId: 'P001', heartRate: 75, spo2: 99, temperature: 36.5, bloodPressure: '122/82' });
    }
}
