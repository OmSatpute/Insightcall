"use client";

import { motion } from "framer-motion";
import { SectionTransition } from "@/components/ui/section-transition";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  Target, 
  Users, 
  Lightbulb,
  Globe,
  Award,
  ArrowRight,
  Calendar,
  MapPin,
  Mail,
  Phone,
  Linkedin,
  Twitter,
  Github,
  BookOpen,
  TrendingUp,
  Shield,
  Zap
} from "lucide-react";
import Link from "next/link";

const teamMembers = [
  {
    name: "Sarah Chen",
    role: "CEO & Co-Founder",
    bio: "Former VP of Product at Salesforce. 15+ years in AI and enterprise software. Passionate about democratizing AI for teams.",
    image: "/team/sarah.jpg",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "Marcus Rodriguez",
    role: "CTO & Co-Founder",
    bio: "Ex-Google AI researcher. PhD in Computer Science from Stanford. Led teams building large-scale AI systems.",
    image: "/team/marcus.jpg",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "Dr. Emily Watson",
    role: "Head of AI Research",
    bio: "Leading expert in natural language processing. Published 50+ papers on conversation AI and sentiment analysis.",
    image: "/team/emily.jpg",
    linkedin: "#",
    twitter: "#"
  },
  {
    name: "Alex Kim",
    role: "VP of Customer Success",
    bio: "Built customer success teams at Zoom and Slack. Expert in helping teams maximize value from AI tools.",
    image: "/team/alex.jpg",
    linkedin: "#",
    twitter: "#"
  }
];

const articles = [
  {
    title: "The Future of AI-Powered Sales",
    excerpt: "How artificial intelligence is transforming the way sales teams understand and optimize their conversations.",
    author: "Sarah Chen",
    date: "March 15, 2024",
    readTime: "5 min read",
    category: "AI & Sales",
    image: "/articles/ai-sales.jpg"
  },
  {
    title: "Building Trust in AI: Our Approach to Transparency",
    excerpt: "Why transparency matters in AI systems and how we're building trust with our customers and users.",
    author: "Marcus Rodriguez",
    date: "March 10, 2024",
    readTime: "7 min read",
    category: "AI Ethics",
    image: "/articles/ai-trust.jpg"
  },
  {
    title: "The Science Behind Our Sentiment Analysis",
    excerpt: "Deep dive into the technology that powers our real-time emotion detection and conversation insights.",
    author: "Dr. Emily Watson",
    date: "March 5, 2024",
    readTime: "8 min read",
    category: "Technology",
    image: "/articles/sentiment-analysis.jpg"
  },
  {
    title: "Customer Success Stories: From 0 to 40% Improvement",
    excerpt: "Real stories from our customers about how InsightCall transformed their sales and support processes.",
    author: "Alex Kim",
    date: "March 1, 2024",
    readTime: "6 min read",
    category: "Customer Stories",
    image: "/articles/success-stories.jpg"
  }
];

const milestones = [
  { year: "2020", title: "Founded", description: "InsightCall was founded with a mission to democratize AI-powered conversation intelligence." },
  { year: "2021", title: "First 100 Customers", description: "Reached our first 100 customers and proved product-market fit." },
  { year: "2022", title: "Series A Funding", description: "Raised $25M in Series A funding to scale our team and technology." },
  { year: "2023", title: "500+ Companies", description: "Reached 500+ companies using InsightCall across 15+ countries." },
  { year: "2024", title: "AI Breakthrough", description: "Launched breakthrough real-time AI processing with 99.9% accuracy." }
];

export function AboutUsPage() {
  return (
    <>
      {/* Hero Section */}
      <section className="pt-24 pb-16 bg-gradient-to-br from-background via-background to-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="text-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="inline-flex items-center space-x-2 bg-muted border border-border rounded-full px-4 py-2 mb-6"
            >
              <Heart className="w-4 h-4 text-red-500" />
              <span className="text-sm font-medium">About InsightCall</span>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="text-4xl md:text-6xl font-bold mb-6"
            >
              Building the Future of{" "}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Communication
              </span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed"
            >
              We're a team of AI researchers, engineers, and business experts passionate about 
              transforming how teams communicate, collaborate, and succeed through intelligent insights.
            </motion.p>
          </SectionTransition>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Story</h2>
                <div className="space-y-4 text-lg text-muted-foreground leading-relaxed">
                  <p>
                    InsightCall was born from a simple observation: conversations are the lifeblood of business, 
                    but most teams lack the tools to truly understand and optimize them.
                  </p>
                  <p>
                    In 2020, our founders Sarah and Marcus were working at different companies but facing the same challenge: 
                    how to help their teams have better conversations and close more deals.
                  </p>
                  <p>
                    They realized that while AI was advancing rapidly, most conversation intelligence tools were either 
                    too expensive for small teams or too complex to use effectively.
                  </p>
                  <p>
                    So they set out to build something different: an AI-powered platform that's both powerful enough 
                    for enterprise teams and simple enough for anyone to use.
                  </p>
                </div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="relative"
              >
                <div className="bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl p-8">
                  <Lightbulb className="w-16 h-16 text-blue-500 mb-6" />
                  <h3 className="text-2xl font-bold mb-4">The InsightCall Vision</h3>
                  <p className="text-lg text-muted-foreground mb-6">
                    A world where every conversation is an opportunity for growth, learning, and success.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">500+</div>
                      <div className="text-sm text-muted-foreground">Companies</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">1M+</div>
                      <div className="text-sm text-muted-foreground">Calls Analyzed</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </SectionTransition>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Meet Our Team</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              We're a diverse team of AI experts, engineers, designers, and business professionals 
              passionate about transforming how teams communicate.
            </p>
          </SectionTransition>

          <SectionTransition delay={0.2}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {teamMembers.map((member, index) => (
                <motion.div
                  key={member.name}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-card rounded-xl p-6 border border-border hover:border-primary/50 transition-all duration-300"
                >
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-center mb-1">{member.name}</h3>
                  <p className="text-blue-600 text-center mb-4">{member.role}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed mb-4">{member.bio}</p>
                  <div className="flex justify-center space-x-3">
                    <Link href={member.linkedin} className="text-muted-foreground hover:text-blue-600 transition-colors">
                      <Linkedin className="w-4 h-4" />
                    </Link>
                    <Link href={member.twitter} className="text-muted-foreground hover:text-blue-600 transition-colors">
                      <Twitter className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionTransition>
        </div>
      </section>

      {/* Company Timeline */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Journey</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              From a simple idea to helping 500+ companies transform their conversations.
            </p>
          </SectionTransition>

          <SectionTransition delay={0.2}>
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-1/2 transform -translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-blue-500 to-purple-500"></div>
              
              <div className="space-y-12">
                {milestones.map((milestone, index) => (
                  <motion.div
                    key={milestone.year}
                    initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className={`flex items-center ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
                  >
                    <div className={`w-1/2 ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                      <div className="bg-card p-6 rounded-xl border border-border">
                        <div className="text-2xl font-bold text-blue-600 mb-2">{milestone.year}</div>
                        <h3 className="text-xl font-semibold mb-2">{milestone.title}</h3>
                        <p className="text-muted-foreground">{milestone.description}</p>
                      </div>
                    </div>
                    
                    {/* Timeline dot */}
                    <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full border-4 border-background"></div>
                    
                    <div className="w-1/2"></div>
                  </motion.div>
                ))}
              </div>
            </div>
          </SectionTransition>
        </div>
      </section>

      {/* Articles Section */}
      <section className="py-16 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Latest Articles</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Insights, updates, and stories from our team about AI, communication, and the future of work.
            </p>
          </SectionTransition>

          <SectionTransition delay={0.2}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {articles.map((article, index) => (
                <motion.div
                  key={article.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  className="bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300"
                >
                  <div className="h-48 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                    <BookOpen className="w-16 h-16 text-blue-500" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center space-x-2 mb-3">
                      <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs rounded">
                        {article.category}
                      </span>
                      <span className="text-xs text-muted-foreground">{article.readTime}</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2 hover:text-primary transition-colors">
                      {article.title}
                    </h3>
                    <p className="text-muted-foreground mb-4 line-clamp-2">{article.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium">{article.author}</span>
                        <span className="text-sm text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">{article.date}</span>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </SectionTransition>

          <SectionTransition delay={0.4} className="text-center mt-12">
            <Button size="lg" variant="outline" asChild>
              <Link href="/blog" className="flex items-center space-x-2">
                <span>View All Articles</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </SectionTransition>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionTransition className="text-center">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 md:p-12 text-white">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Get in Touch
              </h2>
              <p className="text-lg mb-8 opacity-90 max-w-2xl mx-auto">
                Have questions about InsightCall? Want to learn more about our team or technology? 
                We'd love to hear from you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/contact" className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>Contact Us</span>
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20" asChild>
                  <Link href="/careers" className="flex items-center space-x-2">
                    <Users className="w-4 h-4" />
                    <span>Join Our Team</span>
                  </Link>
                </Button>
              </div>
            </div>
          </SectionTransition>
        </div>
      </section>
    </>
  );
} 