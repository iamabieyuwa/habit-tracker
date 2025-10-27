import { AuthProvider } from '@/context/AuthContext' 
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata = {
  title: 'My Habit Tracker',
  description: 'Track your habits and build your streaks. Made by Abieyuwa.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Toaster
            position="bottom-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#333',
                color: '#fff',
              },
            }}
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  )
}