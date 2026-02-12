import { Link } from '@tanstack/react-router';
import { Package, ShoppingBag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useGetUserOrders } from '@/api/orders';
import { formatPrice, formatDateTime } from '@/lib/format';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { OrderStatus } from '@/backend';

const statusColors: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  pending: 'secondary',
  confirmed: 'default',
  shipped: 'default',
  delivered: 'outline',
  cancelled: 'destructive',
};

export default function OrdersPage() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: orders, isLoading, error } = useGetUserOrders();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <Package className="h-24 w-24 mx-auto text-muted-foreground mb-6" />
        <h2 className="text-3xl font-bold mb-4">View Your Orders</h2>
        <p className="text-muted-foreground mb-8">
          Login to see your order history and track deliveries.
        </p>
        <Button onClick={login} disabled={isLoggingIn} size="lg">
          {isLoggingIn ? 'Logging in...' : 'Login'}
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-12 w-64" />
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-48 w-full" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto">
        <Alert variant="destructive">
          <AlertDescription>
            Failed to load orders. Please try again later.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <ShoppingBag className="h-24 w-24 mx-auto text-muted-foreground mb-6" />
        <h2 className="text-3xl font-bold mb-4">No orders yet</h2>
        <p className="text-muted-foreground mb-8">
          Start shopping to place your first order!
        </p>
        <Button asChild size="lg">
          <Link to="/">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Your Orders</h1>
        <p className="text-muted-foreground">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} total
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id.toString()}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Order #{order.id.toString()}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <Badge variant={statusColors[order.status] || 'default'}>
                  {order.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                {order.lineItems.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.productName} × {item.quantity.toString()}
                    </span>
                    <span className="font-medium">{formatPrice(item.totalPrice)}</span>
                  </div>
                ))}
              </div>

              <Separator />

              <div className="flex justify-between items-center">
                <div className="text-sm">
                  <p className="text-muted-foreground">Delivery to</p>
                  <p className="font-medium">{order.deliveryDetails.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Total</p>
                  <p className="text-xl font-bold text-primary">
                    {formatPrice(order.totalAmount)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

