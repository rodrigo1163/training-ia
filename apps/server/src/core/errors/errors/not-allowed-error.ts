import { type UseCaseError } from '../use-case-error'

export class NotAllowedError extends Error implements UseCaseError {
	constructor() {
		super('Não permitido.')
	}
}
