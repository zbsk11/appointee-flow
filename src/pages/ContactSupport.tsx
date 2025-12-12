import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { ChevronRight, Upload, X } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const customerTopics = [
  { value: "booking", label: "I booked an appointment with a business on Reservet" },
  { value: "account", label: "I have an issue with my account" },
  { value: "payment", label: "I have a payment or refund question" },
  { value: "other", label: "Other" },
];

const professionalTopics = [
  { value: "business-account", label: "I already have a business account and need support" },
  { value: "joining", label: "I'm interested in joining Reservet as a business" },
  { value: "billing", label: "I have a billing or subscription question" },
  { value: "technical", label: "I'm experiencing technical issues" },
  { value: "other", label: "Other" },
];

const customerReasons = [
  { value: "reschedule", label: "I need to reschedule my appointment" },
  { value: "cancel", label: "I need to cancel my appointment" },
  { value: "no-show", label: "The business didn't show up" },
  { value: "complaint", label: "I have a complaint about the service" },
  { value: "other", label: "Other" },
];

const professionalReasons = [
  { value: "bookings", label: "Issues with bookings or calendar" },
  { value: "payments", label: "Payment processing issues" },
  { value: "account-settings", label: "Account settings or profile" },
  { value: "features", label: "Feature request or question" },
  { value: "technical-bug", label: "Technical bug or error" },
  { value: "other", label: "Other" },
];

export default function ContactSupport() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "customer";
  const isCustomer = type === "customer";

  const [formData, setFormData] = useState({
    topic: "",
    email: "",
    reason: "",
    description: "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const topics = isCustomer ? customerTopics : professionalTopics;
  const reasons = isCustomer ? customerReasons : professionalReasons;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).filter(
        file => file.size <= 10 * 1024 * 1024 // 10MB limit
      );
      setFiles(prev => [...prev, ...newFiles].slice(0, 5)); // Max 5 files
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files).filter(
      file => file.size <= 10 * 1024 * 1024
    );
    setFiles(prev => [...prev, ...droppedFiles].slice(0, 5));
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.topic || !formData.email || !formData.reason || !formData.description) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      // Create support ticket
      const { data: ticket, error: ticketError } = await supabase
        .from('support_tickets')
        .insert({
          user_type: type,
          contact_reason: formData.topic,
          specific_reason: formData.reason,
          email: formData.email,
          description: formData.description,
        })
        .select()
        .single();

      if (ticketError) throw ticketError;

      // Upload files if any
      if (files.length > 0 && ticket) {
        const uploadPromises = files.map(async (file) => {
          const fileName = `${ticket.id}/${Date.now()}-${file.name}`;
          
          // Upload to storage
          const { error: uploadError } = await supabase.storage
            .from('support-attachments')
            .upload(fileName, file);

          if (uploadError) throw uploadError;

          // Create attachment record
          const { error: attachmentError } = await supabase
            .from('support_ticket_attachments')
            .insert({
              ticket_id: ticket.id,
              file_name: file.name,
              file_path: fileName,
              file_size: file.size,
              mime_type: file.type,
            });

          if (attachmentError) throw attachmentError;
        });

        await Promise.all(uploadPromises);
      }

      toast.success("Your support request has been sent! We'll get back to you soon.");
      
      // Reset form
      setFormData({ topic: "", email: "", reason: "", description: "" });
      setFiles([]);
    } catch (error: any) {
      console.error("Error submitting support ticket:", error);
      toast.error("Failed to submit support request. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-20">
        <div className="max-w-3xl mx-auto px-5 md:px-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs md:text-sm text-muted-foreground mb-6 md:mb-8">
            <Link to="/help" className="hover:text-foreground transition-colors">
              Help center
            </Link>
            <ChevronRight className="w-4 h-4" />
            <Link to="/help" className="hover:text-foreground transition-colors">
              Contact us
            </Link>
            <ChevronRight className="w-4 h-4" />
            <span className="text-foreground">Email us</span>
          </div>

          <h1 className="text-2xl md:text-5xl font-bold mb-6 md:mb-12">Email us</h1>

          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            {/* Topic Selection */}
            <div>
              <Label htmlFor="topic" className="text-sm md:text-base font-semibold mb-2 block">
                How can we help? <span className="text-destructive">*</span>
              </Label>
              <Select value={formData.topic} onValueChange={(value) => setFormData({ ...formData, topic: value, reason: "" })}>
                <SelectTrigger className="w-full h-10 md:h-12 text-sm md:text-base flex justify-between items-center">
                  <SelectValue placeholder="Please select" />
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-muted-foreground" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 3a1 1 0 01.707.293l3 3a1 1 0 01-1.414 1.414L10 5.414 7.707 7.707a1 1 0 01-1.414-1.414l3-3A1 1 0 0110 3zm-3.707 9.293a1 1 0 011.414 0L10 14.586l2.293-2.293a1 1 0 011.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </SelectTrigger>
                <SelectContent className="bg-background">
                  {topics.map((topic) => (
                    <SelectItem key={topic.value} value={topic.value}>
                      {topic.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-sm md:text-base font-semibold mb-2 block">
                Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="h-10 md:h-12 text-sm md:text-base"
                placeholder="your.email@example.com"
              />
              <p className="text-xs md:text-sm text-muted-foreground mt-2">
                {isCustomer 
                  ? "If you have a Reservet account, enter the email address you log in with"
                  : "If you have a Reservet business account, enter the email address you log in with"}
              </p>
            </div>

            {/* Reason (shown only when topic is selected) */}
            {formData.topic && (
              <div>
                <Label htmlFor="reason" className="text-sm md:text-base font-semibold mb-2 block">
                  Reason for contacting support <span className="text-destructive">*</span>
                </Label>
                <Select value={formData.reason} onValueChange={(value) => setFormData({ ...formData, reason: value })}>
                  <SelectTrigger className="w-full h-10 md:h-12 text-sm md:text-base">
                    <SelectValue placeholder="Please select" />
                  </SelectTrigger>
                  <SelectContent className="bg-background">
                    {reasons.map((reason) => (
                      <SelectItem key={reason.value} value={reason.value}>
                        {reason.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Description */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="description" className="text-sm md:text-base font-semibold">
                  Describe what you need help with <span className="text-destructive">*</span>
                </Label>
                <span className="text-xs md:text-sm text-muted-foreground">
                  {formData.description.length}/2000
                </span>
              </div>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => {
                  if (e.target.value.length <= 2000) {
                    setFormData({ ...formData, description: e.target.value });
                  }
                }}
                className="min-h-24 md:min-h-32 resize-y text-sm md:text-base"
                placeholder="Please provide as much detail as possible..."
              />
            </div>

            {/* File Upload */}
            <div>
              <Label className="text-sm md:text-base font-semibold mb-3 md:mb-4 block">
                Attach screenshots
              </Label>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-lg p-4 md:p-8 text-center transition-colors ${
                  isDragging ? "border-primary bg-primary/5" : "border-border"
                }`}
              >
                <Upload className="w-8 md:w-12 h-8 md:h-12 mx-auto mb-3 md:mb-4 text-muted-foreground" />
                <p className="text-sm md:text-base font-semibold mb-2">Attach screenshots</p>
                <p className="text-xs md:text-sm text-muted-foreground mb-3 md:mb-4">Drop your files here</p>
                <label htmlFor="file-upload">
                  <Button type="button" variant="outline" onClick={() => document.getElementById("file-upload")?.click()}>
                    Choose a file
                  </Button>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <p className="text-xs md:text-sm text-muted-foreground mt-2">
                File type .jpg, .png • max size 10mb
              </p>

              {/* File Preview */}
              {files.length > 0 && (
                <div className="mt-4 space-y-2">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <span className="text-sm truncate flex-1">{file.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" className="w-full h-10 md:h-12 text-sm md:text-base" size="lg">
              Send email
            </Button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}