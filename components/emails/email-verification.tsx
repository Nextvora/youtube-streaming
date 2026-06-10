interface EmailVerificationProps {
  userName?: string
  verificationLink: string
  expiryHours?: number
}

export function EmailVerificationEmail({ 
  userName, 
  verificationLink, 
  expiryHours = 24 
}: EmailVerificationProps) {
  return (
    <div className="max-w-[600px] mx-auto bg-white font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accent p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 24 24">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">StreamHub</h1>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Verify Your Email Address
          </h2>
          <p className="text-lg text-gray-600">
            Hi{userName ? ` ${userName}` : ''}, please confirm your email to complete your StreamHub account setup.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-sm">
              <p className="font-medium text-amber-800">Important:</p>
              <p className="text-amber-700 mt-1">
                This verification link will expire in {expiryHours} hours for your security.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center space-y-4">
          <a 
            href={verificationLink}
            className="inline-flex items-center justify-center px-8 py-3 text-base font-medium text-white bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80 rounded-lg transition-colors"
          >
            Verify Email Address
          </a>
          
          <div className="text-sm text-gray-500">
            <p>Or copy and paste this link:</p>
            <p className="font-mono break-all text-xs">{verificationLink}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Why verify your email?</h3>
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Secure Your Account</p>
                <p className="text-sm text-gray-600">Prevent unauthorized access to your account</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Access All Features</p>
                <p className="text-sm text-gray-600">Upload videos, comment, and use all platform features</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Receive Notifications</p>
                <p className="text-sm text-gray-600">Get updates about your videos and channel activity</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600">
            Didn't create this account? 
            <a href="#" className="text-primary hover:underline ml-1">Contact Support</a>
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-8 py-6 rounded-b-lg border-t">
        <div className="text-center text-sm text-gray-500">
          <p>This is an automated message from StreamHub.</p>
          <p className="mt-1">If you didn't request this verification, you can safely ignore this email.</p>
        </div>
      </div>
    </div>
  )
}
