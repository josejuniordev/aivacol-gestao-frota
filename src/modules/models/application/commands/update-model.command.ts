export class UpdateModelCommand {
  constructor(
    readonly id: number,
    readonly name: string,
    readonly brandId: number,
  ) {}
}
