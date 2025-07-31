"use client"

import { useState, useEffect } from "react"
import { SplashScreen } from "@/components/splash-screen"
import { AuthScreen } from "@/components/auth-screen"
import { HomeScreen } from "@/components/home-screen"
import { MenuDetailScreen } from "@/components/menu-detail-screen"
import { CartScreen } from "@/components/cart-screen"
import { PaymentScreen } from "@/components/payment-screen"
import { PaymentSuccessScreen } from "@/components/payment-success-screen"
import { OrderHistoryScreen } from "@/components/order-history-screen"
import { ProfileScreen } from "@/components/profile-screen"
import { AdminDashboard } from "@/components/admin-dashboard"
import { AdminOrders } from "@/components/admin-orders"
import { AdminMenus } from "@/components/admin-menus"
import { ThemeProvider } from "@/components/theme-provider"
import { LandingScreen } from "@/components/landing-screen"
import { AdminCustomers } from "@/components/admin-customers"
import { AdminPayments } from "@/components/admin-payments"

export type Screen =
  | "splash"
  | "landing"
  | "auth"
  | "home"
  | "menu-detail"
  | "cart"
  | "payment"
  | "payment-success"
  | "order-history"
  | "profile"
  | "admin-dashboard"
  | "admin-orders"
  | "admin-menus"
  | "admin-customers"
  | "admin-payments"

export type User = {
  id: string
  name: string
  email: string
  role: "customer" | "admin"
  phone?: string
  address?: {
    street: string
    city: string
    state: string
  }
}

export type MenuItem = {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  isAvailable: boolean
}

export type CartItem = {
  menuId: string
  name: string
  price: number
  quantity: number
  imageUrl: string
}

export type Order = {
  id: string
  userId: string
  items: {
    items: Array<{
      menuId: string
      quantity: number
      price: number
    }>
  }
  totalPrice: number
  status: "pending" | "confirmed" | "delivered" | "cancelled"
  deliveryAddress: {
    street: string
    city: string
    state: string
  }
  createdAt: Date
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("splash")
  const [user, setUser] = useState<User | null>(null)
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    // Check if we're returning from payment
    const urlParams = new URLSearchParams(window.location.search)
    const reference = urlParams.get("reference") || urlParams.get("trxref")

    if (reference) {
      // User is returning from payment, show success screen
      setCurrentScreen("payment-success")
      return
    }

    // Normal app flow - show splash screen
    const timer = setTimeout(() => {
      setCurrentScreen("landing")
    }, 2000)
    return () => clearTimeout(timer)
  }, [])

  const addToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((cartItem) => cartItem.menuId === item.menuId)
      if (existing) {
        return prev.map((cartItem) =>
          cartItem.menuId === item.menuId ? { ...cartItem, quantity: cartItem.quantity + item.quantity } : cartItem,
        )
      }
      return [...prev, item]
    })
  }

  const removeFromCart = (menuId: string) => {
    setCart((prev) => prev.filter((item) => item.menuId !== menuId))
  }

  const updateCartQuantity = (menuId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(menuId)
      return
    }
    setCart((prev) => prev.map((item) => (item.menuId === menuId ? { ...item, quantity } : item)))
  }

  const clearCart = () => {
    setCart([])
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case "splash":
        return <SplashScreen />
      case "landing":
        return (
          <LandingScreen onGetStarted={() => setCurrentScreen("auth")} onBrowseMenus={() => setCurrentScreen("auth")} />
        )
      case "auth":
        return (
          <AuthScreen
            onLogin={(userData) => {
              setUser(userData)
              setCurrentScreen(userData.role === "admin" ? "admin-dashboard" : "home")
            }}
          />
        )
      case "home":
        return (
          <HomeScreen
            user={user}
            onMenuItemSelect={(item) => {
              setSelectedMenuItem(item)
              setCurrentScreen("menu-detail")
            }}
            onNavigate={setCurrentScreen}
            cartItemCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
          />
        )
      case "menu-detail":
        return (
          <MenuDetailScreen
            menuItem={selectedMenuItem}
            onAddToCart={addToCart}
            onBack={() => setCurrentScreen("home")}
            onNavigate={setCurrentScreen}
          />
        )
      case "cart":
        return (
          <CartScreen
            cart={cart}
            onUpdateQuantity={updateCartQuantity}
            onRemoveItem={removeFromCart}
            onProceedToPayment={() => setCurrentScreen("payment")}
            onBack={() => setCurrentScreen("home")}
          />
        )
      case "payment":
        return (
          <PaymentScreen
            cart={cart}
            user={user}
            onPaymentSuccess={(order) => {
              setOrders((prev) => [...prev, order])
              clearCart()
              setCurrentScreen("payment-success")
            }}
            onBack={() => setCurrentScreen("cart")}
          />
        )
      case "payment-success":
        return (
          <PaymentSuccessScreen
            onNavigate={setCurrentScreen}
            onOrderComplete={(order) => {
              setOrders((prev) => [...prev, order])
              clearCart()
            }}
          />
        )
      case "order-history":
        return <OrderHistoryScreen orders={orders} onBack={() => setCurrentScreen("home")} />
      case "profile":
        return (
          <ProfileScreen
            user={user}
            onUpdateUser={setUser}
            onLogout={() => {
              setUser(null)
              setCurrentScreen("auth")
            }}
            onBack={() => setCurrentScreen("home")}
          />
        )
      case "admin-dashboard":
        return (
          <AdminDashboard
            onNavigate={setCurrentScreen}
            onLogout={() => {
              setUser(null)
              setCurrentScreen("auth")
            }}
          />
        )
      case "admin-orders":
        return <AdminOrders onBack={() => setCurrentScreen("admin-dashboard")} />
      case "admin-menus":
        return <AdminMenus onBack={() => setCurrentScreen("admin-dashboard")} />
      case "admin-customers":
        return <AdminCustomers onBack={() => setCurrentScreen("admin-dashboard")} />
      case "admin-payments":
        return <AdminPayments onBack={() => setCurrentScreen("admin-dashboard")} />
      default:
        return <SplashScreen />
    }
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <div className="min-h-screen bg-background">{renderScreen()}</div>
    </ThemeProvider>
  )
}
