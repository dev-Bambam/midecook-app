"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, CreditCard, Banknote, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import type { CartItem, User, Order } from "@/app/page"
import { userApi } from "@/lib/api"

interface PaymentScreenProps {
  cart: CartItem[]
  user: User | null
  onPaymentSuccess: (order: Order) => void
  onBack: () => void
}

export function PaymentScreen({ cart, user, onPaymentSuccess, onBack }: PaymentScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState("bank transfer")
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentComplete, setPaymentComplete] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const deliveryFee = 500
  const total = subtotal + deliveryFee

  const handlePayment = async () => {
    if (!user) return

    setIsProcessing(true)

    try {
      // First, place the order with correct format
      const orderData = {
        userId: user.id,
        items: cart.map((item) => ({
          menuId: item.menuId ?? "sdfjksdkfjsdkjfldkfjslkj",
          quantity: item.quantity,
          price: item.price,
        })),
        totalPrice: total,
        deliveryAddress: {
          street: user.address?.street || "123 Main St",
          city: user.address?.city || "Lagos",
          state: user.address?.state || "Lagos",
        },
      }

      const order = await userApi.placeOrder(orderData)

      // Then initiate payment
      if (paymentMethod === "bank transfer") {
        const paymentData = {
          userId: user.id,
          orderId: order.id,
          amount: total,
          paymentMethod: "bank transfer" as const,
        }

        const { payment_url } = await userApi.makePayment(paymentData)

        // Store order info for when user returns from Paystack
        localStorage.setItem("pending_order", JSON.stringify(order))

        // Redirect to Paystack
        window.location.href = payment_url
      } else {
        // Cash on delivery - order is placed successfully
        setIsProcessing(false)
        setPaymentComplete(true)

        setTimeout(() => {
          onPaymentSuccess(order)
        }, 2000)
      }
    } catch (error) {
      console.error("Payment error:", error)
      setIsProcessing(false)
      setError(error instanceof Error ? error.message : "Payment failed")
    }
  }

  if (paymentComplete) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-6" />
          <h2 className="text-2xl font-bold mb-4">Payment Successful!</h2>
          <p className="text-muted-foreground mb-6">Your order has been placed successfully.</p>
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto" />
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-semibold">Payment</h1>
            <div className="w-10" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 pb-32">
        {/* Order Summary */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4">Order Summary</h3>
            <div className="space-y-2 mb-4">
              {cart.map((item) => (
                <div key={item.menuId} className="flex justify-between text-sm">
                  <span>
                    {item.name} x{item.quantity}
                  </span>
                  <span>₦{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
            </div>
            <Separator className="my-3" />
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₦{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₦{deliveryFee.toLocaleString()}</span>
              </div>
              <Separator className="my-2" />
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span className="text-orange-500">₦{total.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Delivery Address */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-3">Delivery Address</h3>
            <div className="text-sm">
              <p className="font-medium">{user?.name}</p>
              <p className="text-muted-foreground">{user?.address?.street || "123 Main Street"}</p>
              <p className="text-muted-foreground">
                {user?.address?.city || "Lagos"}, {user?.address?.state || "Lagos State"}
              </p>
              <p className="text-muted-foreground">{user?.phone}</p>
            </div>
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <h3 className="font-semibold mb-4">Payment Method</h3>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="bank transfer" id="bank-transfer" />
                <Label htmlFor="bank-transfer" className="flex items-center gap-3 cursor-pointer flex-1">
                  <CreditCard className="h-5 w-5 text-blue-500" />
                  <div>
                    <p className="font-medium">Bank Transfer</p>
                    <p className="text-sm text-muted-foreground">Pay via Paystack</p>
                  </div>
                </Label>
              </div>
              <div className="flex items-center space-x-3 p-3 border rounded-lg">
                <RadioGroupItem value="cash" id="cash" />
                <Label htmlFor="cash" className="flex items-center gap-3 cursor-pointer flex-1">
                  <Banknote className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">Cash on Delivery</p>
                    <p className="text-sm text-muted-foreground">Pay when your order arrives</p>
                  </div>
                </Label>
              </div>
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Payment Info */}
        {paymentMethod === "bank transfer" && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  You will be redirected to Paystack to complete your payment securely.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {error && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
      </div>

      {/* Payment Button - Sticky Bottom */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4">
        <div className="container mx-auto">
          <Button
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 h-12"
            onClick={handlePayment}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                Processing Payment...
              </div>
            ) : (
              `Pay ₦${total.toLocaleString()}`
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
