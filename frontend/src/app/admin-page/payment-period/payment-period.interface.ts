export interface PaymentPeriodDetails {
    id: number;
    name: string;
    validityInDays: number;
    amount: number;
    period: PaymentPeriod;
}

export enum PaymentPeriod {
    None = 0,
    Monthly = 1,
    Yearly = 2,
    LifeTime = 3,
  }

