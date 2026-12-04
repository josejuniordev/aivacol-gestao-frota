export class CreateVehicleCommand {
  constructor(
    readonly licensePlate: string,
    readonly chassis: string,
    readonly renavam: string,
    readonly year: number,
    readonly modelId: number,
    readonly createdById: number,
  ) {}
}
