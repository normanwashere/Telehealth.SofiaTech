type RandomBytes = () => Uint8Array;

const defaultRandomBytes: RandomBytes = () => {
    const bytes = new Uint8Array(4);
    crypto.getRandomValues(bytes);
    return bytes;
};

export function createSessionReference(date = new Date(), randomBytes: RandomBytes = defaultRandomBytes) {
    const day = date.toISOString().slice(0, 10).replaceAll('-', '');
    const value = [...randomBytes()].reduce((total, byte) => (total * 256 + byte) >>> 0, 0);
    const suffix = value.toString(36).toUpperCase().padStart(6, '0').slice(-6);
    return `ST-${day}-${suffix}`;
}
