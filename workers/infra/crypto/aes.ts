const base64ToBytes = (base64: string): Uint8Array => {
	const binary = atob(base64)
	const bytes = new Uint8Array(binary.length)
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
	return bytes
}

const bytesToBase64 = (bytes: Uint8Array): string => {
	let binary = ""
	for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
	return btoa(binary)
}

export const importMasterKey = async (base64Key: string): Promise<CryptoKey> => {
	const keyBytes = base64ToBytes(base64Key)
	return crypto.subtle.importKey(
		"raw",
		keyBytes.buffer as ArrayBuffer,
		{ name: "AES-GCM" },
		false,
		["encrypt", "decrypt"],
	)
}

export type EncryptedPayload = {
	ciphertext: string
	iv: string
}

export const encryptSecret = async (
	key: CryptoKey,
	plaintext: string,
): Promise<EncryptedPayload> => {
	const iv = crypto.getRandomValues(new Uint8Array(12))
	const encoded = new TextEncoder().encode(plaintext)
	const ciphertext = await crypto.subtle.encrypt(
		{ name: "AES-GCM", iv },
		key,
		encoded,
	)
	return {
		ciphertext: bytesToBase64(new Uint8Array(ciphertext)),
		iv: bytesToBase64(iv),
	}
}

export const decryptSecret = async (
	key: CryptoKey,
	ciphertextBase64: string,
	ivBase64: string,
): Promise<string> => {
	const ciphertext = base64ToBytes(ciphertextBase64)
	const iv = base64ToBytes(ivBase64)
	const decrypted = await crypto.subtle.decrypt(
		{ name: "AES-GCM", iv: iv.buffer as ArrayBuffer },
		key,
		ciphertext.buffer as ArrayBuffer,
	)
	return new TextDecoder().decode(decrypted)
}
