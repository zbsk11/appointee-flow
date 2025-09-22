import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Mail, Phone, User, Check } from 'lucide-react';

interface BookingCustomerProps {
  bookingData: any;
  onUpdateCustomer: (customer: { name: string; email: string; phone: string }) => void;
  onEmailVerified: () => void;
}

export const BookingCustomer = ({ 
  bookingData, 
  onUpdateCustomer, 
  onEmailVerified 
}: BookingCustomerProps) => {
  const [verificationCode, setVerificationCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [sendingCode, setSendingCode] = useState(false);

  // Generate a random 4-digit code (in real app, this would be sent via email)
  const [generatedCode] = useState(() => 
    Math.floor(1000 + Math.random() * 9000).toString()
  );

  const handleInputChange = (field: string, value: string) => {
    onUpdateCustomer({
      ...bookingData.customerDetails,
      [field]: value,
    });
  };

  const sendVerificationCode = async () => {
    if (!bookingData.customerDetails.email) return;
    
    setSendingCode(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setCodeSent(true);
    setSendingCode(false);
    
    // In a real app, you would send the email here
    console.log(`Verification code sent to ${bookingData.customerDetails.email}: ${generatedCode}`);
    alert(`Demo: Your verification code is ${generatedCode}`);
  };

  const verifyCode = async () => {
    setVerifying(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    if (verificationCode === generatedCode) {
      onEmailVerified();
    } else {
      alert('Invalid verification code. Please try again.');
    }
    
    setVerifying(false);
  };

  const isFormComplete = 
    bookingData.customerDetails.name.trim() !== '' &&
    bookingData.customerDetails.email.trim() !== '' &&
    bookingData.customerDetails.phone.trim() !== '';

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Your details</h2>
      
      <div className="space-y-6">
        {/* Customer Details Form */}
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              Full Name
            </Label>
            <Input
              id="name"
              type="text"
              value={bookingData.customerDetails.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter your full name"
              className="glass-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              value={bookingData.customerDetails.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="Enter your email address"
              className="glass-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              Phone Number
            </Label>
            <Input
              id="phone"
              type="tel"
              value={bookingData.customerDetails.phone}
              onChange={(e) => handleInputChange('phone', e.target.value)}
              placeholder="Enter your phone number"
              className="glass-input"
            />
          </div>
        </div>

        {/* Email Verification */}
        {isFormComplete && !bookingData.emailVerified && (
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-lg font-semibold">Email Verification</h3>
            <p className="text-sm text-muted-foreground">
              We'll send a 4-digit verification code to {bookingData.customerDetails.email}
            </p>
            
            {!codeSent ? (
              <Button
                onClick={sendVerificationCode}
                disabled={sendingCode}
                className="w-full"
              >
                {sendingCode ? 'Sending Code...' : 'Send Verification Code'}
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verification">Verification Code</Label>
                  <div className="flex gap-2">
                    <Input
                      id="verification"
                      type="text"
                      maxLength={4}
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="Enter 4-digit code"
                      className="glass-input text-center text-lg tracking-widest"
                    />
                    <Button
                      onClick={verifyCode}
                      disabled={verificationCode.length !== 4 || verifying}
                    >
                      {verifying ? 'Verifying...' : 'Verify'}
                    </Button>
                  </div>
                </div>
                
                <Button
                  variant="outline"
                  onClick={sendVerificationCode}
                  disabled={sendingCode}
                  className="w-full"
                >
                  Resend Code
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Verification Success */}
        {bookingData.emailVerified && (
          <div className="glass-card p-6 border-primary/20 bg-primary/5">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <Check className="h-4 w-4 text-primary-foreground" />
              </div>
              <div>
                <p className="font-medium text-primary">Email Verified</p>
                <p className="text-sm text-muted-foreground">
                  You can now complete your booking
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Terms and Conditions */}
        <div className="text-sm text-muted-foreground glass-card p-4">
          <p className="mb-2">By proceeding with this booking, you agree to:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Our cancellation policy</li>
            <li>Terms and conditions</li>
            <li>Privacy policy</li>
          </ul>
        </div>
      </div>
    </div>
  );
};