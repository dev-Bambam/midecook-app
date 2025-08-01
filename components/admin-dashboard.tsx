"use client"

import { motion } from "framer-motion"
import { Users, ShoppingBag, DollarSign, MenuIcon, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ThemeToggle } from "@/components/theme-toggle"
import type { Screen } from "@/app/page"

interface AdminDashboardProps {
  onNavigate: (screen: Screen) => void
  onLogout: () => void
}

export function AdminDashboard({ onNavigate, onLogout }: AdminDashboardProps) {
  const stats = [
    {
      title: "Total Orders",
      value: "156",
      icon: ShoppingBag,
      color: "text-blue-500",
      bgColor: "bg-blue-50 dark:bg-blue-950",
    },
    {
      title: "Total Revenue",
      value: "₦450,000",
      icon: DollarSign,
      color: "text-green-500",
      bgColor: "bg-green-50 dark:bg-green-950",
    },
    {
      title: "Active Customers",
      value: "89",
      icon: Users,
      color: "text-purple-500",
      bgColor: "bg-purple-50 dark:bg-purple-950",
    },
    {
      title: "Menu Items",
      value: "24",
      icon: MenuIcon,
      color: "text-orange-500",
      bgColor: "bg-orange-50 dark:bg-orange-950",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">
                MideCook Dashboard
              </h1>
              <p className="text-sm text-muted-foreground">Dashboard Overview</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button variant="outline" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                      <p className="text-2xl font-bold">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                className="h-20 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700"
                onClick={() => onNavigate("admin-orders")}
              >
                <div className="text-center">
                  <ShoppingBag className="h-6 w-6 mx-auto mb-2" />
                  <span>Manage Orders</span>
                </div>
              </Button>
              <Button
                className="h-20 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"
                onClick={() => onNavigate("admin-menus")}
              >
                <div className="text-center">
                  <MenuIcon className="h-6 w-6 mx-auto mb-2" />
                  <span>Manage Menus</span>
                </div>
              </Button>
              <Button
                className="h-20 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                onClick={() => onNavigate("admin-customers")}
              >
                <div className="text-center">
                  <Users className="h-6 w-6 mx-auto mb-2" />
                  <span>View Customers</span>
                </div>
              </Button>
              <Button
                className="h-20 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                onClick={() => onNavigate("admin-payments")}
              >
                <div className="text-center">
                  <DollarSign className="h-6 w-6 mx-auto mb-2" />
                  <span>Manage Payments</span>
                </div>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { action: "New order placed", time: "2 minutes ago", type: "order" },
                { action: "Menu item updated", time: "15 minutes ago", type: "menu" },
                { action: "Customer registered", time: "1 hour ago", type: "customer" },
                { action: "Payment received", time: "2 hours ago", type: "payment" },
              ].map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        activity.type === "order"
                          ? "bg-blue-500"
                          : activity.type === "menu"
                            ? "bg-green-500"
                            : activity.type === "customer"
                              ? "bg-purple-500"
                              : "bg-orange-500"
                      }`}
                    />
                    <span className="font-medium">{activity.action}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
