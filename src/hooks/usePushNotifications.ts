import { useState, useEffect, useCallback } from 'react';
import { 
  isPushSupported, 
  isNotificationGranted, 
  requestNotificationPermission,
  subscribeToPush,
  showLocalNotification
} from '@/lib/push-notifications';
import { supabase } from '@/integrations/supabase/client';

interface UsePushNotificationsProps {
  businessId?: string;
  enabled?: boolean;
}

export function usePushNotifications({ businessId, enabled = true }: UsePushNotificationsProps = {}) {
  const [isSupported, setIsSupported] = useState(false);
  const [isGranted, setIsGranted] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);

  useEffect(() => {
    setIsSupported(isPushSupported());
    setIsGranted(isNotificationGranted());
  }, []);

  const requestPermission = useCallback(async () => {
    const permission = await requestNotificationPermission();
    setIsGranted(permission === 'granted');
    
    if (permission === 'granted') {
      const subscription = await subscribeToPush();
      setIsSubscribed(!!subscription);
      return true;
    }
    return false;
  }, []);

  // Subscribe to real-time notifications when businessId is provided
  useEffect(() => {
    if (!businessId || !enabled || !isGranted) return;

    const channel = supabase
      .channel('push-notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `business_id=eq.${businessId}`,
        },
        async (payload) => {
          const notification = payload.new as {
            title: string;
            message: string;
            type: string;
          };

          // Show local notification for new notifications
          await showLocalNotification(notification.title, {
            body: notification.message,
            tag: notification.type,
            data: { type: notification.type }
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId, enabled, isGranted]);

  return {
    isSupported,
    isGranted,
    isSubscribed,
    requestPermission
  };
}
