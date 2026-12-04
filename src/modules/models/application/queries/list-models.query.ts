export class ListModelsQuery {
  constructor(
    readonly page: number,
    readonly limit: number,
    readonly name?: string,
    readonly brandId?: number,
  ) {}
}
