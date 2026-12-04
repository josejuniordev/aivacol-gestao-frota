export class CreateBrandCommand {
  constructor(
    readonly name: string,
    readonly createdBy: string,
  ) {}
}
