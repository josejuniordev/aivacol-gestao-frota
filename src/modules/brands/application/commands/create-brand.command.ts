export class CreateBrandCommand {
  constructor(
    readonly name: string,
    readonly createdById: number,
  ) {}
}
