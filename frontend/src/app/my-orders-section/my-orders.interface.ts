export interface Order {
  id: number;
  websiteUrl: string;
  createdOn: string;
  paymentStatus: any;
  endDate: string;
}

export interface Invoice {
  transationId: number;
  invoiceNumber: string;
  websiteURL: string;
  createdOn: string;
  endDate: string;
  amount: number;
  tax: number;
  totalAmount: number;
  userFullName: string;
  userEmailID: string;
  discountAmount: number;
}

export const paymentStatusMap: { [key: number]: string } = {
  0: "Pending",
  1: "Failed",
  2: "Success",
};
