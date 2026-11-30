import { BadRequestException, PipeTransform } from '@nestjs/common'
import { ZodError, type output as ZodOutput, ZodType } from 'zod'

function formatIssue(issue: ZodError['issues'][number]) {
	const field = issue.path.length > 0
		? `O campo '${issue.path.join('.')}'`
		: 'O valor informado'

	if (/^Invalid input|^Invalid /i.test(issue.message)) {
		return `${field} é inválido.`
	}

	if (/^Too small/i.test(issue.message)) {
		return `${field} está abaixo do limite permitido.`
	}

	if (/^Too big/i.test(issue.message)) {
		return `${field} excede o limite permitido.`
	}

	if (/^Unrecognized key/i.test(issue.message)) {
		return 'A solicitação contém campos não reconhecidos.'
	}

	return issue.message
}

export class ZodValidationPipe<TSchema extends ZodType>
	implements PipeTransform<unknown, ZodOutput<TSchema>>
{
	constructor(private readonly schema: TSchema) {}

	transform(value: unknown) {
		try {
			return this.schema.parse(value)
		} catch (error) {
			if (error instanceof ZodError) {
				throw new BadRequestException({
					statusCode: 400,
					message: 'A validação falhou',
					error: error.issues.map(formatIssue).join(' '),
				})
			}
			throw new BadRequestException('A validação falhou')
		}
	}
}
