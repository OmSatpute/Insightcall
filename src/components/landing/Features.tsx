"use client";

import { motion } from "framer-motion";
import { useInView } from "framer-motion";
import { useRef } from "react";
import { SectionTransition } from "@/components/ui/section-transition";
import { 
  Brain, 
  Clock, 
  Users, 
  Shield, 
  BarChart3, 
  MessageSquare,
  Zap,
  TrendingUp,
  FileText,
  Target
} from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "Live Transcription",
    description: "Real-time speech-to-text conversion with speaker identification and punctuation.",
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10",
    iconColor: "text-blue-500"
  },
  {
    icon: Brain,
    title: "AI Sentiment Analysis",
    description: "Advanced emotion detection and tone analysis to understand conversation dynamics.",
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-500/10",
    iconColor: "text-purple-500"
  },
  {
    icon: Target,
    title: "Action Item Extraction",
    description: "Automatically identify and extract actionable items, follow-ups, and key decisions.",
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
    iconColor: "text-green-500"
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Comprehensive insights with call metrics, performance trends, and team analytics.",
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-500/10",
    iconColor: "text-orange-500"
  },
  {
    icon: Clock,
    title: "Real-Time Processing",
    description: "Instant analysis and insights delivered as conversations happen, not after.",
    color: "from-indigo-500 to-purple-500",
    bgColor: "bg-indigo-500/10",
    iconColor: "text-indigo-500"
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-level encryption, SOC 2 compliance, and secure data handling practices.",
    color: "from-gray-500 to-slate-500",
    bgColor: "bg-gray-500/10",
    iconColor: "text-gray-500"
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      staggerChildren: 0.1
    }
  }
};

export function Features() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="features" className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionTransition className="text-center mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-background border border-border rounded-full px-4 py-2 mb-4 md:mb-6"
          >
            <Zap className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium">Powerful Features</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-2xl md:text-5xl font-bold mb-4 md:mb-6"
          >
            Everything You Need for{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Call Intelligence
            </span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            From real-time transcription to advanced analytics, InsightCall provides the complete toolkit 
            for understanding and optimizing every conversation.
          </motion.p>
        </SectionTransition>

        {/* Features Grid */}
        <SectionTransition delay={0.2}>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8"
          >
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ 
                scale: 1.05,
                transition: { duration: 0.2 }
              }}
              className="group relative p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-all duration-300"
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-0 group-hover:opacity-5 rounded-xl transition-opacity duration-300`} />
              
              {/* Icon */}
              <div className={`relative w-12 h-12 ${feature.bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
              </div>
              
              {/* Content */}
              <div className="relative">
                <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors duration-300">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
        </SectionTransition>

        {/* Bottom CTA */}
        <SectionTransition delay={0.8} className="text-center mt-12 md:mt-16">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full font-semibold cursor-pointer"
          >
            <TrendingUp className="w-5 h-5" />
            <span>Explore All Features</span>
          </motion.div>
        </SectionTransition>
      </div>
    </section>
  );
} 