"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Plus, Minus, Star, Clock, Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import type { MenuItem, CartItem } from "@/app/page"
import { userApi, type IMenuItem } from "@/lib/api"

interface MenuDetailScreenProps {
  menuItem: MenuItem | null
  onAddToCart: (item: CartItem) => void
  onBack: () => void
  onNavigate: (screen: Screen) => void
}

export function MenuDetailScreen({ menuItem, onAddToCart, onBack, onNavigate }: MenuDetailScreenProps) {
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)
  const [detailedMenuItem, setDetailedMenuItem] = useState<IMenuItem | null>(menuItem)
  const [loading, setLoading] = useState(false)

  // Fetch detailed menu item if not provided
  useEffect(() => {
    const fetchMenuDetails = async () => {
      if (!menuItem?.id) return

      try {
        setLoading(true)
        const details = await userApi.getMenuDetails(menuItem.id)
        setDetailedMenuItem(details)
      } catch (error) {
        console.error("Failed to fetch menu details:", error)
      } finally {
        setLoading(false)
      }
    }

    if (menuItem && !menuItem.description) {
      fetchMenuDetails()
    }
  }, [menuItem])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    )
  }

  const currentMenuItem = detailedMenuItem || menuItem

  if (!currentMenuItem) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Menu item not found</p>
      </div>
    )
  }

  const handleAddToCart = () => {
    const cartItem: CartItem = {
      menuId: currentMenuItem.id,
      name: currentMenuItem.name,
      price: currentMenuItem.price,
      quantity,
      imageUrl: currentMenuItem.imageUrl,
    }
    onAddToCart(cartItem)
    // Navigate to cart instead of going back
    onNavigate("cart")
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
            <h1 className="font-semibold">Menu Details</h1>
            <Button variant="ghost" size="icon" onClick={() => setIsFavorite(!isFavorite)}>
              <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 pb-24">
        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative mb-6"
        >
          <img
            src={currentMenuItem.imageUrl || "/placeholder.svg"}
            alt={currentMenuItem.name}
            className="w-full h-64 md:h-80 object-cover rounded-lg"
          />
          <div className="absolute top-4 right-4">
            <Badge className="bg-green-500 hover:bg-green-600">
              <Star className="h-3 w-3 mr-1" />
              4.5
            </Badge>
          </div>
        </motion.div>

        {/* Menu Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-2xl font-bold mb-2">{currentMenuItem.name}</h2>
                  <div className="flex items-center gap-4 mb-3">
                    <Badge variant="outline">{currentMenuItem.category}</Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      15-20 min
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-bold text-orange-500">₦{currentMenuItem.price.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-muted-foreground mb-6 leading-relaxed">{currentMenuItem.description}</p>

              <Separator className="my-6" />

              {/* Customization Options */}
              <div className="space-y-4 mb-6">
                <h3 className="font-semibold">Customization</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Extra Cheese</p>
                      <p className="text-sm text-muted-foreground">+₦200</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Add
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Spicy Level</p>
                      <p className="text-sm text-muted-foreground">Mild, Medium, Hot</p>
                    </div>
                    <Button variant="outline" size="sm">
                      Select
                    </Button>
                  </div>
                </div>
              </div>

              <Separator className="my-6" />

              {/* Quantity Selector */}
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">Quantity</h3>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <Button variant="outline" size="icon" onClick={() => setQuantity(quantity + 1)}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Nutritional Info */}
              <div className="grid grid-cols-3 gap-4 p-4 bg-muted rounded-lg">
                <div className="text-center">
                  <p className="text-2xl font-bold">320</p>
                  <p className="text-sm text-muted-foreground">Calories</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">15g</p>
                  <p className="text-sm text-muted-foreground">Protein</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold">25g</p>
                  <p className="text-sm text-muted-foreground">Carbs</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Add to Cart Section */}
      <div className="mt-8 bg-background border-t p-4">
        <div className="container mx-auto">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Price</p>
              <p className="text-2xl font-bold text-orange-500">
                ₦{(currentMenuItem.price * quantity).toLocaleString()}
              </p>
            </div>
          </div>
          <Button
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 h-12"
            onClick={handleAddToCart}
            disabled={!currentMenuItem.isAvailable}
          >
            {currentMenuItem.isAvailable ? "Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </div>
    </div>
  )
}
