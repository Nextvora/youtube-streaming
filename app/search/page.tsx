'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Search as SearchIcon, Play, Filter } from 'lucide-react'

const SEARCH_RESULTS = [
  {
    id: '1',
    title: 'Building with React 19 - New Features Explained',
    channel: 'Code Masters',
    views: '234K',
    timestamp: '2 days ago',
    thumbnail: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    duration: '18:45',
    description: 'Learn about React 19\'s latest features including new hooks, improved performance, and server components improvements.'
  },
  {
    id: '2',
    title: 'Advanced React Patterns Tutorial',
    channel: 'Dev Academy',
    views: '156K',
    timestamp: '1 week ago',
    thumbnail: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    duration: '42:30',
    description: 'Master advanced React design patterns including compound components, render props, and custom hooks.'
  },
  {
    id: '3',
    title: 'React Performance Optimization Guide',
    channel: 'WebDev Pro',
    views: '89K',
    timestamp: '3 days ago',
    thumbnail: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    duration: '28:15',
    description: 'Optimize your React applications with memoization, code splitting, and lazy loading techniques.'
  },
  {
    id: '4',
    title: 'React + TypeScript Full Course',
    channel: 'Tech Academy',
    views: '512K',
    timestamp: '1 month ago',
    thumbnail: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    duration: '1:45:20',
    description: 'Complete course covering React fundamentals with TypeScript, from basics to advanced concepts.'
  },
  {
    id: '5',
    title: 'React State Management Comparison',
    channel: 'Dev Insights',
    views: '178K',
    timestamp: '5 days ago',
    thumbnail: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    duration: '35:20',
    description: 'Compare Redux, Zustand, Jotai, and other state management solutions for React applications.'
  },
  {
    id: '6',
    title: 'React Router v7 Complete Guide',
    channel: 'Code Masters',
    views: '267K',
    timestamp: '1 week ago',
    thumbnail: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    duration: '41:10',
    description: 'Learn routing in React with the latest React Router v7 features and best practices.'
  }
]

const FILTERS = [
  { label: 'Upload date', options: ['Last hour', 'Last 24 hours', 'Last week', 'Last month'] },
  { label: 'Duration', options: ['Under 4 minutes', '4-20 minutes', '20+ minutes'] },
  { label: 'Type', options: ['Video', 'Channel', 'Playlist'] },
  { label: 'Features', options: ['CC', 'HD', '4K'] }
]

export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const [query, setQuery] = useState(searchParams.q || 'React')
  const [showFilters, setShowFilters] = useState(false)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-lg">▶</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent hidden sm:inline">
              StreamHub
            </span>
          </Link>

          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full px-4 py-2 rounded-full bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <SearchIcon className="absolute right-4 top-2.5 w-5 h-5 text-muted-foreground" />
          </div>

          <Link href="/auth/login">
            <Button variant="ghost" size="sm">
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold mb-2">Search results for "{query}"</h1>
            <p className="text-muted-foreground">{SEARCH_RESULTS.length} results found</p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-primary/10 transition-colors"
          >
            <Filter className="w-5 h-5" />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 p-6 bg-card border border-border rounded-lg">
            {FILTERS.map((filter) => (
              <div key={filter.label}>
                <h4 className="font-semibold text-sm mb-3">{filter.label}</h4>
                <div className="space-y-2">
                  {filter.options.map((option) => (
                    <label key={option} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded border-border bg-input accent-primary"
                      />
                      <span className="text-sm">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results Grid */}
        <div className="space-y-6">
          {SEARCH_RESULTS.map((result) => (
            <Link key={result.id} href={`/watch/${result.id}`}>
              <div className="flex gap-4 p-4 rounded-lg bg-card border border-border hover:border-primary/50 transition-colors cursor-pointer group">
                {/* Thumbnail */}
                <div
                  className="relative overflow-hidden rounded-lg w-56 h-32 bg-gradient-to-br flex-shrink-0 hidden sm:block hover:scale-105 transition-transform duration-300"
                  style={{ backgroundImage: result.thumbnail }}
                >
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <Play className="w-8 h-8 text-white/60 group-hover:text-white/90 transition-all" />
                  </div>
                  <span className="absolute bottom-1 right-1 bg-black/80 px-2 py-1 rounded text-xs font-medium text-white">
                    {result.duration}
                  </span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
                      {result.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {result.channel}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {result.views} views • {result.timestamp}
                    </p>
                  </div>
                  <p className="text-sm text-foreground/70 line-clamp-2 mt-2">
                    {result.description}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Load More */}
        <div className="flex justify-center mt-12">
          <Button
            variant="outline"
            size="lg"
            className="hover:border-primary"
          >
            Load more results
          </Button>
        </div>
      </main>
    </div>
  )
}
