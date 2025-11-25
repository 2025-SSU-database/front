import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Generates a consistent gradient based on a string (e.g., user name or ID)
export function getGradient(str: string = '') {
  const gradients = [
    'bg-gradient-to-br from-pink-400 to-red-600',
    'bg-gradient-to-br from-purple-400 to-indigo-600',
    'bg-gradient-to-br from-green-400 to-emerald-600',
    'bg-gradient-to-br from-yellow-400 to-orange-600',
    'bg-gradient-to-br from-blue-400 to-cyan-600',
    'bg-gradient-to-br from-teal-400 to-lime-600',
    'bg-gradient-to-br from-fuchsia-400 to-pink-600',
    'bg-gradient-to-br from-rose-400 to-red-600',
  ]

  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }

  const index = Math.abs(hash % gradients.length)
  return gradients[index]
}
