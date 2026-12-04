export class UpdateVehicleCommand {
  constructor(
    readonly id: number,
    readonly licensePlate: string,
    readonly chassis: string,
    readonly renavam: string,
    readonly year: number,
    readonly modelId: number,
  ) {}
}
