"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { 
  Play, 
  ArrowRight, 
  Sparkles, 
  BarChart3, 
  MessageSquare,
  Zap
} from "lucide-react";

export function Hero() {
  return (
    <section className="relative min-h-[90vh] md:min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-muted/20">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [360, 180, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center space-x-2 bg-muted/50 backdrop-blur-sm border border-border rounded-full px-4 py-2 mb-4 md:mb-8"
        >
          <Sparkles className="w-4 h-4 text-blue-500" />
          <span className="text-sm font-medium">AI-Powered Call Intelligence</span>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-3xl md:text-6xl lg:text-7xl font-bold leading-tight mb-4 md:mb-6"
        >
          Transform Your Calls with{" "}
          <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Real-Time AI
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-6 md:mb-8"
        >
          Get live transcription, sentiment analysis, and actionable insights from every conversation. 
          Make every call count with AI-powered intelligence.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8 md:mb-12"
        >
          <Button size="lg" className="text-lg px-8 py-6" asChild>
            <Link href="/auth/signup" className="flex items-center space-x-2">
              <span>Start Free Trial</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" className="text-lg px-8 py-6" asChild>
            <Link href="#demo" className="flex items-center space-x-2">
              <Play className="w-5 h-5" />
              <span>Watch Demo</span>
            </Link>
          </Button>
        </motion.div>

        {/* Feature Highlights */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 max-w-4xl mx-auto"
        >
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-3 p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border"
          >
            <div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Live Transcription</h3>
              <p className="text-sm text-muted-foreground">Real-time speech-to-text</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-3 p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border"
          >
            <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Sentiment Analysis</h3>
              <p className="text-sm text-muted-foreground">Emotion & tone detection</p>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center space-x-3 p-4 rounded-lg bg-card/50 backdrop-blur-sm border border-border"
          >
            <div className="w-10 h-10 bg-pink-500/10 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-pink-500" />
            </div>
            <div className="text-left">
              <h3 className="font-semibold">Action Items</h3>
              <p className="text-sm text-muted-foreground">AI-generated insights</p>
            </div>
          </motion.div>
        </motion.div>


      </div>
    </section>
  );
} 