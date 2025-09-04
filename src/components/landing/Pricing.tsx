"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SectionTransition } from "@/components/ui/section-transition";
import Link from "next/link";
import { 
  Check, 
  Star, 
  Zap,
  Users,
  MessageSquare,
  BarChart3,
  Shield
} from "lucide-react";

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Perfect for individuals and small teams getting started.",
    features: [
      "Up to 50 call hours/month",
      "Live transcription",
      "Basic sentiment analysis",
      "Community support",
      "Standard integrations"
    ],
    popular: false,
    color: "from-blue-500 to-cyan-500"
  },
  {
    name: "Professional",
    price: "$99",
    period: "/month",
    description: "Advanced features for growing sales and support teams.",
    features: [
      "Up to 500 call hours/month",
      "Advanced AI insights",
      "Action item extraction",
      "Priority support",
      "Custom integrations",
      "Team analytics",
      "API access"
    ],
    popular: true,
    color: "from-purple-500 to-pink-500"
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Full-featured solution for large organizations.",
    features: [
      "Unlimited call hours",
      "Custom AI models",
      "Advanced security",
      "Dedicated support",
      "Custom integrations",
      "Advanced analytics",
      "SLA guarantees",
      "On-premise options"
    ],
    popular: false,
    color: "from-green-500 to-emerald-500"
  }
];

export function Pricing() {
  return (
    <section id="pricing" className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <SectionTransition className="text-center mb-12 md:mb-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center space-x-2 bg-background border border-border rounded-full px-4 py-2 mb-4 md:mb-6"
          >
            <Star className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium">Simple Pricing</span>
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-2xl md:text-5xl font-bold mb-4 md:mb-6"
          >
            Choose Your{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Plan
            </span>
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Start free and scale as you grow. All plans include our core AI features 
            with no hidden fees or setup costs.
          </motion.p>
        </SectionTransition>

        {/* Pricing Cards */}
        <SectionTransition delay={0.5} className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              whileHover={{ 
                scale: 1.05,
                transition: { duration: 0.2 }
              }}
              className={`relative p-8 rounded-2xl border flex flex-col ${
                plan.popular 
                  ? 'border-primary bg-card shadow-2xl' 
                  : 'border-border bg-card'
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="absolute -top-4 left-1/2 transform -translate-x-1/2"
                >
                  <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm font-semibold">
                    Most Popular
                  </div>
                </motion.div>
              )}

                            {/* Plan Header */}
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="mb-4">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-muted-foreground">{plan.period}</span>
                </div>
                <p className="text-muted-foreground">{plan.description}</p>
              </div>

              {/* Features */}
              <div className="space-y-4 flex-grow">
                {plan.features.map((feature, featureIndex) => (
                  <motion.div
                    key={feature}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: featureIndex * 0.05 }}
                    className="flex items-center space-x-3"
                  >
                    <div className="w-5 h-5 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                      <Check className="w-3 h-3 text-green-600 dark:text-green-400" />
                    </div>
                    <span className="text-sm">{feature}</span>
                  </motion.div>
                ))}
              </div>

              {/* CTA Button */}
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-8"
              >
                <Button 
                  className={`w-full ${
                    plan.popular 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600' 
                      : ''
                  }`}
                  variant={plan.popular ? "default" : "outline"}
                  asChild
                >
                  <Link href="/auth/signup">
                    {plan.name === "Enterprise" ? "Contact Sales" : plan.name === "Free" ? "Start Free" : "Get Started"}
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          ))}
        </SectionTransition>

        {/* Bottom CTA */}
        <SectionTransition delay={1} className="text-center mt-12 md:mt-16">
          <p className="text-muted-foreground mb-4">
            All plans include a 14-day free trial. No credit card required.
          </p>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-full font-semibold cursor-pointer"
          >
            <Zap className="w-5 h-5" />
            <span>Start Free Trial</span>
          </motion.div>
        </SectionTransition>
      </div>
    </section>
  );
} 