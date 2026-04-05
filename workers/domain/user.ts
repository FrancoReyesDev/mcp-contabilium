export type Country = "ar" | "cl" | "uy"
export type CredentialsStatus = "valid" | "invalid"
export type SubscriptionStatus = "trial" | "active" | "expired"

export const TRIAL_DURATION_MS = 7 * 24 * 60 * 60 * 1000

export type User = {
	id: string
	email: string
	contabiliumClientId: string
	contabiliumSecretEncrypted: string
	contabiliumSecretIv: string
	country: Country
	credentialsStatus: CredentialsStatus
	subscriptionStatus: SubscriptionStatus
	subscriptionExpiresAt: number
	billingCustomerId: string | null
	createdAt: number
	updatedAt: number
}

export const trialExpiry = (createdAt: number): number =>
	createdAt + TRIAL_DURATION_MS

export const isSubscriptionActive = (user: User, now: number): boolean => {
	if (user.subscriptionStatus === "active") return true
	if (user.subscriptionStatus === "trial") return now < user.subscriptionExpiresAt
	return false
}

export type CanUseMcpResult =
	| { ok: true }
	| { ok: false; reason: "credentials_invalid" | "subscription_expired" }

export const canUseMcp = (user: User, now: number): CanUseMcpResult => {
	if (user.credentialsStatus === "invalid") {
		return { ok: false, reason: "credentials_invalid" }
	}
	if (!isSubscriptionActive(user, now)) {
		return { ok: false, reason: "subscription_expired" }
	}
	return { ok: true }
}
