'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Bell, Share2, Mail, Play, UserPlus } from 'lucide-react'

const CHANNEL_DATA = {
  username: 'codemasters',
  displayName: 'Code Masters',
  avatar: '👨‍💻',
  banner: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  bio: 'Teaching web development, React, TypeScript & modern JavaScript. Join our community!',
  subscribers: '245K',
  totalViews: '2.5M',
  verified: true,
  joinDate: 'Jan 2023',
  subscribed: false
}

const CHANNEL_VIDEOS = [
  {
    id: '1',
    title: 'Building with React 19 - New Features Explained',
    views: '234K',
    timestamp: '2 days ago',
    thumbnail: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    duration: '18:45'
  },
  {
    id: '2',
    title: 'Advanced TypeScript Patterns in Production',
    views: '178K',
    timestamp: '1 week ago',
    thumbnail: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    duration: '16:20'
  },
  {
    id: '3',
    title: 'State Management in React - Complete Guide',
    views: '456K',
    timestamp: '2 weeks ago',
    thumbnail: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    duration: '28:45'
  },
  {
    id: '4',
    title: 'Next.js 16 New Features Tutorial',
    views: '312K',
    timestamp: '3 weeks ago',
    thumbnail: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    duration: '22:15'
  },
  {
    id: '5',
    title: 'CSS Grid & Flexbox Mastery',
    views: '567K',
    timestamp: '1 month ago',
    thumbnail: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    duration: '35:50'
  },
  {
    id: '6',
    title: 'JavaScript Async/Await Deep Dive',
    views: '423K',
    timestamp: '1 month ago',
    thumbnail: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    duration: '19:30'
  }
]

const TABS = ['Home', 'Videos', 'Playlists', 'Community', 'About']

export default function ChannelPage({ params }: { params: { username: string } }) {
  const [activeTab, setActiveTab] = useState('Home')
  const [subscribed, setSubscribed] = useState(CHANNEL_DATA.subscribed)

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
              <span className="text-lg">▶</span>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              StreamHub
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <input
              type="text"
              placeholder="Search..."
              className="hidden md:block px-4 py-2 rounded-full bg-input border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-primary flex items-center justify-center text-lg cursor-pointer">
              👤
            </div>
          </div>
        </div>
      </header>

      {/* Banner */}
      <div
        className="h-64 relative bg-gradient-to-br"
        style={{ backgroundImage: CHANNEL_DATA.banner }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      {/* Channel Info */}
      <div className="max-w-7xl mx-auto px-4 relative">
        <div className="flex flex-col md:flex-row gap-6 -mt-24 mb-8 relative z-10">
          {/* Avatar */}
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-6xl border-4 border-background shadow-lg flex-shrink-0">
            {CHANNEL_DATA.avatar}
          </div>

          {/* Info & Actions */}
          <div className="flex-1 flex flex-col justify-end gap-4 pb-2">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h1 className="text-3xl font-bold">{CHANNEL_DATA.displayName}</h1>
                {CHANNEL_DATA.verified && (
                  <span className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm">✓</span>
                )}
              </div>
              <p className="text-muted-foreground">@{CHANNEL_DATA.username}</p>
            </div>

            <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
              <div className="flex gap-6">
                <div>
                  <p className="text-2xl font-bold text-primary">{CHANNEL_DATA.subscribers}</p>
                  <p className="text-xs text-muted-foreground">subscribers</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-primary">{CHANNEL_DATA.totalViews}</p>
                  <p className="text-xs text-muted-foreground">total views</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setSubscribed(!subscribed)}
                  className={subscribed ? 'bg-card text-foreground' : 'bg-gradient-to-r from-primary to-accent'}
                  size="lg"
                >
                  {subscribed ? (
                    <>
                      <Bell className="w-5 h-5 mr-2" />
                      Subscribed
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-5 h-5 mr-2" />
                      Subscribe
                    </>
                  )}
                </Button>
                <Button variant="outline" size="lg">
                  <Share2 className="w-5 h-5" />
                </Button>
              </div>
            </div>

            <p className="text-foreground max-w-2xl">{CHANNEL_DATA.bio}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-border sticky top-[65px] bg-background/80 backdrop-blur-sm -mx-4 px-4 z-40">
          <div className="flex gap-8">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 font-semibold relative transition-colors ${
                  activeTab === tab
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary to-accent" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="py-12">
          {activeTab === 'Home' && (
            <div className="space-y-8">
              <div className="bg-card border border-border rounded-lg p-6">
                <h2 className="text-xl font-semibold mb-4">About {CHANNEL_DATA.displayName}</h2>
                <p className="text-foreground/80 mb-4">
                  Welcome to Code Masters! We create high-quality tutorials about modern web development.
                  Our mission is to help developers of all skill levels master React, Next.js, TypeScript, and more.
                </p>
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border mt-4">
                  <div>
                    <p className="text-2xl font-bold text-primary">{CHANNEL_DATA.totalViews}</p>
                    <p className="text-sm text-muted-foreground">Views</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">245</p>
                    <p className="text-sm text-muted-foreground">Videos</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-primary">{CHANNEL_DATA.joinDate}</p>
                    <p className="text-sm text-muted-foreground">Joined</p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-6">Latest Videos</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {CHANNEL_VIDEOS.slice(0, 3).map((video) => (
                    <Link key={video.id} href={`/watch/${video.id}`}>
                      <div className="group cursor-pointer">
                        <div
                          className="relative overflow-hidden rounded-lg mb-3 aspect-video bg-gradient-to-br hover:scale-105 transition-transform duration-300"
                          style={{ backgroundImage: video.thumbnail }}
                        >
                          <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                            <Play className="w-12 h-12 text-white/60 group-hover:text-white/90 group-hover:scale-110 transition-all" />
                          </div>
                          <span className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium text-white">
                            {video.duration}
                          </span>
                        </div>
                        <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                          {video.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {video.views} views • {video.timestamp}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Videos' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {CHANNEL_VIDEOS.map((video) => (
                <Link key={video.id} href={`/watch/${video.id}`}>
                  <div className="group cursor-pointer">
                    <div
                      className="relative overflow-hidden rounded-lg mb-3 aspect-video bg-gradient-to-br hover:scale-105 transition-transform duration-300"
                      style={{ backgroundImage: video.thumbnail }}
                    >
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <Play className="w-12 h-12 text-white/60 group-hover:text-white/90 group-hover:scale-110 transition-all" />
                      </div>
                      <span className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 rounded text-xs font-medium text-white">
                        {video.duration}
                      </span>
                    </div>
                    <h3 className="font-semibold line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {video.views} views • {video.timestamp}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {activeTab === 'About' && (
            <div className="max-w-2xl space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">About Us</h3>
                <p className="text-foreground/80">
                  Code Masters is dedicated to providing high-quality programming tutorials and courses.
                  We believe in making complex concepts simple and accessible to everyone.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold mb-2">Contact</h3>
                <p className="text-foreground/80 flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  contact@codemasters.dev
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
