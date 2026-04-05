import type {
	User,
	Country,
	CredentialsStatus,
	SubscriptionStatus,
} from "../../domain/user.js"
import type { UserRepository, NewUser } from "../../domain/user-repo-port.js"

type UserRow = {
	id: string
	email: string
	contabilium_client_id: string
	contabilium_secret_encrypted: string
	contabilium_secret_iv: string
	country: string
	credentials_status: string
	subscription_status: string
	subscription_expires_at: number
	billing_customer_id: string | null
	created_at: number
	updated_at: number
}

const rowToUser = (row: UserRow): User => ({
	id: row.id,
	email: row.email,
	contabiliumClientId: row.contabilium_client_id,
	contabiliumSecretEncrypted: row.contabilium_secret_encrypted,
	contabiliumSecretIv: row.contabilium_secret_iv,
	country: row.country as Country,
	credentialsStatus: row.credentials_status as CredentialsStatus,
	subscriptionStatus: row.subscription_status as SubscriptionStatus,
	subscriptionExpiresAt: row.subscription_expires_at,
	billingCustomerId: row.billing_customer_id,
	createdAt: row.created_at,
	updatedAt: row.updated_at,
})

export const createD1UserRepo = (db: D1Database): UserRepository => ({
	async findByEmail(email) {
		const row = await db
			.prepare("SELECT * FROM users WHERE email = ?")
			.bind(email)
			.first<UserRow>()
		return row ? rowToUser(row) : null
	},

	async findById(id) {
		const row = await db
			.prepare("SELECT * FROM users WHERE id = ?")
			.bind(id)
			.first<UserRow>()
		return row ? rowToUser(row) : null
	},

	async insert(user: NewUser) {
		const now = Date.now()
		await db
			.prepare(
				`INSERT INTO users (
					id, email, contabilium_client_id, contabilium_secret_encrypted,
					contabilium_secret_iv, country,
					credentials_status, subscription_status, subscription_expires_at,
					billing_customer_id, created_at, updated_at
				) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
			)
			.bind(
				user.id,
				user.email,
				user.contabiliumClientId,
				user.contabiliumSecretEncrypted,
				user.contabiliumSecretIv,
				user.country,
				user.credentialsStatus,
				user.subscriptionStatus,
				user.subscriptionExpiresAt,
				user.billingCustomerId,
				now,
				now,
			)
			.run()
		return { ...user, createdAt: now, updatedAt: now }
	},

	async updateContabiliumSecret(userId, encrypted, iv) {
		await db
			.prepare(
				"UPDATE users SET contabilium_secret_encrypted = ?, contabilium_secret_iv = ?, credentials_status = 'valid', updated_at = ? WHERE id = ?",
			)
			.bind(encrypted, iv, Date.now(), userId)
			.run()
	},

	async updateCredentialsStatus(userId, status) {
		await db
			.prepare("UPDATE users SET credentials_status = ?, updated_at = ? WHERE id = ?")
			.bind(status, Date.now(), userId)
			.run()
	},

	async updateSubscription(userId, status, expiresAt) {
		await db
			.prepare(
				"UPDATE users SET subscription_status = ?, subscription_expires_at = ?, updated_at = ? WHERE id = ?",
			)
			.bind(status, expiresAt, Date.now(), userId)
			.run()
	},

	async updateBillingCustomerId(userId, customerId) {
		await db
			.prepare("UPDATE users SET billing_customer_id = ?, updated_at = ? WHERE id = ?")
			.bind(customerId, Date.now(), userId)
			.run()
	},
})
