import { TrendingUp, PoundSterling, Percent, CreditCard, Calendar } from "lucide-react";

export const RevenueTrackingPreview = () => {
  const transactions = [
    { date: "10/11/2025", customer: "Emily Martinez", service: "Bob cut", type: "deposit", amount: "£10.00", fees: "-£0.10", net: "£9.90", status: "succeeded" },
    { date: "10/10/2025", customer: "Emily Martinez", service: "Hair Dye", type: "full", amount: "£60.00", fees: "-£0.60", net: "£59.40", status: "succeeded" },
  ];

  return (
    <div className="bg-background p-4 h-[500px] flex flex-col rounded-lg border border-border overflow-hidden">
      {/* Metric Cards */}
      <div className="grid grid-cols-5 gap-2 mb-3">
        <div className="bg-green-50 rounded-lg p-2 border border-green-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-lg font-bold text-green-600">£0.00</div>
            <TrendingUp className="h-3 w-3 text-green-600" />
          </div>
          <div className="text-[8px] text-green-700">Total Revenue</div>
        </div>
        
        <div className="bg-blue-50 rounded-lg p-2 border border-blue-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-lg font-bold text-blue-600">£0.00</div>
            <PoundSterling className="h-3 w-3 text-blue-600" />
          </div>
          <div className="text-[8px] text-blue-700">You Receive</div>
        </div>
        
        <div className="bg-orange-50 rounded-lg p-2 border border-orange-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-lg font-bold text-orange-600">£0.00</div>
            <Percent className="h-3 w-3 text-orange-600" />
          </div>
          <div className="text-[8px] text-orange-700">Reservet Fees</div>
        </div>
        
        <div className="bg-pink-50 rounded-lg p-2 border border-pink-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-lg font-bold text-pink-600">£0.00</div>
            <CreditCard className="h-3 w-3 text-pink-600" />
          </div>
          <div className="text-[8px] text-pink-700">Stripe Fees</div>
        </div>
        
        <div className="bg-purple-50 rounded-lg p-2 border border-purple-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-lg font-bold text-purple-600">0</div>
            <Calendar className="h-3 w-3 text-purple-600" />
          </div>
          <div className="text-[8px] text-purple-700">Transactions</div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="flex-1 overflow-hidden">
        <h3 className="text-xs font-semibold mb-2">Transaction History</h3>
        <div className="space-y-1">
          {transactions.map((tx, i) => (
            <div key={i} className="bg-muted/50 rounded p-1.5 text-[8px]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold">{tx.customer}</span>
                <span className="text-green-600 font-bold">{tx.status}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{tx.service} • {tx.type}</span>
                <span className="font-semibold text-foreground">{tx.net}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
