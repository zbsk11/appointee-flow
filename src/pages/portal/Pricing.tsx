import { useState } from "react";
import { DollarSign, TrendingUp, Clock, Calendar, Percent } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Pricing() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-brand-primary">Smart Pricing</h1>
        <p className="text-muted-foreground">Dynamic pricing rules to optimize your revenue</p>
      </div>

      {/* Coming Soon Card */}
      <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="p-12 text-center">
          <div className="w-20 h-20 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
            <TrendingUp className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold text-card-foreground mb-3">
            Smart Pricing Coming Soon
          </h2>
          
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            We're developing intelligent pricing features to help you maximize revenue with dynamic 
            pricing based on demand, time slots, and market conditions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                <Clock className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-1">Peak Hour Pricing</h3>
              <p className="text-sm text-muted-foreground">
                Automatic price adjustments for high-demand time slots
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 bg-green-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-1">Seasonal Rates</h3>
              <p className="text-sm text-muted-foreground">
                Set different prices for holidays and special periods
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-12 h-12 mx-auto mb-3 bg-purple-100 rounded-full flex items-center justify-center">
                <Percent className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-1">Demand-Based</h3>
              <p className="text-sm text-muted-foreground">
                Prices that adapt based on booking demand patterns
              </p>
            </div>
          </div>

          <Badge variant="outline" className="mb-4">
            Advanced Plan Feature
          </Badge>
          
          <div className="flex justify-center space-x-4">
            <Button disabled>
              Notify When Available
            </Button>
            <Button variant="outline" disabled>
              Learn More
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Current Pricing Overview */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <DollarSign className="w-5 h-5" />
            <span>Current Pricing</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">
            Currently using fixed pricing for all services. Smart pricing will allow you to:
          </p>
          
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Increase revenue during peak hours</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Offer discounts during slower periods</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Automatically adjust based on demand</span>
            </li>
            <li className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Set premium rates for holidays</span>
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Feature Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-card-border shadow-sm opacity-50">
          <CardHeader>
            <CardTitle className="text-lg">Time-Based Rules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded">
                <span className="text-sm">Monday 9:00 AM - 5:00 PM</span>
                <Badge variant="outline">Standard Rate</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                <span className="text-sm">Friday 6:00 PM - 9:00 PM</span>
                <Badge variant="outline">+20% Peak</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                <span className="text-sm">Weekend Mornings</span>
                <Badge variant="outline">+15% Premium</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm opacity-50">
          <CardHeader>
            <CardTitle className="text-lg">Seasonal Pricing</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/50 rounded">
                <span className="text-sm">Regular Days</span>
                <Badge variant="outline">Base Price</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-red-50 rounded">
                <span className="text-sm">Valentine's Day</span>
                <Badge variant="outline">+30% Holiday</Badge>
              </div>
              <div className="flex justify-between items-center p-3 bg-orange-50 rounded">
                <span className="text-sm">Summer Season</span>
                <Badge variant="outline">+10% Seasonal</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}