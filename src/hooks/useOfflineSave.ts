import { useOnlineStatus } from './useOnlineStatus';
import { toast } from 'sonner';

export function useOfflineSave() {
  const isOnline = useOnlineStatus();

  const guardSave = (callback: () => Promise<void> | void): boolean => {
    if (!isOnline) {
      toast.error("You're offline. Changes cannot be saved until you're back online.", {
        duration: 4000,
        icon: '📴'
      });
      return false;
    }
    return true;
  };

  const wrapSave = async <T>(
    callback: () => Promise<T>
  ): Promise<T | null> => {
    if (!isOnline) {
      toast.error("You're offline. Changes cannot be saved until you're back online.", {
        duration: 4000,
        icon: '📴'
      });
      return null;
    }
    return callback();
  };

  return { isOnline, guardSave, wrapSave };
}
