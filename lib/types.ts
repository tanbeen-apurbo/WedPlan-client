export type Service = {
  _id: string
  vendorId: string
  vendorName: string
  vendorEmail: string
  vendorImage?: string
  businessName: string
  serviceName: string
  category: string
  description: string
  price: number
  location: string
  images: string[]
  status: "pending" | "approved" | "rejected" | "disabled"
  isActive: boolean
  createdAt: string
  updatedAt?: string
}

export type Booking = {
  _id: string
  serviceId: string
  serviceName: string
  serviceImage: string
  category: string
  price: number
  vendorId: string
  vendorName: string
  vendorEmail: string
  customerId: string
  customerName: string
  customerEmail: string
  customerImage?: string
  eventDate: string
  eventLocation: string
  message: string
  status: "pending" | "accepted" | "rejected" | "cancelled"
  createdAt: string
}

export type Transaction = {
  _id: string
  vendorId: string
  vendorEmail: string
  vendorName: string
  plan: string
  amount: number
  currency: string
  stripeSessionId: string
  stripePaymentIntentId: string
  priceId: string
  status: string
  paymentStatus: string
  customerEmail: string
  createdAt: string
  verifiedAt: string
}

export type UserRecord = {
  id: string
  name: string
  email: string
  image?: string
  role: "customer" | "vendor" | "admin"
  isBlocked: boolean
  premium: boolean
  subscriptionPlan: string
  businessName?: string
  phone?: string
  city?: string
  bio?: string
  createdAt?: string
}

export type VendorStats = {
  totalServices: number
  activeServices: number
  pendingBookings: number
  acceptedBookings: number
  totalBookings: number
  premium: boolean
  subscriptionPlan: string
  freeLimit: number
}

export type CustomerStats = {
  total: number
  pending: number
  accepted: number
  rejected: number
  cancelled: number
}

export type AdminStats = {
  totalUsers: number
  totalVendors: number
  totalCustomers: number
  totalServices: number
  pendingServices: number
  totalTransactions: number
  totalBookings: number
  revenue: number
}
