/** Thrown when trying to register an ID number that already exists. */
export class DuplicateIdNumberError extends Error {
  idNumber: string
  status?: string

  constructor(idNumber: string, status?: string) {
    super('duplicate-id-number')
    this.name = 'DuplicateIdNumberError'
    this.idNumber = idNumber
    this.status = status
  }
}
