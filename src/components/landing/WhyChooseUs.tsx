"use client";

import { motion } from "framer-motion";
import { SectionTransition } from "@/components/ui/section-transition";
import { 
  Zap, 
  Shield, 
  TrendingUp, 
  Users, 
  Clock, 
  Award,
  CheckCircle,
  Star
} from "lucide-react";

const reasons = [
  {
    icon: Zap,
    title: "Real-Time Processing",
    description: "Get insights as conversations happen, not after. Our AI processes speech instantly, giving you immediate feedback and actionable intelligence.",
    color: "from-blue-500 to-cyan-500",
    bgColor: "bg-blue-500/10",
    iconColor: "text-blue-500"
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-level encryption, SOC 2 compliance, and GDPR-ready. Your conversations are protected with the highest security standards.",
    color: "from-green-500 to-emerald-500",
    bgColor: "bg-green-500/10",
    iconColor: "text-green-500"
  },
  {
    icon: TrendingUp,
    title: "Proven ROI",
    description: "Teams using InsightCall see 40% improvement in call outcomes and 25% increase in conversion rates within the first month.",
    color: "from-purple-500 to-pink-500",
    bgColor: "bg-purple-500/10",
    iconColor: "text-purple-500"
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Share insights, collaborate on coaching, and build better processes together. Perfect for sales, support, and training teams.",
    color: "from-orange-500 to-red-500",
    bgColor: "bg-orange-500/10",
    iconColor: "text-orange-500"
  },
  {
    icon: Clock,
    title: "Time Savings",
    description: "Automate manual tasks like note-taking and follow-up tracking. Save 5+ hours per week per team member.",
    color: "from-indigo-500 to-purple-500",
    bgColor: "bg-indigo-500/10",
    iconColor: "text-indigo-500"
  },
  {
    icon: Award,
    title: "Industry Leader",
    description: "Trusted by 500+ companies worldwide. Winner of multiple industry awards for AI innovation and customer success.",
    color: "from-yellow-500 to-orange-500",
    bgColor: "bg-yellow-500/10",
    iconColor: "text-yellow-500"
  }
];

const stats = [
  { number: "500+", label: "Companies Trust Us" },
  { number: "1M+", label: "Calls Analyzed" },
  { number: "40%", label: "Improvement in Outcomes" },
  { number: "99.9%", label: "Uptime Guarantee" }
];

export function WhyChooseUs() {
  return (
    <section className="py-16 md:py-24 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionTransition className="text-center mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-muted border border-border rounded-full px-4 py-2 mb-4 md:mb-6"
          >
            <Star className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">Why Choose InsightCall</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-2xl md:text-5xl font-bold mb-4 md:mb-6"
          >
            The Clear Choice for{" "}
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
            Join thousands of teams who've transformed their conversations with AI-powered insights. 
            Here's why they chose InsightCall.
          </motion.p>
        </SectionTransition>

        {/* Stats */}
        <SectionTransition delay={0.2} className="mb-12 md:mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                  {stat.number}
                </div>
                <div className="text-sm text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </SectionTransition>

        {/* Reasons Grid */}
        <SectionTransition delay={0.4}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {reasons.map((reason, index) => (
              <motion.div
                key={reason.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ 
                  scale: 1.05,
                  transition: { duration: 0.2 }
                }}
                className="group relative p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-all duration-300"
              >
                {/* Background Gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${reason.color} opacity-0 group-hover:opacity-5 rounded-xl transition-opacity duration-300`} />
                
                {/* Icon */}
                <div className={`relative w-12 h-12 ${reason.bgColor} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <reason.icon className={`w-6 h-6 ${reason.iconColor}`} />
                </div>
                
                {/* Content */}
                <div className="relative">
                  <h3 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors duration-300">
                    {reason.title}
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {reason.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </SectionTransition>

        {/* Bottom CTA */}
        <SectionTransition delay={0.8} className="text-center mt-12 md:mt-16">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full font-semibold cursor-pointer"
          >
            <CheckCircle className="w-5 h-5" />
            <span>Join 500+ Companies</span>
          </motion.div>
        </SectionTransition>
      </div>
    </section>
  );
} 