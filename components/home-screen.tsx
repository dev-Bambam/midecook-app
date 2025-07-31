"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ShoppingCart, User, Clock, Star, Filter } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ThemeToggle } from "@/components/theme-toggle"
import type { User as UserType, MenuItem, Screen } from "@/app/page"
import { userApi, type IMenuItem } from "@/lib/api"
import { useScrollDirection } from "@/hooks/use-scroll-direction"

interface HomeScreenProps {
  user: UserType | null
  onMenuItemSelect: (item: MenuItem) => void
  onNavigate: (screen: Screen) => void
  cartItemCount: number
}

const mockMenuItems: MenuItem[] = [
  {
    id: "1",
    name: "Margherita Pizza",
    description: "Fresh tomatoes, mozzarella, and basil",
    price: 2500,
    category: "Pizza",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: true,
  },
  {
    id: "2",
    name: "Beef Burger",
    description: "Juicy beef patty with lettuce and tomato",
    price: 1800,
    category: "Burgers",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: true,
  },
  {
    id: "3",
    name: "Caesar Salad",
    description: "Crisp romaine lettuce with caesar dressing",
    price: 1200,
    category: "Salads",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: true,
  },
  {
    id: "4",
    name: "Chicken Wings",
    description: "Spicy buffalo wings with ranch dip",
    price: 2000,
    category: "Appetizers",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: true,
  },
  {
    id: "5",
    name: "Pasta Carbonara",
    description: "Creamy pasta with bacon and parmesan",
    price: 2200,
    category: "Pasta",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: true,
  },
  {
    id: "6",
    name: "Fish Tacos",
    description: "Grilled fish with fresh salsa",
    price: 1600,
    category: "Mexican",
    imageUrl: "/placeholder.svg?height=200&width=200",
    isAvailable: false,
  },
]

const categories = ["All", "Pizza", "Burgers", "Salads", "Appetizers", "Pasta", "Mexican"]

export function HomeScreen({ user, onMenuItemSelect, onNavigate, cartItemCount }: HomeScreenProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [menuItems, setMenuItems] = useState<IMenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const scrollDirection = useScrollDirection()

  // Fetch menu items on component mount
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        setLoading(true)
        const menus = await userApi.getMenus()
        setMenuItems(menus)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch menus")
      } finally {
        setLoading(false)
      }
    }

    fetchMenus()
  }, [])

  // Get unique categories from menu items
  const categories = ["All", ...Array.from(new Set(menuItems.map((item) => item.category)))]

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === "All" || item.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className={`sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b transition-transform duration-300 ${
          scrollDirection === "down" ? "-translate-y-full md:translate-y-0" : "translate-y-0"
        }`}
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                MideCook
              </h1>
              <p className="text-sm text-muted-foreground">Hello, {user?.name || "Guest"}!</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="outline"
                size="icon"
                className="relative bg-transparent"
                onClick={() => onNavigate("cart")}
              >
                <ShoppingCart className="h-4 w-4" />
                {cartItemCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {cartItemCount}
                  </Badge>
                )}
              </Button>
              <Button variant="outline" size="icon" onClick={() => onNavigate("profile")}>
                <User className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="container mx-auto px-4 mb-8">
        <Card className="relative overflow-hidden border-0 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500">
          <CardContent className="p-0">
            <div className="relative h-48 md:h-64">
              {/* Animated Background */}
              <div className="absolute inset-0">
                <motion.div
                  animate={{
                    backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
                  }}
                  transition={{
                    duration: 20,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "linear",
                  }}
                  className="w-full h-full bg-gradient-to-br from-orange-400/20 to-red-600/20"
                  style={{
                    backgroundImage:
                      "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 0%, transparent 50%)",
                  }}
                />
              </div>

              {/* Content */}
              <div className="relative z-10 flex items-center h-full p-8">
                <div className="flex-1">
                  <motion.h2
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-3xl md:text-4xl font-bold text-white mb-2"
                  >
                    Special Offer!
                  </motion.h2>
                  <motion.p
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="text-lg text-white/90 mb-4"
                  >
                    Get 20% off on your first order
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                  >
                    <Button
                      variant="secondary"
                      className="bg-white text-orange-500 hover:bg-gray-100 font-semibold"
                      onClick={() => onNavigate("cart")}
                    >
                      Order Now
                    </Button>
                  </motion.div>
                </div>

                {/* Animated Food Icon */}
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 4,
                    repeat: Number.POSITIVE_INFINITY,
                    ease: "easeInOut",
                  }}
                  className="hidden md:block text-8xl"
                >
                  🍕
                </motion.div>
              </div>

              {/* Floating particles */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-white/30 rounded-full"
                  animate={{
                    x: [0, Math.random() * 100 - 50],
                    y: [0, Math.random() * 100 - 50],
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 3 + Math.random() * 2,
                    repeat: Number.POSITIVE_INFINITY,
                    delay: Math.random() * 2,
                  }}
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                  }}
                />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Categories - Fix horizontal scroll */}
      <div className="container mx-auto px-4 mb-8">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className={`whitespace-nowrap flex-shrink-0 ${
                selectedCategory === category
                  ? "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  : ""
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Menu Items */}
      <div className="container mx-auto px-4 pb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold">{selectedCategory === "All" ? "All Items" : selectedCategory}</h3>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={`cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 ${
                  !item.isAvailable ? "opacity-60" : ""
                }`}
                onClick={() => item.isAvailable && onMenuItemSelect(item)}
              >
                <div className="relative">
                  <img
                    src={item.imageUrl || "/placeholder.svg"}
                    alt={item.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  {!item.isAvailable && (
                    <div className="absolute inset-0 bg-black/50 rounded-t-lg flex items-center justify-center">
                      <Badge variant="secondary">Out of Stock</Badge>
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    <Badge className="bg-green-500 hover:bg-green-600">
                      <Star className="h-3 w-3 mr-1" />
                      4.5
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-lg">{item.name}</h4>
                    <span className="font-bold text-orange-500">₦{item.price.toLocaleString()}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{item.category}</Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      15-20 min
                    </div>
                  </div>
                </CardContent>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                    onClick={() => item.isAvailable && onMenuItemSelect(item)}
                    disabled={!item.isAvailable}
                  >
                    {item.isAvailable ? "Order Now" : "Out of Stock"}
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No items found matching your search.</p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-background border-t md:hidden transition-transform duration-300 ${
          scrollDirection === "down" ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="flex items-center justify-around py-2">
          <Button variant="ghost" className="flex-col h-auto py-2">
            <div className="w-6 h-6 mb-1 bg-gradient-to-r from-orange-500 to-red-500 rounded" />
            <span className="text-xs">Home</span>
          </Button>
          <Button variant="ghost" className="flex-col h-auto py-2" onClick={() => onNavigate("order-history")}>
            <Clock className="w-6 h-6 mb-1" />
            <span className="text-xs">Orders</span>
          </Button>
          <Button variant="ghost" className="flex-col h-auto py-2 relative" onClick={() => onNavigate("cart")}>
            <ShoppingCart className="w-6 h-6 mb-1" />
            <span className="text-xs">Cart</span>
            {cartItemCount > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                {cartItemCount}
              </Badge>
            )}
          </Button>
          <Button variant="ghost" className="flex-col h-auto py-2" onClick={() => onNavigate("profile")}>
            <User className="w-6 h-6 mb-1" />
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
