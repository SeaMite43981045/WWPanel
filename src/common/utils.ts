export default class Utils {
    generateSecureRandomKey(len: number): String {
        const array = new Uint8Array(len);
        if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
            window.crypto.getRandomValues(array);
        } else if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.getRandomValues) {
            globalThis.crypto.getRandomValues(array);
        } else {
            throw new Error('Secure random number generation is not supported in this environment.');
        }
        let hexString = '';
        for (let i = 0; i < array.length; i++) {
            hexString += array[i].toString(16).padStart(2, '0');
        }
        return hexString;
    }

    sleep(ms: number) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}