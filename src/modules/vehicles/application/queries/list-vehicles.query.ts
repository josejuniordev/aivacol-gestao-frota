export class ListVehiclesQuery {
  constructor(
    readonly page: number,
    readonly limit: number,
    readonly licensePlate?: string,
    readonly modelId?: number,
    readonly brandId?: number,
    readonly year?: number,
  ) {}
}
