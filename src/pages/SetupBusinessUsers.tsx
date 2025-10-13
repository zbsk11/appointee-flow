import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function SetupBusinessUsers() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any>(null);

  const setupUsers = async () => {
    setLoading(true);
    try {
      // Map businesses to new emails
      const emailMappings = [
        { businessId: "f604b839-34af-4d2e-887d-b57b70441fd3", email: "elj061095@gmail.com" }, // Sophia Nguyen Nails
        { businessId: "44887f81-2480-430a-ae65-caad91e96671", email: "rajuncs07456@gmail.com" }, // Alice Taylor Nails
        { businessId: "9351a5a0-a709-4ac4-a758-d1d074016797", email: "zhussaingtaidz12@gmail.com" }, // Mr Z Fades
        { businessId: "c85edb52-e533-49d5-919f-93227f2cc102", email: "vuyoake@gmail.com" }, // Emma Johnson Nails
        { businessId: "6d498b93-850a-416a-b061-5c48098f27c0", email: "zbvisuals1@gmail.com" }, // hairTest
      ];

      const { data, error } = await supabase.functions.invoke("setup-business-users", {
        body: { emailMappings },
      });

      if (error) throw error;

      setResults(data);
      toast.success("Users created successfully!");
    } catch (error: any) {
      console.error("Error setting up users:", error);
      toast.error(error.message || "Failed to create users");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Setup Business Users</h1>
      
      <Card className="p-6 mb-6">
        <p className="mb-4">
          This will create user accounts for your existing businesses with the following email mappings:
        </p>
        <ul className="list-disc list-inside mb-4 space-y-2">
          <li>Sophia Nguyen Nails → elj061095@gmail.com</li>
          <li>Alice Taylor Nails → rajuncs07456@gmail.com</li>
          <li>Mr Z Fades → zhussaingtaidz12@gmail.com</li>
          <li>Emma Johnson Nails → vuyoake@gmail.com</li>
          <li>hairTest → zbvisuals1@gmail.com</li>
        </ul>
        <p className="text-sm text-muted-foreground mb-4">
          Default password: <code className="bg-muted px-2 py-1 rounded">TempPassword123!</code>
        </p>
        <p className="text-sm text-muted-foreground mb-6">
          Users should change their password immediately using the "Forgot Password" feature on the sign-in page.
        </p>
        
        <Button onClick={setupUsers} disabled={loading}>
          {loading ? "Setting up users..." : "Create User Accounts"}
        </Button>
      </Card>

      {results && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Results</h2>
          <div className="space-y-3">
            {results.results?.map((result: any, index: number) => (
              <div
                key={index}
                className={`p-3 rounded ${
                  result.success ? "bg-green-50 dark:bg-green-950" : "bg-red-50 dark:bg-red-950"
                }`}
              >
                <p className="font-medium">{result.email}</p>
                <p className="text-sm">
                  {result.success ? (
                    <>✓ {result.message}</>
                  ) : (
                    <>✗ Error: {result.error}</>
                  )}
                </p>
              </div>
            ))}
          </div>
          {results.defaultPassword && (
            <div className="mt-4 p-4 bg-muted rounded">
              <p className="font-medium">Default Password:</p>
              <code className="text-lg">{results.defaultPassword}</code>
              <p className="text-sm text-muted-foreground mt-2">{results.note}</p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
