export interface AnalyticData {
  title: string;
  amount: string | number;
  color: string;
  number: string | number;
}

export interface ChangePasswordRequest {
  email: string;
  oldPassword: string;
  newPassword: string;
}

export interface UserCredentials {
  email: string;
  password: string;
  errorMessage: string;
  isAdmin: boolean;
	title: string;
	amount: string | number;
	color: string;
	number: string | number;
}

export interface ChangePasswordRequest {
	email: string;
	oldPassword: string;
	newPassword: string;
}

export interface UserCredentials {
	email: string;
	password: string;
	errorMessage: string;
	isAdmin: boolean;
}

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

export interface PluginDetails {
  id: number;
  userId: number;
  websiteUrl: string;
  createdOn: string;
  endDate: string;
}
export interface Pagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  pageNumbers?: number[];
}

export interface Payment {
  transactionId: any;
  pluginDetailId: any;
  createdOn: any;
  paymentStatus: any;
  totalAmount: any;
}

export interface DashboardStats {
  success: boolean;
  data: StatsData;
  message: string;
}

export interface StatsData {
  pluginDetailsCount: number;
  paymentDetailsCount: number;
  endUserCount: number;
  totalAmountReceived: number;
  pluginDetailsCountPerYear: number;
  paymentDetailsCountPerYear: number;
  endUserCountPerYear: number;
  totalAmountReceivedPerYear: number;
}

export interface MonthlyData {
  success: boolean;
  data: MonthlyCount[];
  message: string;
}

export interface MonthlyCount {
  month: string;
  count: number;
}

export interface MonthlySumResponse {
  success: boolean;
  data: MonthlySum[];
  message: string;
}

export interface MonthlySum {
  month: string;
  sum: number;
}

export interface AdminPurchasePlan {
  websiteUrl: string;
  endDate: string;
  userId: number;
  PaymentPeriodId: number;
  languageIsoCode: string;
  colorCode: string;
  id:number
}

export interface Language {
  iSoCode: string;
  cultureName: string;
}

export interface userResponse {
  success: boolean
  data: UserDetails
  message: string
}

export class UserDetails {
  id = 0;
  username = '';
  email = '';
  name = '';
  contentTypeAlias = '';
}

export interface Pagination {
	pageNumber: number;
	pageSize: number;
	totalCount: number;
	totalPages: number;
	pageNumbers?: number[];
}

export interface Payment {
	transactionId: any;
	pluginDetailId: any;
	createdOn: any;
	paymentStatus: any;
	totalAmount: any;
}

export const PAYMENT_STATUS_MAP: { [key: number]: string } = {
	0: 'Pending',
	1: 'Failed',
	2: 'Success',
};

export interface DashboardStats {
	success: boolean;
	data: StatsData;
	message: string;
}

export interface StatsData {
	pluginDetailsCount: number;
	paymentDetailsCount: number;
	endUserCount: number;
	totalAmountReceived: number;
	pluginDetailsCountPerYear: number;
	paymentDetailsCountPerYear: number;
	endUserCountPerYear: number;
	totalAmountReceivedPerYear: number;
}

export interface MonthlyData {
	success: boolean;
	data: MonthlyCount[];
	message: string;
}

export interface MonthlyCount {
	month: string;
	count: number;
}

export interface MonthlySumResponse {
	success: boolean;
	data: MonthlySum[];
	message: string;
}

export interface MonthlySum {
	month: string;
	sum: number;
}

export interface DiscountCoupon {
	id: number
	name: string;
	expiryDate: string;
	discountType: DiscountType;
	discountValue: number;
	oneTimeUse: boolean;
	active: boolean;
}

export enum DiscountType {
	Percentage = 0,
	Price = 1
}

export interface DiscountCouponResponse {
	success: boolean
	data: DiscountCoupon[]
	message: string
  }
