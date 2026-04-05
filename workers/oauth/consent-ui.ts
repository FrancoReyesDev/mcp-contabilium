export type ConsentScreenData = {
	clientName: string
	userEmail: string
	csrfToken: string
	oauthRequestEncoded: string
}

export const renderConsentScreen = (data: ConsentScreenData): string => `<!DOCTYPE html>
<html lang="es">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>Autorizar — MCP Contabilium</title>
	<style>
		* { margin: 0; padding: 0; box-sizing: border-box; }
		body { font-family: system-ui, sans-serif; background: #f3f4f6; display: flex; align-items: center; justify-content: center; min-height: 100vh; }
		.card { background: white; border-radius: 12px; box-shadow: 0 1px 3px rgba(0,0,0,.1); padding: 2rem; max-width: 420px; width: 100%; }
		h1 { font-size: 1.25rem; margin-bottom: 1rem; }
		.info { background: #f9fafb; border-radius: 8px; padding: 1rem; margin-bottom: 1.5rem; font-size: .875rem; color: #4b5563; }
		.info strong { color: #111827; }
		.actions { display: flex; gap: .75rem; }
		button { flex: 1; padding: .75rem; border-radius: 8px; border: none; font-size: .875rem; font-weight: 500; cursor: pointer; }
		.approve { background: #2563eb; color: white; }
		.approve:hover { background: #1d4ed8; }
		.cancel { background: #e5e7eb; color: #374151; }
		.cancel:hover { background: #d1d5db; }
	</style>
</head>
<body>
	<div class="card">
		<h1>Autorizar acceso</h1>
		<div class="info">
			<p><strong>${escapeHtml(data.clientName)}</strong> quiere acceder a tu MCP de Contabilium.</p>
			<p style="margin-top:.5rem">Cuenta: <strong>${escapeHtml(data.userEmail)}</strong></p>
		</div>
		<form method="post">
			<input type="hidden" name="csrf_token" value="${data.csrfToken}">
			<input type="hidden" name="oauth_request" value="${data.oauthRequestEncoded}">
			<div class="actions">
				<button type="submit" class="approve">Autorizar</button>
				<button type="button" class="cancel" onclick="history.back()">Cancelar</button>
			</div>
		</form>
	</div>
</body>
</html>`

const escapeHtml = (s: string): string =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
