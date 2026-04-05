CREATE TABLE users (
	id TEXT PRIMARY KEY,
	email TEXT UNIQUE NOT NULL,
	contabilium_client_id TEXT NOT NULL,
	contabilium_secret_encrypted TEXT NOT NULL,
	contabilium_secret_iv TEXT NOT NULL,
	country TEXT NOT NULL DEFAULT 'ar',
	mcp_password_encrypted TEXT NOT NULL,
	mcp_password_iv TEXT NOT NULL,
	credentials_status TEXT NOT NULL DEFAULT 'valid',
	subscription_status TEXT NOT NULL DEFAULT 'trial',
	subscription_expires_at INTEGER NOT NULL,
	billing_customer_id TEXT,
	created_at INTEGER NOT NULL,
	updated_at INTEGER NOT NULL
);

CREATE INDEX idx_users_email ON users(email);
