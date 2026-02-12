import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useActor } from '@/hooks/useActor';
import { useInternetIdentity } from '@/hooks/useInternetIdentity';
import { Order, OrderLineItem, DeliveryDetails, OrderId } from '@/backend';

export function usePlaceOrder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      lineItems,
      deliveryDetails,
    }: {
      lineItems: OrderLineItem[];
      deliveryDetails: DeliveryDetails;
    }): Promise<OrderId> => {
      if (!actor) throw new Error('Actor not available');
      return actor.placeOrder(lineItems, deliveryDetails);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useGetUserOrders() {
  const { actor, isFetching: actorFetching } = useActor();
  const { identity } = useInternetIdentity();

  return useQuery<Order[]>({
    queryKey: ['orders', identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return [];
      return actor.getUserOrders(identity.getPrincipal());
    },
    enabled: !!actor && !actorFetching && !!identity,
  });
}

export function useGetOrder(orderId: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Order>({
    queryKey: ['order', orderId],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getOrder(BigInt(orderId));
    },
    enabled: !!actor && !actorFetching && !!orderId,
  });
}

