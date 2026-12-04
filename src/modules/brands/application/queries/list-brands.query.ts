export class ListBrandsQuery {
  constructor(
    readonly page: number,
    readonly limit: number,
    readonly name?: string,
  ) {}
}
