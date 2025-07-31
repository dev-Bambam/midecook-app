"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle, Package, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { userApi } from "@/lib/api"
import type { Order } from "@/app/page"

interface PaymentSuccessScreenProps {
  onNavigate: (screen: string) => void
  onOrderComplete: (order: Order) => void
}

export function PaymentSuccessScreen({ onNavigate, onOrderComplete }: PaymentSuccessScreenProps) {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    const handlePaymentReturn = async () => {
      try {
        // Get reference from URL params (both reference and trxref for Paystack)
        const urlParams = new URLSearchParams(window.location.search)
        const reference = urlParams.get("reference") || urlParams.get("trxref")

        if (reference) {
          // Confirm payment with backend
          await userApi.confirmPayment(reference)

          // Get the pending order from localStorage
          const pendingOrderStr = localStorage.getItem("pending_order")
          if (pendingOrderStr) {
            const pendingOrder = JSON.parse(pendingOrderStr)
            setOrder(pendingOrder)
            onOrderComplete(pendingOrder)
            localStorage.removeItem("pending_order")
          }

          // Clean up URL
          window.history.replaceState({}, document.title, window.location.pathname)
        } else {
          // Check if there's a pending order (for cash payments)
          const pendingOrderStr = localStorage.getItem("pending_order")
          if (pendingOrderStr) {
            const pendingOrder = JSON.parse(pendingOrderStr)
            setOrder(pendingOrder)
            onOrderComplete(pendingOrder)
            localStorage.removeItem("pending_order")
          }
        }
      } catch (error) {
        console.error("Payment confirmation error:", error)
        setError(error instanceof Error ? error.message : "Payment confirmation failed")
      } finally {
        setLoading(false)
      }
    }

    handlePaymentReturn()
  }, [onOrderComplete])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-4" />
          <p>Confirming your payment...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => onNavigate("home")}>Go to Home</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="text-center">
          <CardContent className="p-8">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, duration: 0.5 }}>
              <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-6" />
            </motion.div>

            <h2 className="text-2xl font-bold mb-4">Payment Successful!</h2>
            <p className="text-muted-foreground mb-6">Your order has been confirmed and is being prepared.</p>

            {order && (
              <div className="bg-muted p-4 rounded-lg mb-6 text-left">
                <div className="flex items-center gap-2 mb-2">
                  <Package className="h-4 w-4" />
                  <span className="font-semibold">Order #{order.id.slice(-8)}</span>
                </div>
                <p className="text-sm text-muted-foreground">Total: ₦{order.totalPrice.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Status: {order.status}</p>
              </div>
            )}

            <div className="space-y-3">
              <Button
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                onClick={() => onNavigate("order-history")}
              >
                View Order Details
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button variant="outline" className="w-full bg-transparent" onClick={() => onNavigate("home")}>
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  )
}
