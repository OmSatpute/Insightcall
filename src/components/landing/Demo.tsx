"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { SectionTransition } from "@/components/ui/section-transition";
import { 
  Mic, 
  MicOff, 
  Phone, 
  Clock, 
  User, 
  Users,
  TrendingUp,
  TrendingDown,
  Minus,
  MessageSquare,
  Zap
} from "lucide-react";

const mockTranscript = [
  {
    speaker: "Sarah (Sales Rep)",
    text: "Hi John, thanks for taking the time to chat today about our enterprise solution.",
    sentiment: "positive",
    timestamp: "00:15"
  },
  {
    speaker: "John (Prospect)",
    text: "No problem, I've been looking at your website. The pricing seems a bit high though.",
    sentiment: "neutral",
    timestamp: "00:18"
  },
  {
    speaker: "Sarah (Sales Rep)",
    text: "I understand that concern. Let me show you how our ROI calculator works.",
    sentiment: "positive",
    timestamp: "00:22"
  },
  {
    speaker: "John (Prospect)",
    text: "That sounds interesting. What kind of implementation timeline are we looking at?",
    sentiment: "positive",
    timestamp: "00:28"
  },
  {
    speaker: "Sarah (Sales Rep)",
    text: "Great question! We typically see full deployment within 4-6 weeks.",
    sentiment: "positive",
    timestamp: "00:31"
  }
];

const sentimentColors: Record<string, string> = {
  positive: "text-green-500",
  negative: "text-red-500",
  neutral: "text-yellow-500"
};

const sentimentIcons: Record<string, React.ComponentType<any>> = {
  positive: TrendingUp,
  negative: TrendingDown,
  neutral: Minus
};

export function Demo() {
  const [currentTranscriptIndex, setCurrentTranscriptIndex] = useState(0);
  const [isCallActive, setIsCallActive] = useState(true);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTranscriptIndex((prev) => {
        if (prev < mockTranscript.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section id="demo" className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionTransition className="text-center mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-muted border border-border rounded-full px-4 py-2 mb-4 md:mb-6"
          >
            <MessageSquare className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium">Live Demo</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-2xl md:text-5xl font-bold mb-4 md:mb-6"
          >
            See InsightCall in{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Action
            </span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Watch as our AI analyzes a live sales call in real-time, providing instant insights 
            and actionable intelligence.
          </motion.p>
        </SectionTransition>

        {/* Demo Interface */}
        <SectionTransition delay={0.5} className="max-w-6xl mx-auto">
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 md:p-6 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <motion.div
                      className={`w-3 h-3 rounded-full ${isCallActive ? 'bg-green-400' : 'bg-red-400'}`}
                      animate={{
                        scale: [1, 1.5, 1],
                        opacity: [1, 0.7, 1]
                      }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                    <span className="font-medium">Live Call</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Clock className="w-4 h-4" />
                    <span>00:45:23</span>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>2 Participants</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Zap className="w-4 h-4" />
                    <span>AI Active</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 p-4 md:p-6">
              {/* Live Transcript */}
              <div className="lg:col-span-2">
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <MessageSquare className="w-5 h-5 text-blue-500" />
                  <span>Live Transcript</span>
                </h3>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {mockTranscript.slice(0, currentTranscriptIndex + 1).map((entry, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className={`p-4 rounded-lg border ${
                        index === currentTranscriptIndex 
                          ? 'border-blue-500/50 bg-blue-50/50 dark:bg-blue-950/20' 
                          : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 text-muted-foreground" />
                          <span className="font-medium text-sm">{entry.speaker}</span>
                        </div>
                        <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
                      </div>
                      <p className="text-sm leading-relaxed">{entry.text}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        {(() => {
                          const IconComponent = sentimentIcons[entry.sentiment];
                          return <IconComponent className={`w-4 h-4 ${sentimentColors[entry.sentiment]}`} />;
                        })()}
                        <span className={`text-xs capitalize ${sentimentColors[entry.sentiment]}`}>
                          {entry.sentiment}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Real-time Insights */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2">
                  <Zap className="w-5 h-5 text-purple-500" />
                  <span>AI Insights</span>
                </h3>
                <div className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.8 }}
                    className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg"
                  >
                    <h4 className="font-semibold text-green-700 dark:text-green-300 mb-2">
                      Action Items Detected
                    </h4>
                    <ul className="text-sm text-green-600 dark:text-green-400 space-y-1">
                      <li>• Schedule ROI calculator demo</li>
                      <li>• Send implementation timeline</li>
                      <li>• Follow up on pricing concerns</li>
                    </ul>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 1 }}
                    className="p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg"
                  >
                    <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">
                      Sentiment Trend
                    </h4>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-5 h-5 text-green-500" />
                      <span className="text-sm text-blue-600 dark:text-blue-400">
                        Improving - Prospect showing interest
                      </span>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 1.2 }}
                    className="p-4 bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg"
                  >
                    <h4 className="font-semibold text-purple-700 dark:text-purple-300 mb-2">
                      Key Topics
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs rounded">
                        Pricing
                      </span>
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs rounded">
                        ROI
                      </span>
                      <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 text-xs rounded">
                        Implementation
                      </span>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </SectionTransition>
      </div>
    </section>
  );
} 