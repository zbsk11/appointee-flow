import { TrendingUp, PoundSterling, Percent, CreditCard, Calendar } from "lucide-react";

export const RevenueTrackingPreview = () => {
  const transactions = [
    { date: "10/15/2025", customer: "Emily Martinez", service: "Bob cut", type: "full", amount: "£75.00", status: "succeeded" },
    { date: "10/15/2025", customer: "Sarah Johnson", service: "Hair Color", type: "full", amount: "£85.00", status: "succeeded" },
    { date: "10/14/2025", customer: "Lisa Brown", service: "Manicure", type: "full", amount: "£35.00", status: "succeeded" },
    { date: "10/14/2025", customer: "Anna Smith", service: "Pedicure", type: "deposit", amount: "£48.00", status: "succeeded" },
    { date: "10/13/2025", customer: "Emma Wilson", service: "Facial", type: "full", amount: "£60.00", status: "succeeded" },
    { date: "10/13/2025", customer: "Olivia Davis", service: "Hair Dye", type: "full", amount: "£90.00", status: "succeeded" },
    { date: "10/12/2025", customer: "Sophia Moore", service: "Massage", type: "full", amount: "£70.00", status: "succeeded" },
    { date: "10/11/2025", customer: "Emily Martinez", service: "Layer cut", type: "deposit", amount: "£40.00", status: "succeeded" },
  ];

  const totalRevenue = "£503.00";
  const youReceive = "£503.00";
  const transactionCount = transactions.length;

  return (
    <div className="bg-background p-3 md:p-4 h-full flex flex-col rounded-lg border border-border overflow-auto">
      {/* Metric Cards */}
      <div className="grid grid-cols-3 gap-2 mb-3 flex-shrink-0">
        <div className="bg-green-50 rounded-lg p-2 border border-green-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-base md:text-lg font-bold text-green-600">{totalRevenue}</div>
            <TrendingUp className="h-3 w-3 text-green-600 flex-shrink-0" />
          </div>
          <div className="text-[8px] md:text-[9px] text-green-700">Total Revenue</div>
        </div>
        
        <div className="bg-blue-50 rounded-lg p-2 border border-blue-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-base md:text-lg font-bold text-blue-600">{youReceive}</div>
            <PoundSterling className="h-3 w-3 text-blue-600 flex-shrink-0" />
          </div>
          <div className="text-[8px] md:text-[9px] text-blue-700">You Receive</div>
        </div>
        
        <div className="bg-purple-50 rounded-lg p-2 border border-purple-200">
          <div className="flex items-center justify-between mb-1">
            <div className="text-base md:text-lg font-bold text-purple-600">{transactionCount}</div>
            <Calendar className="h-3 w-3 text-purple-600 flex-shrink-0" />
          </div>
          <div className="text-[8px] md:text-[9px] text-purple-700">Transactions</div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="flex-1 overflow-auto min-h-0">
        <h3 className="text-xs font-semibold mb-2">Transaction History</h3>
        <div className="space-y-1">
          {transactions.map((tx, i) => (
            <div key={i} className="bg-muted/50 rounded p-1.5 text-[8px] md:text-[9px]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold truncate">{tx.customer}</span>
                <span className="text-green-600 font-bold text-[7px] md:text-[8px] flex-shrink-0 ml-1">{tx.status}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span className="truncate">{tx.service} • {tx.type}</span>
                <span className="font-semibold text-foreground flex-shrink-0 ml-1">{tx.amount}</span>
              </div>
              <div className="text-[7px] md:text-[8px] text-muted-foreground mt-0.5">{tx.date}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
