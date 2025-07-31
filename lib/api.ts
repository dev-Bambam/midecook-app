const BASE_URL = "https://foodie-tqgd.onrender.com"

// Types from your API documentation
export type TUser = {
  id: string
  name: string
  email: string
  password: string
  role: "customer" | "admin"
  phone?: string
  address?: {
    street: string
    city: string
    state: string
  }
  createdAt: Date
  updatedAt: Date
}

export interface IMenuItem {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  isAvailable: boolean
}

export type TOrder = {
  id: string
  userId: string
  items: Array<{
    menuId: string
    quantity: number
    price: number
    _id?: string
  }>
  totalPrice: number
  status: "pending" | "confirmed" | "delivered" | "cancelled"
  deliveryAddress: {
    street: string
    city: string
    state: string
  }
  createdAt: Date
}

export type TPayment = {
  id: string
  orderId: string
  userId: string
  amount: number
  status: "pending" | "successful" | "failed"
  paymentMethod: "bank transfer" | "cash"
  paymentGatewayResponse?: {
    status: boolean
    message: string
    data: {
      authorization_url: string
      access_code: string
      reference: string
    }
  }
  createdAt: Date
}

// API Response types
type ApiResponse<T> = {
  status: "success" | "error"
  data?: T
  message?: string
  type?: string
  details?: any
}

// Get stored token
const getToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("foodify_token")
  }
  return null
}

// Store token
const setToken = (token: string): void => {
  if (typeof window !== "undefined") {
    localStorage.setItem("foodify_token", token)
  }
}

// Remove token
const removeToken = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("foodify_token")
  }
}

// API request helper
const apiRequest = async (endpoint: string, options: RequestInit = {}): Promise<ApiResponse<any>> => {
  const token = getToken()

  const config: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, config)

    // Handle non-JSON responses
    let data
    try {
      data = await response.json()
    } catch (parseError) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`)
    }

    if (!response.ok) {
      throw new Error(data.message || `HTTP error: ${response.status}`)
    }

    return data
  } catch (error) {
    console.error("API Error:", error)
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Network error. Please check your connection.")
    }
    throw error
  }
}

// Helper function to map _id to id (only for non-auth responses)
const mapIdField = (obj: any): any => {
  if (Array.isArray(obj)) {
    return obj.map(mapIdField)
  }
  if (obj && typeof obj === "object") {
    const mapped = { ...obj }
    if (mapped._id) {
      mapped.id = mapped._id
      delete mapped._id
    }
    // Recursively map nested objects
    Object.keys(mapped).forEach((key) => {
      if (mapped[key] && typeof mapped[key] === "object") {
        mapped[key] = mapIdField(mapped[key])
      }
    })
    return mapped
  }
  return obj
}

// User API functions
export const userApi = {
  register: async (userData: {
    name: string
    email: string
    password: string
    phone: string
    address: {
      street: string
      city: string
      state: string
    }
  }): Promise<{ user: TUser; token: string }> => {
    const response = await apiRequest("/api/user/register", {
      method: "POST",
      body: JSON.stringify(userData),
    })

    if (response.status === "success" && response.data) {
      setToken(response.data.token)
      // Auth endpoints already return "id", no mapping needed
      return { user: response.data.user, token: response.data.token }
    }

    throw new Error(response.message || "Registration failed")
  },

  login: async (credentials: {
    email: string
    password: string
  }): Promise<{ user: TUser; token: string }> => {
    const response = await apiRequest("/api/user/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })

    if (response.status === "success" && response.data) {
      setToken(response.data.token)
      // Auth endpoints already return "id", no mapping needed
      return { user: response.data.user, token: response.data.token }
    }

    throw new Error(response.message || "Login failed")
  },

  getMenus: async (category?: string): Promise<IMenuItem[]> => {
    const endpoint = category ? `/api/user/menus?category=${encodeURIComponent(category)}` : "/api/user/menus"
    const response = await apiRequest(endpoint)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menus)
    }

    throw new Error(response.message || "Failed to fetch menus")
  },

  getMenuDetails: async (menuId: string): Promise<IMenuItem> => {
    const response = await apiRequest(`/api/user/menus/${menuId}`)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menu)
    }

    throw new Error(response.message || "Failed to fetch menu details")
  },

  placeOrder: async (orderData: {
    userId: string
    items: Array<{
      menuId: string
      quantity: number
      price: number
    }>
    totalPrice: number
    deliveryAddress: {
      street: string
      city: string
      state: string
    }
  }): Promise<TOrder> => {
    const response = await apiRequest("/api/user/orders", {
      method: "POST",
      body: JSON.stringify({
        userId: orderData.userId,
        items: orderData.items, // Send items directly, not wrapped in { items: ... }
        totalPrice: orderData.totalPrice,
        deliveryAddress: orderData.deliveryAddress,
      }),
    })

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.order)
    }

    throw new Error(response.message || "Failed to place order")
  },

  makePayment: async (paymentData: {
    orderId: string
    userId: string
    amount: number
    paymentMethod: "bank transfer" | "cash"
  }): Promise<{ payment_url: string }> => {
    const response = await apiRequest("/api/user/payments", {
      method: "POST",
      body: JSON.stringify(paymentData),
    })

    if (response.status === "success" && response.data) {
      return { payment_url: response.data.payment_url }
    }

    throw new Error(response.message || "Payment initiation failed")
  },

  confirmPayment: async (reference: string): Promise<void> => {
    const response = await apiRequest(`/api/user/confirm-payment?reference=${reference}`)

    if (response.status !== "success") {
      throw new Error(response.message || "Payment confirmation failed")
    }
  },

  logout: (): void => {
    removeToken()
  },
}

// Admin API functions
export const adminApi = {
  login: async (credentials: {
    email: string
    password: string
  }): Promise<{ user: TUser; token: string }> => {
    const response = await apiRequest("/api/admin/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    })

    if (response.status === "success" && response.data) {
      setToken(response.data.token)
      // Auth endpoints already return "id", no mapping needed
      return { user: response.data.user, token: response.data.token }
    }

    throw new Error(response.message || "Admin login failed")
  },

  // Menu Management
  browseMenus: async (category?: string): Promise<IMenuItem[]> => {
    const endpoint = category
      ? `/api/admin/browse-menus?category=${encodeURIComponent(category)}`
      : "/api/admin/browse-menus"
    const response = await apiRequest(endpoint)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menus)
    }

    throw new Error(response.message || "Failed to fetch menus")
  },

  getMenuDetails: async (menuId: string): Promise<IMenuItem> => {
    const response = await apiRequest(`/api/admin/fetch-a-menu/${menuId}`)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menu)
    }

    throw new Error(response.message || "Failed to fetch menu details")
  },

  createMenu: async (menuData: {
    name: string
    description: string
    price: number
    category: string
    imageUrl: string
    isAvailable: boolean
  }): Promise<IMenuItem> => {
    const response = await apiRequest("/api/admin/create-menu", {
      method: "POST",
      body: JSON.stringify(menuData),
    })

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menu)
    }

    throw new Error(response.message || "Failed to create menu item")
  },

  updateMenu: async (menuId: string, menuData: Partial<IMenuItem>): Promise<IMenuItem> => {
    const response = await apiRequest(`/api/admin/update-menu/${menuId}`, {
      method: "PUT",
      body: JSON.stringify(menuData),
    })

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.menu)
    }

    throw new Error(response.message || "Failed to update menu item")
  },

  deleteMenu: async (menuId: string): Promise<void> => {
    const response = await apiRequest(`/api/admin/delete-menu/${menuId}`, {
      method: "DELETE",
    })

    if (response.status !== "success") {
      throw new Error(response.message || "Failed to delete menu item")
    }
  },

  // Order Management
  getAllOrders: async (): Promise<TOrder[]> => {
    const response = await apiRequest("/api/admin/fetch-all-order")

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.orders)
    }

    throw new Error(response.message || "Failed to fetch orders")
  },

  updateOrder: async (orderId: string, status: string): Promise<TOrder> => {
    const response = await apiRequest(`/api/admin/update-order/${orderId}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    })

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.order)
    }

    throw new Error(response.message || "Failed to update order")
  },

  // Customer Management
  getAllCustomers: async (): Promise<TUser[]> => {
    const response = await apiRequest("/api/admin/fetch-all-customer")

    if (response.status === "success" && response.data) {
      // API returns "customers" not "user"
      const customers = mapIdField(response.data.customers)
      // Sort by createdAt in descending order (most recent first)
      return customers.sort((a: TUser, b: TUser) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }

    throw new Error(response.message || "Failed to fetch customers")
  },

  // Payment Management
  getAllPayments: async (): Promise<TPayment[]> => {
    const response = await apiRequest("/api/admin/fetch-all-payment")

    if (response.status === "success" && response.data) {
      // API returns "allPayment" not "payments"
      const payments = mapIdField(response.data.allPayment)
      // Sort by createdAt in descending order (most recent first)
      return payments.sort(
        (a: TPayment, b: TPayment) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
    }

    throw new Error(response.message || "Failed to fetch payments")
  },

  getPayment: async (paymentId: string): Promise<TPayment> => {
    const response = await apiRequest(`/api/admin/fetch-a-payment/${paymentId}`)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.payment)
    }

    throw new Error(response.message || "Failed to fetch payment")
  },

  confirmPayment: async (paymentId: string): Promise<TPayment> => {
    const response = await apiRequest(`/api/admin/confirm/payment?paymentId=${paymentId}`)

    if (response.status === "success" && response.data) {
      return mapIdField(response.data.payment)
    }

    throw new Error(response.message || "Payment confirmation failed")
  },

  logout: (): void => {
    removeToken()
  },
}

// Image upload utility - Updated with correct response structure
export const uploadImage = async (file: File): Promise<string> => {
  try {
    const formData = new FormData()
    formData.append("image", file)

    const response = await fetch(`${BASE_URL}/api/upload/image`, {
      method: "POST",
      body: formData,
      // Don't set Content-Type header - let browser set it with boundary for FormData
    })

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.status} ${response.statusText}`)
    }

    const data = await response.json()

    // Based on your response structure: { status: 'success', data: { imageUrl: '...' } }
    if (data.status === "success" && data.data?.imageUrl) {
      return data.data.imageUrl
    }

    throw new Error("Invalid response format from upload endpoint")
  } catch (error) {
    console.error("Image upload error:", error)
    throw new Error(error instanceof Error ? error.message : "Failed to upload image")
  }
}

// Export token utilities
export { getToken, setToken, removeToken }
