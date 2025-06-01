import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleSocialLogin = (provider: string) => {
    setIsLoading(provider);
    window.location.href = `/auth/${provider}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Welcome to Gratitude Journal
          </CardTitle>
          <CardDescription>
            Choose your preferred way to sign in and start your journey of daily gratitude
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button
            onClick={() => handleSocialLogin('google')}
            disabled={isLoading !== null}
            className="w-full h-12 bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-3"
            variant="outline"
          >
            {isLoading === 'google' ? (
              <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </Button>

          <Button
            onClick={() => handleSocialLogin('facebook')}
            disabled={isLoading !== null}
            className="w-full h-12 bg-[#1877F2] hover:bg-[#166FE5] text-white flex items-center justify-center gap-3"
          >
            {isLoading === 'facebook' ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            )}
            Continue with Facebook
          </Button>

          <Button
            onClick={() => handleSocialLogin('twitter')}
            disabled={isLoading !== null}
            className="w-full h-12 bg-black hover:bg-gray-800 text-white flex items-center justify-center gap-3"
          >
            {isLoading === 'twitter' ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
              </svg>
            )}
            Continue with Twitter
          </Button>

          <Button
            onClick={() => handleSocialLogin('apple')}
            disabled={isLoading !== null}
            className="w-full h-12 bg-black hover:bg-gray-800 text-white flex items-center justify-center gap-3"
          >
            {isLoading === 'apple' ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12.017 5.004c1.167-.005 2.238-.668 2.984-1.668.678-.912.939-2.134.674-3.336-1.186.07-2.613.792-3.358 1.8-.662.898-.875 2.085-.3 3.204zm.984 1.823c-1.798-.09-3.476 1.016-4.364 1.016-.888 0-2.266-.973-3.735-.946-1.92.027-3.692 1.116-4.679 2.838-1.998 3.464-.512 8.606 1.435 11.424.953 1.378 2.09 2.93 3.584 2.875 1.467-.058 2.024-.948 3.798-.948 1.774 0 2.276.948 3.825.92 1.576-.03 2.52-1.398 3.463-2.784 1.089-1.6 1.537-3.153 1.564-3.234-.034-.015-3.003-1.152-3.03-4.567-.026-2.854 2.334-4.221 2.44-4.293-1.33-1.946-3.402-2.177-4.139-2.224l-.162-.077z"/>
              </svg>
            )}
            Continue with Apple
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Secure authentication</span>
            </div>
          </div>

          <p className="text-center text-sm text-gray-600">
            By continuing, you agree to our Terms of Service and Privacy Policy.
            Your data is encrypted and secure.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}