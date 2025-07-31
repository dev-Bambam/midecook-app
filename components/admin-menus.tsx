"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, Plus, Search, Edit, Trash2, Eye, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { adminApi, uploadImage, type IMenuItem } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"

interface AdminMenusProps {
  onBack: () => void
}

const categories = ["Pizza", "Burgers", "Salads", "Appetizers", "Pasta", "Mexican", "Drinks", "Snacks", "main"]

export function AdminMenus({ onBack }: AdminMenusProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [menuItems, setMenuItems] = useState<IMenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<IMenuItem | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const { toast } = useToast()

  const [newItem, setNewItem] = useState<Partial<IMenuItem>>({
    name: "",
    description: "",
    price: 0,
    category: "",
    imageUrl: "",
    isAvailable: true,
  })

  // Fetch menu items
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        setLoading(true)
        const menus = await adminApi.browseMenus()
        setMenuItems(menus)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch menus")
        toast({
          title: "Error",
          description: "Failed to fetch menu items",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchMenus()
  }, [toast])

  // Handle image selection
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onload = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  // Clear image selection
  const clearImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  const handleAddItem = async () => {
    if (!newItem.name || !newItem.description || !newItem.price || !newItem.category) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    try {
      setUploading(true)
      let imageUrl = newItem.imageUrl || "/placeholder.svg?height=200&width=200"

      // Upload image if selected
      if (imageFile) {
        imageUrl = await uploadImage(imageFile)
      }

      const menuData = {
        name: newItem.name,
        description: newItem.description,
        price: newItem.price,
        category: newItem.category,
        imageUrl,
        isAvailable: newItem.isAvailable ?? true,
      }

      const createdItem = await adminApi.createMenu(menuData)
      setMenuItems((prev) => [...prev, createdItem])

      // Reset form
      setNewItem({
        name: "",
        description: "",
        price: 0,
        category: "",
        imageUrl: "",
        isAvailable: true,
      })
      clearImage()
      setIsAddDialogOpen(false)

      toast({
        title: "Success",
        description: "Menu item created successfully",
      })
    } catch (error) {
      console.error("Failed to create menu item:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create menu item",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleEditItem = async () => {
    if (!editingItem) return

    try {
      setUploading(true)
      let imageUrl = editingItem.imageUrl

      // Upload new image if selected
      if (imageFile) {
        imageUrl = await uploadImage(imageFile)
      }

      const updatedData = { ...editingItem, imageUrl }
      const updatedItem = await adminApi.updateMenu(editingItem.id, updatedData)
      setMenuItems((prev) => prev.map((item) => (item.id === editingItem.id ? updatedItem : item)))

      setEditingItem(null)
      clearImage()

      toast({
        title: "Success",
        description: "Menu item updated successfully",
      })
    } catch (error) {
      console.error("Failed to update menu item:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update menu item",
        variant: "destructive",
      })
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteItem = async (id: string) => {
    try {
      await adminApi.deleteMenu(id)
      setMenuItems((prev) => prev.filter((item) => item.id !== id))
      toast({
        title: "Success",
        description: "Menu item deleted successfully",
      })
    } catch (error) {
      console.error("Failed to delete menu item:", error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete menu item",
        variant: "destructive",
      })
    }
  }

  const toggleAvailability = async (id: string) => {
    const item = menuItems.find((item) => item.id === id)
    if (item) {
      try {
        const updatedItem = await adminApi.updateMenu(id, { isAvailable: !item.isAvailable })
        setMenuItems((prev) => prev.map((item) => (item.id === id ? updatedItem : item)))
        toast({
          title: "Success",
          description: `Menu item ${updatedItem.isAvailable ? "enabled" : "disabled"}`,
        })
      } catch (error) {
        console.error("Failed to update availability:", error)
        toast({
          title: "Error",
          description: "Failed to update availability",
          variant: "destructive",
        })
      }
    }
  }

  // Get unique categories from menu items
  const availableCategories = ["All", ...Array.from(new Set(menuItems.map((item) => item.category)))]

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase())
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
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="font-semibold">Manage Menus</h1>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Menu Item</DialogTitle>
                  <DialogDescription>Create a new menu item for your restaurant.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Image Upload */}
                  <div className="space-y-2">
                    <Label>Image</Label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                      {imagePreview ? (
                        <div className="relative">
                          <img
                            src={imagePreview || "/placeholder.svg"}
                            alt="Preview"
                            className="w-full h-32 object-cover rounded"
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2"
                            onClick={clearImage}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ) : (
                        <div className="text-center">
                          <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                          <p className="text-sm text-gray-500">Click to upload image</p>
                          <Input type="file" accept="image/*" onChange={handleImageSelect} className="mt-2" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input
                      id="name"
                      value={newItem.name}
                      onChange={(e) => setNewItem((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter item name"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={newItem.description}
                      onChange={(e) => setNewItem((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Enter item description"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price (₦) *</Label>
                    <Input
                      id="price"
                      type="number"
                      min="0"
                      value={newItem.price}
                      onChange={(e) => setNewItem((prev) => ({ ...prev, price: Number(e.target.value) }))}
                      placeholder="Enter price"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={newItem.category}
                      onValueChange={(value) => setNewItem((prev) => ({ ...prev, category: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="available"
                      checked={newItem.isAvailable}
                      onCheckedChange={(checked) => setNewItem((prev) => ({ ...prev, isAvailable: checked }))}
                    />
                    <Label htmlFor="available">Available</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={uploading}>
                    Cancel
                  </Button>
                  <Button onClick={handleAddItem} disabled={uploading}>
                    {uploading ? "Creating..." : "Add Item"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search menu items..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  {availableCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className={`${!item.isAvailable ? "opacity-60" : ""}`}>
                <div className="relative">
                  <img
                    src={item.imageUrl || "/placeholder.svg"}
                    alt={item.name}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <div className="absolute top-2 right-2">
                    <Badge variant={item.isAvailable ? "default" : "secondary"}>
                      {item.isAvailable ? "Available" : "Out of Stock"}
                    </Badge>
                  </div>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{item.name}</h3>
                    <span className="font-bold text-orange-500">₦{item.price.toLocaleString()}</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-3 line-clamp-2">{item.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <Badge variant="outline">{item.category}</Badge>
                    <Switch checked={item.isAvailable} onCheckedChange={() => toggleAvailability(item.id)} />
                  </div>
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>{item.name}</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <img
                            src={item.imageUrl || "/placeholder.svg"}
                            alt={item.name}
                            className="w-full h-48 object-cover rounded-lg"
                          />
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Description</p>
                            <p>{item.description}</p>
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <p className="text-sm text-muted-foreground mb-1">Price</p>
                              <p className="font-semibold">₦{item.price.toLocaleString()}</p>
                            </div>
                            <div>
                              <p className="text-sm text-muted-foreground mb-1">Category</p>
                              <p>{item.category}</p>
                            </div>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-transparent"
                          onClick={() => setEditingItem(item)}
                        >
                          <Edit className="h-3 w-3 mr-1" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Edit Menu Item</DialogTitle>
                        </DialogHeader>
                        {editingItem && (
                          <div className="space-y-4">
                            {/* Image Upload for Edit */}
                            <div className="space-y-2">
                              <Label>Image</Label>
                              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                {imagePreview ? (
                                  <div className="relative">
                                    <img
                                      src={imagePreview || "/placeholder.svg"}
                                      alt="Preview"
                                      className="w-full h-32 object-cover rounded"
                                    />
                                    <Button
                                      type="button"
                                      variant="destructive"
                                      size="sm"
                                      className="absolute top-2 right-2"
                                      onClick={clearImage}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <img
                                      src={editingItem.imageUrl || "/placeholder.svg"}
                                      alt="Current"
                                      className="w-full h-32 object-cover rounded"
                                    />
                                    <Input type="file" accept="image/*" onChange={handleImageSelect} />
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label>Name</Label>
                              <Input
                                value={editingItem.name}
                                onChange={(e) =>
                                  setEditingItem((prev) => (prev ? { ...prev, name: e.target.value } : null))
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Description</Label>
                              <Textarea
                                value={editingItem.description}
                                onChange={(e) =>
                                  setEditingItem((prev) => (prev ? { ...prev, description: e.target.value } : null))
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Price (₦)</Label>
                              <Input
                                type="number"
                                min="0"
                                value={editingItem.price}
                                onChange={(e) =>
                                  setEditingItem((prev) => (prev ? { ...prev, price: Number(e.target.value) } : null))
                                }
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>Category</Label>
                              <Select
                                value={editingItem.category}
                                onValueChange={(value) =>
                                  setEditingItem((prev) => (prev ? { ...prev, category: value } : null))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {categories.map((category) => (
                                    <SelectItem key={category} value={category}>
                                      {category}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Switch
                                checked={editingItem.isAvailable}
                                onCheckedChange={(checked) =>
                                  setEditingItem((prev) => (prev ? { ...prev, isAvailable: checked } : null))
                                }
                              />
                              <Label>Available</Label>
                            </div>
                          </div>
                        )}
                        <DialogFooter>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setEditingItem(null)
                              clearImage()
                            }}
                            disabled={uploading}
                          >
                            Cancel
                          </Button>
                          <Button onClick={handleEditItem} disabled={uploading}>
                            {uploading ? "Saving..." : "Save Changes"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>

                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-500 hover:text-red-600 bg-transparent"
                      onClick={() => handleDeleteItem(item.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No menu items found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
