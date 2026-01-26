export default class Utils {
    generateSecureRandomKey(len: number): string {
        const array = new Uint8Array(len);
        
        if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
            crypto.getRandomValues(array);
        } else {
            throw new Error('Secure random number generation is not supported in this environment.');
        }
        
        return Array.from(array)
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }

    sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    parseTimeMs(ms: number): string {
        const date = new Date(ms);
        return date.toISOString().replace('T', ' ').substring(0, 19);
    }

    getCookie(name: string) {
        const cookies = document.cookie.split('; ')
        for (const cookie of cookies) {
            if (cookie.split('=').length < 2) continue
            const [key, value] = cookie.split('=')
            if (key === name) {
            return decodeURIComponent(value)
            }
        }
        return null
    }
}