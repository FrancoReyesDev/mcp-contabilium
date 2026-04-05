import type { z } from "zod"

export type ParseResult<T> =
	| { ok: true; data: T }
	| { ok: false; errors: Record<string, string> }

export const parseFormData = <T>(
	schema: z.ZodType<T>,
	formData: FormData,
): ParseResult<T> => {
	const obj: Record<string, unknown> = {}
	for (const [key, value] of formData.entries()) obj[key] = value

	const result = schema.safeParse(obj)
	if (result.success) return { ok: true, data: result.data }

	const errors: Record<string, string> = {}
	for (const issue of result.error.issues) {
		const path = issue.path.join(".")
		if (!errors[path]) errors[path] = issue.message
	}
	return { ok: false, errors }
}
