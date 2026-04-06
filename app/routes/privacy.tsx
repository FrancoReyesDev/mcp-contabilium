import { Link } from "react-router"

export default function Privacy() {
	return (
		<div className="min-h-screen bg-[#0D0D0D] text-[#E0E0E0] px-6 py-16">
			<div className="max-w-2xl mx-auto space-y-8">
				<div>
					<Link to="/" className="text-sm text-[#7A7A7A] hover:text-white">← Volver</Link>
					<h1 className="mt-4 text-3xl font-semibold text-white tracking-tight">Política de Privacidad</h1>
					<p className="mt-2 text-sm text-[#7A7A7A]">Última actualización: abril 2026</p>
				</div>

				<div className="space-y-6 text-sm leading-relaxed text-[#B0B0B0]">
					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">1. Datos que recolectamos</h2>
						<p>Recolectamos únicamente los datos necesarios para proveer el servicio:</p>
						<ul className="list-disc list-inside space-y-1 ml-2">
							<li>Email de tu cuenta de Contabilium (identificador de usuario)</li>
							<li>Credenciales de acceso a Contabilium (almacenadas encriptadas con AES-256-GCM)</li>
							<li>País de la cuenta (Argentina, Chile o Uruguay)</li>
							<li>Estado de la suscripción</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">2. Propósito del tratamiento</h2>
						<p>Tus datos se utilizan exclusivamente para conectar agentes AI con la API de Contabilium en tu nombre. No utilizamos tus datos para ningún otro propósito, incluyendo marketing, analytics de terceros o venta de datos.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">3. Almacenamiento y seguridad</h2>
						<p>Tus datos se almacenan en la infraestructura de Cloudflare (D1 Database y KV Store). Las credenciales de Contabilium se encriptan en reposo utilizando AES-256-GCM con una clave maestra almacenada de forma separada. Los tokens de acceso OAuth se encriptan automáticamente por la plataforma.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">4. Compartición de datos</h2>
						<p>No compartimos tus datos con terceros. Tus credenciales solo se transmiten a los servidores de Contabilium para autenticación. No accedemos directamente a tus datos financieros — estos permanecen en Contabilium.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">5. Tokens OAuth</h2>
						<p>Los tokens de acceso que emitimos para clientes MCP (como Claude) tienen expiración automática de 1 hora. Los tokens de refresco expiran a los 30 días. Podés revocar cualquier conexión desde el dashboard.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">6. Tus derechos (Ley 25.326)</h2>
						<p>De acuerdo con la Ley 25.326 de Protección de Datos Personales de Argentina, tenés derecho a:</p>
						<ul className="list-disc list-inside space-y-1 ml-2">
							<li>Acceder a tus datos personales almacenados</li>
							<li>Rectificar datos inexactos o incompletos</li>
							<li>Solicitar la supresión de tus datos</li>
							<li>Oponerte al tratamiento de tus datos</li>
						</ul>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">7. Contacto</h2>
						<p>Para ejercer tus derechos o realizar consultas sobre privacidad, contactanos a: <span className="text-white">fdreyes.dev@gmail.com</span></p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">8. Retención de datos</h2>
						<p>Tus datos se eliminan a pedido o 30 días después de la baja del servicio. Las credenciales encriptadas se eliminan de forma permanente e irrecuperable.</p>
					</section>
				</div>
			</div>
		</div>
	)
}
