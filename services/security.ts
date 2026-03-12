
/**
 * Security Service
 * Handles:
 * 1. Offline License Key Generation & Verification
 * 2. AES-256-GCM Encryption for Backups
 */

const SECRET_SALT = "MINHA_ESCALA_SECURE_SALT_V1_2025";
const APP_SIGNATURE = "MC_AUTH";

// --- PART 1: LICENSE KEY LOGIC (Offline) ---

// Converts string to Hex
const toHex = (str: string) => {
    let result = '';
    for (let i = 0; i < str.length; i++) {
        result += str.charCodeAt(i).toString(16).padStart(2, '0');
    }
    return result;
};

// Simple hashing for offline signature (simulating HMAC)
// In a real app we'd use crypto.subtle, but for a sync license check logic, 
// a custom mixing function is often easier for short keys.
// Format: ME-{TIMESTAMP_HEX}-{SIGNATURE}
const generateSignature = (timestamp: number) => {
    const data = `${timestamp}:${SECRET_SALT}`;
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
};

export const generateAdminKey = (): string => {
    const now = Date.now();
    const timeHex = now.toString(16).toUpperCase();
    const signature = generateSignature(now);
    return `ME-${timeHex}-${signature}`;
};

export const verifyKey = (key: string): { valid: boolean, error?: string } => {
    // 1. Check Format
    if (!key.startsWith('ME-')) return { valid: false, error: 'Formato inválido' };
    
    const parts = key.split('-');
    if (parts.length !== 3) return { valid: false, error: 'Chave malformada' };
    
    const timeHex = parts[1];
    const signature = parts[2];
    
    // 2. Decode Timestamp
    const timestamp = parseInt(timeHex, 16);
    if (isNaN(timestamp)) return { valid: false, error: 'Erro temporal' };
    
    // 3. Check Expiration (30 Minutes)
    const now = Date.now();
    const diffMinutes = (now - timestamp) / 1000 / 60;
    
    // Allow small clock drift (e.g. 5 mins in past, 35 mins future)
    if (diffMinutes > 35) { 
        return { valid: false, error: 'Chave expirada (Limite 30min)' };
    }
    
    // 4. Verify Signature
    const expectedSig = generateSignature(timestamp);
    if (signature !== expectedSig) {
        return { valid: false, error: 'Assinatura inválida' };
    }
    
    return { valid: true };
};


// --- PART 2: BACKUP ENCRYPTION (AES-256-GCM) ---

// Generate a cryptographic key from the internal salt
const getCryptoKey = async () => {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(SECRET_SALT),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );
    
    return window.crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: enc.encode("BACKUP_SALT"),
            iterations: 100000,
            hash: "SHA-256"
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
    );
};

export const encryptData = async (data: string): Promise<string> => {
    const key = await getCryptoKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV for GCM
    const enc = new TextEncoder();
    
    const encrypted = await window.crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        key,
        enc.encode(data)
    );
    
    // Combine IV and Data for storage
    const ivArr = Array.from(iv);
    const encryptedArr = Array.from(new Uint8Array(encrypted));
    
    // Convert to Base64
    const combined = new Uint8Array([...ivArr, ...encryptedArr]);
    let binary = '';
    const len = combined.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(combined[i]);
    }
    return window.btoa(binary);
};

export const decryptData = async (base64Data: string): Promise<string | null> => {
    try {
        const binary = window.atob(base64Data);
        const len = binary.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        
        // Extract IV (first 12 bytes)
        const iv = bytes.slice(0, 12);
        const data = bytes.slice(12);
        
        const key = await getCryptoKey();
        
        const decrypted = await window.crypto.subtle.decrypt(
            { name: "AES-GCM", iv: iv },
            key,
            data
        );
        
        const dec = new TextDecoder();
        return dec.decode(decrypted);
    } catch (e) {
        console.error("Decryption failed", e);
        return null;
    }
};
