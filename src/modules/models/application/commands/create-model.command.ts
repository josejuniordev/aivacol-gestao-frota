export class CreateModelCommand {
  constructor(
    readonly name: string,
    readonly brandId: number,
    readonly createdById: number,
  ) {}
}
