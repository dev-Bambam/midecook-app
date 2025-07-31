"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, User, Mail, Phone, MapPin, Edit, LogOut, Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "next-themes"
import type { User as UserType } from "@/app/page"
import { userApi, adminApi } from "@/lib/api"

interface ProfileScreenProps {
  user: UserType | null
  onUpdateUser: (user: UserType) => void
  onLogout: () => void
  onBack: () => void
}

export function ProfileScreen({ user, onUpdateUser, onLogout, onBack }: ProfileScreenProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedUser, setEditedUser] = useState(user)
  const { theme, setTheme } = useTheme()

  const handleSave = () => {
    if (editedUser) {
      onUpdateUser(editedUser)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditedUser(user)
    setIsEditing(false)
  }

  const handleLogout = () => {
    if (user?.role === "admin") {
      adminApi.logout()
    } else {
      userApi.logout()
    }
    onLogout()
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>User not found</p>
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
            <h1 className="font-semibold">Profile</h1>
            <Button variant="ghost" size="icon" onClick={() => setIsEditing(!isEditing)}>
              <Edit className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 pb-8">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-8"
        >
          <div className="w-24 h-24 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-12 w-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold">{user.name}</h2>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 text-sm mt-2">
            {user.role === "admin" ? "Administrator" : "Customer"}
          </div>
        </motion.div>

        {/* Personal Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              {isEditing ? (
                <Input
                  id="name"
                  value={editedUser?.name || ""}
                  onChange={(e) => setEditedUser((prev) => (prev ? { ...prev, name: e.target.value } : null))}
                />
              ) : (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{user.name}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              {isEditing ? (
                <Input
                  id="email"
                  type="email"
                  value={editedUser?.email || ""}
                  onChange={(e) => setEditedUser((prev) => (prev ? { ...prev, email: e.target.value } : null))}
                />
              ) : (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{user.email}</span>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              {isEditing ? (
                <Input
                  id="phone"
                  value={editedUser?.phone || ""}
                  onChange={(e) => setEditedUser((prev) => (prev ? { ...prev, phone: e.target.value } : null))}
                />
              ) : (
                <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>{user.phone || "Not provided"}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Address Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Address Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="street">Street Address</Label>
              {isEditing ? (
                <Input
                  id="street"
                  value={editedUser?.address?.street || ""}
                  onChange={(e) =>
                    setEditedUser((prev) =>
                      prev
                        ? {
                            ...prev,
                            address: { ...prev.address, street: e.target.value },
                          }
                        : null,
                    )
                  }
                />
              ) : (
                <div className="p-3 bg-muted rounded-lg">
                  <span>{user.address?.street || "Not provided"}</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                {isEditing ? (
                  <Input
                    id="city"
                    value={editedUser?.address?.city || ""}
                    onChange={(e) =>
                      setEditedUser((prev) =>
                        prev
                          ? {
                              ...prev,
                              address: { ...prev.address, city: e.target.value },
                            }
                          : null,
                      )
                    }
                  />
                ) : (
                  <div className="p-3 bg-muted rounded-lg">
                    <span>{user.address?.city || "Not provided"}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="state">State</Label>
                {isEditing ? (
                  <Input
                    id="state"
                    value={editedUser?.address?.state || ""}
                    onChange={(e) =>
                      setEditedUser((prev) =>
                        prev
                          ? {
                              ...prev,
                              address: { ...prev.address, state: e.target.value },
                            }
                          : null,
                      )
                    }
                  />
                ) : (
                  <div className="p-3 bg-muted rounded-lg">
                    <span>{user.address?.state || "Not provided"}</span>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Settings */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                <span>Dark Mode</span>
              </div>
              <Switch checked={theme === "dark"} onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")} />
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        {isEditing ? (
          <div className="flex gap-4">
            <Button variant="outline" className="flex-1 bg-transparent" onClick={handleCancel}>
              Cancel
            </Button>
            <Button
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </div>
        ) : (
          <Button variant="destructive" className="w-full" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        )}
      </div>
    </div>
  )
}
