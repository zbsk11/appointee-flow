import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Smartphone, Share, Plus, MoreVertical, Check, ArrowRight, Bell, Calendar, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function Install() {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if already installed
    const standalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsStandalone(standalone);

    // Detect platform
    const userAgent = navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));
    setIsAndroid(/android/.test(userAgent));

    // Listen for beforeinstallprompt event (Android/Chrome)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
  };

  if (isStandalone) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-bold mb-2">You're all set!</h1>
            <p className="text-muted-foreground mb-6">
              You're already using Reservet as an installed app.
            </p>
            <Button onClick={() => navigate('/portal/dashboard')} className="w-full">
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isInstalled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-8 pb-6 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Installation Complete!</h1>
            <p className="text-muted-foreground mb-6">
              Reservet has been added to your home screen. Open it anytime for quick access!
            </p>
            <Button onClick={() => navigate('/portal/dashboard')} className="w-full">
              Continue to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-primary/10">
      <div className="container max-w-lg mx-auto px-4 py-8 lg:py-16">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 rounded-2xl bg-black flex items-center justify-center mx-auto mb-4 shadow-lg">
            <img 
              src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/logo.svg" 
              alt="Reservet" 
              className="w-12 h-12 invert"
            />
          </div>
          <h1 className="text-3xl font-bold mb-2">Install Reservet</h1>
          <p className="text-muted-foreground">
            Get the full app experience on your device
          </p>
        </div>

        {/* Benefits */}
        <Card className="mb-6">
          <CardContent className="pt-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-blue-500/10">
                <Zap className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h3 className="font-semibold">Lightning Fast</h3>
                <p className="text-sm text-muted-foreground">
                  Opens instantly like a native app
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-purple-500/10">
                <Bell className="w-5 h-5 text-purple-500" />
              </div>
              <div>
                <h3 className="font-semibold">Stay Notified</h3>
                <p className="text-sm text-muted-foreground">
                  Get alerts for new bookings and reviews
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-emerald-500/10">
                <Calendar className="w-5 h-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="font-semibold">Quick Access</h3>
                <p className="text-sm text-muted-foreground">
                  Manage your calendar right from your home screen
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Install Instructions */}
        <Card>
          <CardContent className="pt-6">
            {deferredPrompt ? (
              /* Android/Chrome - can trigger install directly */
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Tap the button below to install
                </p>
                <Button onClick={handleInstallClick} size="lg" className="w-full gap-2">
                  <Download className="w-5 h-5" />
                  Install App
                </Button>
              </div>
            ) : isIOS ? (
              /* iOS Instructions */
              <div className="space-y-4">
                <h3 className="font-semibold text-center mb-4">Install on iPhone/iPad</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap the <Share className="w-4 h-4 inline mx-1 text-blue-500" /> Share button in Safari
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      2
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Scroll down and tap <span className="font-medium">"Add to Home Screen"</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      3
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap <span className="font-medium">"Add"</span> in the top right
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : isAndroid ? (
              /* Android fallback if beforeinstallprompt didn't fire */
              <div className="space-y-4">
                <h3 className="font-semibold text-center mb-4">Install on Android</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap the <MoreVertical className="w-4 h-4 inline mx-1" /> menu button
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      2
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Tap <span className="font-medium">"Install app"</span> or <span className="font-medium">"Add to Home screen"</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      3
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Confirm by tapping <span className="font-medium">"Install"</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              /* Desktop / Other */
              <div className="space-y-4">
                <h3 className="font-semibold text-center mb-4">Install on Desktop</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      1
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Look for the install icon <Plus className="w-4 h-4 inline mx-1" /> in your browser's address bar
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold">
                      2
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">
                        Click <span className="font-medium">"Install"</span> when prompted
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Skip option */}
        <div className="text-center mt-6">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            Maybe later
          </Button>
        </div>
      </div>
    </div>
  );
}
