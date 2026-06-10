interface PasswordResetProps {
  userName?: string
  resetLink: string
  expiryHours?: number
}

export function PasswordResetEmail({ 
  userName, 
  resetLink, 
  expiryHours = 1 
}: PasswordResetProps) {
  return (
    <div className="max-w-[600px] mx-auto bg-white font-sans">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-accent p-6 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white fill-current" viewBox="0 0 24 24">
              <path d="M12 17a2 2 0 00.01 0 2 2 0 001.73-1l3.5-6a2 2 0 00-3.46-2l-.87.5V5a2 2 0 00-4 0v3.5l-.87-.5a2 2 0 00-3.46 2l3.5 6A2 2 0 0012 17z"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-white">StreamHub</h1>
        </div>
      </div>

      {/* Body */}
      <div className="p-8 space-y-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-red-50 to-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Reset Your Password
          </h2>
          <p className="text-lg text-gray-600">
            Hi{userName ? ` ${userName}` : ''}, we received a request to reset your StreamHub password.
          </p>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div className="text-sm">
              <p className="font-medium text-red-800">Security Notice:</p>
              <p className="text-red-700 mt-1">
                This password reset link will expire in {expiryHours} hour{expiryHours > 1 ? 's' : ''} for your security.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center space-y-4">
          <a 
            href={resetLink}
            className="inline-flex items-center justify-center px-8 py-3 text-base font-medium text-white bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 rounded-lg transition-colors"
          >
            Reset Password
          </a>
          
          <div className="text-sm text-gray-500">
            <p>Or copy and paste this link:</p>
            <p className="font-mono break-all text-xs">{resetLink}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Important Security Information:</h3>
          <div className="grid gap-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Secure Your New Password</p>
                <p className="text-sm text-gray-600">Use a unique password with at least 8 characters, numbers, and symbols</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Verify Your Identity</p>
                <p className="text-sm text-gray-600">Only use this link if you requested the password reset</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mt-0.5">
                <svg className="w-3 h-3 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                  <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                </svg>
              </div>
              <div>
                <p className="font-medium text-gray-900">Account Safety</p>
                <p className="text-sm text-gray-600">Contact support if you didn't request this reset</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <p className="text-sm text-gray-600">
            Didn't request this password reset? 
            <a href="#" className="text-primary hover:underline ml-1">Secure Your Account</a>
          </p>
          <p className="text-xs text-gray-500 mt-2">
            Your account is still secure - you can safely ignore this email if you didn't make the request.
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-8 py-6 rounded-b-lg border-t">
        <div className="text-center text-sm text-gray-500">
          <p>This is an automated security message from StreamHub.</p>
          <p className="mt-1">
            Need help? 
            <a href="#" className="text-primary hover:underline ml-1">Contact Support</a>
          </p>
        </div>
      </div>
    </div>
  )
}
