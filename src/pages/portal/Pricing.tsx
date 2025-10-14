import { useState } from "react";
import { Check, Crown, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Pricing() {
  const plans = [
    {
      name: "Free",
      price: "£0",
      period: "/month",
      description: "Perfect for getting started",
      features: [
        "Up to 50 bookings/month",
        "Basic calendar management",
        "Email notifications",
        "1 service provider",
        "Standard support"
      ],
      current: true,
      cta: "Current Plan",
      disabled: true
    },
    {
      name: "Standard",
      price: "£29",
      period: "/month",
      description: "For growing businesses",
      features: [
        "Unlimited bookings",
        "Advanced calendar features",
        "SMS & email notifications",
        "Up to 5 service providers",
        "Priority support",
        "Custom branding",
        "Analytics & reports"
      ],
      popular: true,
      cta: "Upgrade to Standard",
      disabled: false
    },
    {
      name: "Premium",
      price: "£79",
      period: "/month",
      description: "For established businesses",
      features: [
        "Everything in Standard",
        "Unlimited service providers",
        "Create & manage shops",
        "Join multi-provider shops",
        "Advanced shop permissions",
        "Shop branding & images",
        "API access",
        "Dedicated account manager"
      ],
      cta: "Upgrade to Premium",
      disabled: false,
      premium: true
    }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-brand-primary">Subscription Plans</h1>
        <p className="text-muted-foreground">Choose the perfect plan for your business</p>
      </div>

      {/* Premium Shop Feature Alert */}
      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Crown className="w-6 h-6 text-amber-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 mb-1">Premium Plan Required for Shop Features</h3>
              <p className="text-sm text-amber-800">
                To create shops or accept shop invitations, you need to upgrade to a Premium plan. 
                Premium members can collaborate with other providers in multi-tenant locations.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card 
            key={plan.name}
            className={`relative ${
              plan.popular ? 'border-primary shadow-lg scale-105' : 'border-border'
            } ${plan.premium ? 'bg-gradient-to-br from-amber-50 to-orange-50' : 'bg-card'}`}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                Most Popular
              </Badge>
            )}
            {plan.premium && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 hover:bg-amber-700">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
            
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                className="w-full"
                variant={plan.current ? "outline" : "default"}
                disabled={plan.disabled}
              >
                {plan.current && <Check className="w-4 h-4 mr-2" />}
                {plan.cta}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Info */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Need help choosing?
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            All plans include our core booking features. Upgrade anytime to unlock advanced features like shops, 
            multi-provider management, and priority support.
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Note:</strong> Stripe integration for plan upgrades is coming soon. This page shows available plans 
            and their features. Contact support for manual upgrade assistance.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}