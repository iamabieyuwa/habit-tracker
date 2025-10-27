"use client"

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../context/AuthContext' // Adjust path
import Link from 'next/link'

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-950">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <main className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-950 text-white overflow-hidden">
        
        <div className="absolute inset-0 -z-10 h-full w-full bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]"></div>

        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          
          <h1 className="text-5xl sm:text-7xl md:text-8xl font-black mb-6">
            <span className="
              text-transparent bg-clip-text 
              bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 
              animate-gradient-flow
              "
              style={{ backgroundSize: '200% 200%' }} 
            >
              Be 1% Less Mediocre.
            </span>
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-gray-400 max-w-2xl mb-12">
            Let's be real, you're not going to "crush it." But you could... you know... *gently tap* it. This app helps you do that. Maybe.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-5">
            <Link 
              href="/signup"
              className="
                bg-white text-gray-900 
                font-bold text-lg py-4 px-10 rounded-full 
                shadow-lg shadow-white/10
                hover:scale-105 hover:shadow-white/20
                transition-all duration-300
              "
            >
              Fine, I'll Try It
            </Link>
            <Link 
              href="/login"
              className="
                bg-gray-800/50 backdrop-blur-sm border border-gray-700 
                text-gray-300 font-bold text-lg py-4 px-10 rounded-full 
                hover:bg-gray-700/70 hover:text-white
                transition-all duration-300
              "
            >
              I'm Back for More
            </Link>
          </div>
        </div>
        
        <footer className="absolute bottom-6 text-gray-600 text-sm">
          Built by Abieyuwa. (Blame him if it works.)
        </footer>
      </main>
    )
  }

  return null; 
}