"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Clock, CheckCircle, XCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Order } from "@/app/page";

interface OrderHistoryScreenProps {
   orders: Order[];
   onBack: () => void;
}

const getStatusIcon = (status: Order["status"]) => {
   switch (status) {
      case "pending":
         return <Clock className="h-4 w-4" />;
      case "confirmed":
         return <Package className="h-4 w-4" />;
      case "delivered":
         return <CheckCircle className="h-4 w-4" />;
      case "cancelled":
         return <XCircle className="h-4 w-4" />;
      default:
         return <Clock className="h-4 w-4" />;
   }
};

const getStatusColor = (status: Order["status"]) => {
   switch (status) {
      case "pending":
         return "bg-yellow-500";
      case "confirmed":
         return "bg-blue-500";
      case "delivered":
         return "bg-green-500";
      case "cancelled":
         return "bg-red-500";
      default:
         return "bg-gray-500";
   }
};

export function OrderHistoryScreen({ orders, onBack }: OrderHistoryScreenProps) {
   if (orders.length === 0) {
      return (
         <div className="min-h-screen bg-background">
            <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
               <div className="container mx-auto px-4 py-4">
                  <div className="flex items-center justify-between">
                     <Button variant="ghost" size="icon" onClick={onBack}>
                        <ArrowLeft className="h-4 w-4" />
                     </Button>
                     <h1 className="font-semibold">Order History</h1>
                     <div className="w-10" />
                  </div>
               </div>
            </header>

            <div className="container mx-auto px-4 py-12 text-center">
               <div className="max-w-md mx-auto">
                  <Package className="h-24 w-24 mx-auto text-muted-foreground mb-6" />
                  <h2 className="text-2xl font-bold mb-4">No orders yet</h2>
                  <p className="text-muted-foreground mb-8">
                     You haven't placed any orders yet. Start exploring our delicious menu!
                  </p>
                  <Button
                     onClick={onBack}
                     className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  >
                     Browse Menu
                  </Button>
               </div>
            </div>
         </div>
      );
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
                  <h1 className="font-semibold">Order History</h1>
                  <div className="w-10" />
               </div>
            </div>
         </header>

         <div className="container mx-auto px-4 pb-8">
            <div className="space-y-4">
               {orders.map((order, index) => (
                  <motion.div
                     key={order.id}
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: index * 0.1 }}
                  >
                     <Card>
                        <CardContent className="p-4">
                           <div className="flex items-start justify-between mb-4">
                              <div>
                                 <h3 className="font-semibold">Order #{order.id}</h3>
                                 <p className="text-sm text-muted-foreground">
                                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                                       year: "numeric",
                                       month: "long",
                                       day: "numeric",
                                       hour: "2-digit",
                                       minute: "2-digit",
                                    })}
                                 </p>
                              </div>
                              <Badge
                                 className={`${getStatusColor(order.status)} hover:${getStatusColor(
                                    order.status
                                 )}`}
                              >
                                 {getStatusIcon(order.status)}
                                 <span className="ml-1 capitalize">{order.status}</span>
                              </Badge>
                           </div>

                           <div className="space-y-2 mb-4">
                              {order.items?.items?.map((item, itemIndex) => (
                                 <div key={itemIndex} className="flex justify-between text-sm">
                                    <span>
                                       Item {itemIndex + 1} x{item.quantity}
                                    </span>
                                    <span>₦{(item.price * item.quantity).toLocaleString()}</span>
                                 </div>
                              ))}
                           </div>

                           <div className="flex items-center justify-between pt-3 border-t">
                              <div>
                                 <p className="text-sm text-muted-foreground">Total Amount</p>
                                 <p className="font-semibold text-orange-500">
                                    ₦{order.totalPrice.toLocaleString()}
                                 </p>
                              </div>
                              <div className="text-right">
                                 <p className="text-sm text-muted-foreground">Delivery Address</p>
                                 <p className="text-sm">
                                    {order.deliveryAddress.street}, {order.deliveryAddress.city}
                                 </p>
                              </div>
                           </div>

                           <div className="flex gap-2 mt-4">
                              <Button variant="outline" size="sm" className="flex-1 bg-transparent">
                                 View Details
                              </Button>
                              {order.status === "delivered" && (
                                 <Button
                                    variant="outline"
                                    size="sm"
                                    className="flex-1 bg-transparent"
                                 >
                                    Reorder
                                 </Button>
                              )}
                           </div>
                        </CardContent>
                     </Card>
                  </motion.div>
               ))}
            </div>
         </div>
      </div>
   );
}
