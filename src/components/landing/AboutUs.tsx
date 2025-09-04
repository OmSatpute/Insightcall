"use client";

import { motion } from "framer-motion";
import { SectionTransition } from "@/components/ui/section-transition";
import { 
  Heart, 
  Target, 
  Users, 
  Lightbulb,
  Globe,
  Award,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const values = [
  {
    icon: Heart,
    title: "Customer First",
    description: "Every decision we make starts with our customers. We're obsessed with solving real problems and delivering exceptional value.",
    color: "from-red-500 to-pink-500"
  },
  {
    icon: Target,
    title: "Innovation Driven",
    description: "We push the boundaries of AI technology to create solutions that were previously impossible. Innovation is in our DNA.",
    color: "from-blue-500 to-cyan-500"
  },
  {
    icon: Users,
    title: "Team Excellence",
    description: "Our diverse team of experts brings together decades of experience in AI, sales, and customer success to build the best product.",
    color: "from-green-500 to-emerald-500"
  },
  {
    icon: Globe,
    title: "Global Impact",
    description: "We're building technology that helps teams around the world communicate better, sell more, and serve their customers effectively.",
    color: "from-purple-500 to-indigo-500"
  }
];

const teamStats = [
  { number: "50+", label: "Team Members" },
  { number: "15+", label: "Countries" },
  { number: "8+", label: "Years Experience" },
  { number: "24/7", label: "Support" }
];

export function AboutUs() {
  return (
    <section id="about" className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionTransition className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-background border border-border rounded-full px-4 py-2 mb-6"
          >
            <Heart className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium">Our Story</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-3xl md:text-5xl font-bold mb-6"
          >
            Building the Future of{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Communication
            </span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
          >
            Founded in 2020, InsightCall was born from a simple observation: conversations are the lifeblood of business, 
            but most teams lack the tools to truly understand and optimize them. We set out to change that.
          </motion.p>
        </SectionTransition>

        {/* Mission Statement */}
        <SectionTransition delay={0.2} className="mb-16">
          <div className="bg-card border border-border rounded-2xl p-8 md:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <h3 className="text-2xl md:text-3xl font-bold mb-4">
                  Our Mission
                </h3>
                <p className="text-lg text-muted-foreground leading-relaxed mb-6">
                  To democratize AI-powered conversation intelligence, making every team more effective, 
                  every conversation more meaningful, and every business more successful.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We believe that when teams can truly understand their conversations, they can build 
                  stronger relationships, close more deals, and deliver better customer experiences.
                </p>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="relative"
              >
                <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-xl p-8">
                  <Lightbulb className="w-16 h-16 text-blue-500 mb-4" />
                  <h4 className="text-xl font-semibold mb-2">The InsightCall Vision</h4>
                  <p className="text-muted-foreground">
                    A world where every conversation is an opportunity for growth, learning, and success.
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </SectionTransition>

        {/* Team Stats */}
        <SectionTransition delay={0.4} className="mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {teamStats.map((stat, index) => (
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

        {/* Values */}
        <SectionTransition delay={0.6}>
          <div className="text-center mb-12">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">Our Values</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              These core values guide everything we do, from product development to customer support.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                whileHover={{ 
                  scale: 1.02,
                  transition: { duration: 0.2 }
                }}
                className="group p-6 bg-card rounded-xl border border-border hover:border-primary/50 transition-all duration-300"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${value.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon className="w-6 h-6 text-white" />
                </div>
                <h4 className="text-xl font-semibold mb-3 group-hover:text-primary transition-colors duration-300">
                  {value.title}
                </h4>
                <p className="text-muted-foreground leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </SectionTransition>

        {/* CTA */}
        <SectionTransition delay={0.8} className="text-center mt-16">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 md:p-12 text-white">
            <h3 className="text-2xl md:text-3xl font-bold mb-4">
              Join Us in Shaping the Future
            </h3>
            <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
              Whether you're a customer, partner, or potential team member, we'd love to hear from you. 
              Let's build something amazing together.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" asChild>
                <Link href="/auth/signup" className="flex items-center space-x-2">
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" asChild>
                <Link href="#" className="flex items-center space-x-2">
                  <span>Contact Us</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </SectionTransition>
      </div>
    </section>
  );
} 