import { Bell, Calendar, Star, Check, CheckCheck, Megaphone, CreditCard, Users, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  getUnreadNotifications,
  getAllNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { formatDistanceToNow, format, isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  metadata?: any;
}

interface NotificationBellProps {
  businessId: string;
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'booking':
    case 'new_booking':
    case 'booking_confirmed':
    case 'booking_cancelled':
    case 'booking_rescheduled':
      return Calendar;
    case 'review':
    case 'new_review':
      return Star;
    case 'payment':
    case 'payment_received':
      return CreditCard;
    case 'announcement':
    case 'shoutout':
      return Megaphone;
    case 'team':
    case 'member':
      return Users;
    case 'settings':
    case 'account':
      return Settings;
    default:
      return Bell;
  }
};

const getNotificationColor = (type: string) => {
  switch (type) {
    case 'booking':
    case 'new_booking':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
    case 'booking_confirmed':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    case 'booking_cancelled':
      return 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20';
    case 'booking_rescheduled':
      return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
    case 'review':
    case 'new_review':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20';
    case 'payment':
    case 'payment_received':
      return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    default:
      return 'bg-primary/10 text-primary border-primary/20';
  }
};

const formatNotificationDate = (dateString: string) => {
  const date = new Date(dateString);
  if (isToday(date)) {
    return formatDistanceToNow(date, { addSuffix: true });
  }
  if (isYesterday(date)) {
    return `Yesterday at ${format(date, 'h:mm a')}`;
  }
  return format(date, 'MMM d, h:mm a');
};

const groupNotificationsByDate = (notifications: Notification[]) => {
  const groups: { [key: string]: Notification[] } = {};
  
  notifications.forEach(notification => {
    const date = new Date(notification.created_at);
    let key: string;
    
    if (isToday(date)) {
      key = 'Today';
    } else if (isYesterday(date)) {
      key = 'Yesterday';
    } else {
      key = format(date, 'EEEE, MMMM d');
    }
    
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(notification);
  });
  
  return groups;
};

export function NotificationBell({ businessId }: NotificationBellProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const loadNotifications = async () => {
    try {
      const [unread, all] = await Promise.all([
        getUnreadNotifications(businessId),
        getAllNotifications(businessId),
      ]);
      
      setUnreadCount(unread.length);
      setNotifications(all);
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  useEffect(() => {
    if (!businessId) return;
    
    loadNotifications();

    // Subscribe to new notifications with unique channel name
    const channelName = `notifications-${businessId}-${Date.now()}`;
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `business_id=eq.${businessId}`,
        },
        (payload) => {
          console.log('New notification received:', payload);
          // Immediately update state with new notification
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'notifications',
          filter: `business_id=eq.${businessId}`,
        },
        (payload) => {
          console.log('Notification updated:', payload);
          const updatedNotification = payload.new as Notification;
          setNotifications(prev => 
            prev.map(n => n.id === updatedNotification.id ? updatedNotification : n)
          );
          // Recalculate unread count
          setNotifications(prev => {
            const unread = prev.filter(n => !n.read).length;
            setUnreadCount(unread);
            return prev;
          });
        }
      )
      .subscribe((status) => {
        console.log('Notification subscription status:', status);
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [businessId]);

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      await markNotificationAsRead(notificationId);
      await loadNotifications();
    } catch (error) {
      console.error("Error marking notification as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setLoading(true);
      await markAllNotificationsAsRead(businessId);
      await loadNotifications();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    } finally {
      setLoading(false);
    }
  };

  const groupedNotifications = groupNotificationsByDate(notifications);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <Badge
                variant="destructive"
                className="relative h-5 w-5 flex items-center justify-center p-0 text-[10px] font-bold"
              >
                {unreadCount > 9 ? "9+" : unreadCount}
              </Badge>
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full sm:max-w-md p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="px-4 py-4 pr-12 border-b bg-gradient-to-r from-primary/5 to-primary/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Bell className="h-5 w-5 text-primary" />
              </div>
              <div>
                <SheetTitle className="text-left">Notifications</SheetTitle>
                {unreadCount > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
            </div>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleMarkAllAsRead}
                disabled={loading}
                className="text-xs h-8 gap-1.5"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Mark all read
              </Button>
            )}
          </div>
        </SheetHeader>

        {/* Notifications List */}
        <ScrollArea className="flex-1">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 px-4">
              <div className="p-4 rounded-full bg-muted/50 mb-4">
                <Bell className="h-10 w-10 text-muted-foreground/40" />
              </div>
              <h3 className="font-medium text-foreground mb-1">All caught up!</h3>
              <p className="text-sm text-muted-foreground text-center">
                You have no notifications at the moment.
                <br />We'll notify you when something new happens.
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {Object.entries(groupedNotifications).map(([dateGroup, groupNotifs]) => (
                <div key={dateGroup}>
                  {/* Date Group Header */}
                  <div className="px-4 py-2 bg-muted/30 sticky top-0 z-10">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {dateGroup}
                    </p>
                  </div>
                  
                  {/* Notifications in this group */}
                  <div className="divide-y divide-border/50">
                    {groupNotifs.map((notification) => {
                      const Icon = getNotificationIcon(notification.type);
                      const colorClass = getNotificationColor(notification.type);
                      
                      return (
                        <div
                          key={notification.id}
                          onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                          className={cn(
                            "px-4 py-3 transition-colors cursor-pointer hover:bg-muted/50",
                            !notification.read && "bg-primary/5"
                          )}
                        >
                          <div className="flex gap-3">
                            {/* Icon */}
                            <div className={cn(
                              "flex-shrink-0 h-9 w-9 flex items-center justify-center rounded-lg border",
                              colorClass
                            )}>
                              <Icon className="h-4 w-4" />
                            </div>
                            
                            {/* Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <h4 className={cn(
                                    "text-sm truncate",
                                    !notification.read ? "font-semibold" : "font-medium"
                                  )}>
                                    {notification.title}
                                  </h4>
                                  {!notification.read && (
                                    <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                                  )}
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                                {notification.message}
                              </p>
                              <p className="text-[11px] text-muted-foreground/70 mt-1.5">
                                {formatNotificationDate(notification.created_at)}
                              </p>
                            </div>

                            {/* Read indicator */}
                            {notification.read && (
                              <div className="flex-shrink-0 self-center">
                                <Check className="h-4 w-4 text-muted-foreground/40" />
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t p-3 bg-muted/20">
            <p className="text-xs text-center text-muted-foreground">
              Showing your latest {notifications.length} notification{notifications.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
