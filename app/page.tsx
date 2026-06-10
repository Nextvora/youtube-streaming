"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Play, Upload } from "lucide-react";
import { Header } from "@/components/header";

const SAMPLE_VIDEOS = [
  {
    id: "1",
    title: "Building with React 19 - New Features Explained",
    channel: "Code Masters",
    views: "234K",
    timestamp: "2 days ago",
    thumbnail: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    duration: "18:45",
    avatar: "CM",
  },
  {
    id: "2",
    title: "Next.js 16 Performance Tips You Should Know",
    channel: "Web Dev Daily",
    views: "156K",
    timestamp: "1 week ago",
    thumbnail: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
    duration: "12:30",
    avatar: "WD",
  },
  {
    id: "3",
    title: "Beautiful UI Design with Tailwind CSS",
    channel: "Design Studio",
    views: "89K",
    timestamp: "3 days ago",
    thumbnail: "linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)",
    duration: "24:15",
    avatar: "DS",
  },
  {
    id: "4",
    title: "Full-Stack App Development Tutorial",
    channel: "Tech Academy",
    views: "512K",
    timestamp: "1 month ago",
    thumbnail: "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    duration: "1:45:20",
    avatar: "TA",
  },
  {
    id: "5",
    title: "Advanced TypeScript Patterns in Production",
    channel: "Dev Insights",
    views: "178K",
    timestamp: "5 days ago",
    thumbnail: "linear-gradient(135deg, #fa709a 0%, #fee140 100%)",
    duration: "16:20",
    avatar: "DI",
  },
  {
    id: "6",
    title: "Cloud Infrastructure Best Practices",
    channel: "Cloud Pro",
    views: "267K",
    timestamp: "1 week ago",
    thumbnail: "linear-gradient(135deg, #30cfd0 0%, #330867 100%)",
    duration: "28:10",
    avatar: "CP",
  },
  {
    id: "7",
    title: "AI Integration in Web Applications",
    channel: "AI Hub",
    views: "345K",
    timestamp: "3 days ago",
    thumbnail: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
    duration: "22:45",
    avatar: "AH",
  },
  {
    id: "8",
    title: "Debugging JavaScript Like a Pro",
    channel: "Code Masters",
    views: "123K",
    timestamp: "2 weeks ago",
    thumbnail: "linear-gradient(135deg, #ff9a56 0%, #ff6a88 100%)",
    duration: "19:50",
    avatar: "CM",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent" />
        <div className="max-w-7xl mx-auto px-4 py-20 relative z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="space-y-6">
              <h1 className="text-5xl md:text-6xl font-bold text-balance leading-tight">
                Share Your{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  Creative Vision
                </span>
              </h1>
              <p className="text-xl text-muted-foreground text-balance">
                Join thousands of creators sharing their stories with the world.
                Stream, upload, and engage with a global community.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-primary to-accent hover:from-primary/80 hover:to-accent/80"
                >
                  <Upload className="w-5 h-5 mr-2" />
                  Start Creating
                </Button>
                <Button variant="outline" size="lg">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Videos
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl border border-border flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center mx-auto">
                    <Play className="w-10 h-10 text-primary-foreground fill-current" />
                  </div>
                  <p className="text-lg font-medium">Watch Demo</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Videos Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Videos</h2>
            <Button variant="outline">View All</Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {SAMPLE_VIDEOS.map((video) => (
              <Link
                key={video.id}
                href={`/watch/${video.id}`}
                className="group"
              >
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-lg overflow-hidden">
                    <div
                      className="absolute inset-0 bg-cover bg-center"
                      style={{ background: video.thumbnail }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                    <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
                      {video.duration}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-medium line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="text-lg">{video.avatar}</span>
                      <span>{video.channel}</span>
                      <span>â¢</span>
                      <span>{video.views} views</span>
                      <span>â¢</span>
                      <span>{video.timestamp}</span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8">Browse Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: "Gaming", icon: "GM", color: "from-red-500 to-pink-500" },
              {
                name: "Music",
                icon: "MU",
                color: "from-purple-500 to-indigo-500",
              },
              {
                name: "Sports",
                icon: "SP",
                color: "from-green-500 to-teal-500",
              },
              { name: "News", icon: "NW", color: "from-blue-500 to-cyan-500" },
              {
                name: "Learning",
                icon: "ED",
                color: "from-yellow-500 to-orange-500",
              },
              { name: "Tech", icon: "TC", color: "from-gray-500 to-gray-700" },
            ].map((category) => (
              <Link
                key={category.name}
                href={`/category/${category.name.toLowerCase()}`}
                className="group"
              >
                <div
                  className={`aspect-square rounded-lg bg-gradient-to-br ${category.color} p-4 flex flex-col items-center justify-center text-white hover:scale-105 transition-transform`}
                >
                  <span className="text-2xl font-bold mb-2">
                    {category.icon}
                  </span>
                  <span className="text-sm font-medium">{category.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-accent rounded-lg flex items-center justify-center">
                  <Play className="w-5 h-5 text-primary-foreground fill-current" />
                </div>
                <span className="text-lg font-bold">StreamHub</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Your platform for sharing and discovering amazing video content.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Platform</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/browse" className="hover:text-foreground">
                    Browse
                  </Link>
                </li>
                <li>
                  <Link href="/trending" className="hover:text-foreground">
                    Trending
                  </Link>
                </li>
                <li>
                  <Link href="/categories" className="hover:text-foreground">
                    Categories
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Creators</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/studio" className="hover:text-foreground">
                    Studio
                  </Link>
                </li>
                <li>
                  <Link href="/analytics" className="hover:text-foreground">
                    Analytics
                  </Link>
                </li>
                <li>
                  <Link href="/resources" className="hover:text-foreground">
                    Resources
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link href="/about" className="hover:text-foreground">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-foreground">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-foreground">
                    Privacy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
            <p>&copy; 2024 StreamHub. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
