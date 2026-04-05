import type { User, CredentialsStatus, SubscriptionStatus } from "./user.js"

export type NewUser = Omit<User, "createdAt" | "updatedAt">

export interface UserRepository {
	findByEmail(email: string): Promise<User | null>
	findById(id: string): Promise<User | null>
	insert(user: NewUser): Promise<User>
	updateContabiliumSecret(
		userId: string,
		encrypted: string,
		iv: string,
	): Promise<void>
	updateCredentialsStatus(
		userId: string,
		status: CredentialsStatus,
	): Promise<void>
	updateSubscription(
		userId: string,
		status: SubscriptionStatus,
		expiresAt: number,
	): Promise<void>
	updateBillingCustomerId(userId: string, customerId: string): Promise<void>
}
