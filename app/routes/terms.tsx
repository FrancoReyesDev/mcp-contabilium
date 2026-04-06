import { Link } from "react-router"

export default function Terms() {
	return (
		<div className="min-h-screen bg-[#0D0D0D] text-[#E0E0E0] px-6 py-16">
			<div className="max-w-2xl mx-auto space-y-8">
				<div>
					<Link to="/" className="text-sm text-[#7A7A7A] hover:text-white">← Volver</Link>
					<h1 className="mt-4 text-3xl font-semibold text-white tracking-tight">Términos y Condiciones</h1>
					<p className="mt-2 text-sm text-[#7A7A7A]">Última actualización: abril 2026</p>
				</div>

				<div className="space-y-6 text-sm leading-relaxed text-[#B0B0B0]">
					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">1. Descripción del servicio</h2>
						<p>MCP Contabilium es un servicio que conecta agentes de inteligencia artificial (como Claude, ChatGPT u otros) con tu cuenta de Contabilium a través del protocolo MCP (Model Context Protocol). El servicio actúa como intermediario técnico entre el agente AI y la API de Contabilium.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">2. Relación con Contabilium</h2>
						<p>MCP Contabilium es un servicio independiente. No somos Contabilium, no estamos afiliados ni patrocinados por Contabilium S.R.L. Utilizamos la API pública documentada de Contabilium para proveer el servicio.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">3. Credenciales</h2>
						<p>El servicio requiere tus credenciales de acceso a Contabilium (email y contraseña) para funcionar. Estas credenciales se almacenan encriptadas (AES-256-GCM) y solo se utilizan para autenticarse contra la API de Contabilium en tu nombre. Nunca accedemos a tus credenciales en texto plano fuera del proceso de autenticación.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">4. Uso del servicio</h2>
						<p>Al usar el servicio, autorizás a MCP Contabilium a realizar operaciones en tu cuenta de Contabilium según lo solicite el agente AI que conectes. Sos responsable de las acciones que el agente AI ejecute sobre tu cuenta.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">5. Limitación de responsabilidad</h2>
						<p>MCP Contabilium no se hace responsable por: acciones ejecutadas por agentes AI sobre tu cuenta, pérdida de datos derivada del uso del servicio, interrupciones del servicio de Contabilium, ni cambios en la API de Contabilium que afecten la funcionalidad.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">6. Suscripción y pagos</h2>
						<p>El servicio ofrece un período de prueba gratuito de 7 días. Luego se requiere una suscripción mensual. Los pagos se procesan a través de Mercado Pago. Podés cancelar tu suscripción en cualquier momento.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">7. Eliminación de cuenta</h2>
						<p>Podés solicitar la eliminación de tu cuenta y todos tus datos en cualquier momento contactándonos. Tus credenciales encriptadas y datos asociados serán eliminados de forma permanente.</p>
					</section>

					<section className="space-y-2">
						<h2 className="text-base font-medium text-white">8. Modificaciones</h2>
						<p>Nos reservamos el derecho de modificar estos términos. Los cambios serán notificados por email y entrarán en vigencia 30 días después de la notificación. El servicio puede cambiar o discontinuarse con previo aviso.</p>
					</section>
				</div>
			</div>
		</div>
	)
}
