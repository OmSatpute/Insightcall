"use client";

import { useState, useEffect } from 'react';
import { 
  Brain, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users, 
  MessageSquare,
  Zap,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Insight {
  id: string;
  type: 'sentiment' | 'action_item' | 'key_topic' | 'engagement' | 'warning' | 'opportunity';
  title: string;
  description: string;
  confidence: number;
  timestamp: Date;
  priority: 'high' | 'medium' | 'low';
  participants?: string[];
  tags?: string[];
}

interface AIInsightsProps {
  insights: Insight[];
  onInsightClick: (insight: Insight) => void;
  onFilterChange: (filter: string) => void;
  showConfidence: boolean;
  onToggleConfidence: () => void;
}

export function AIInsights({
  insights,
  onInsightClick,
  onFilterChange,
  showConfidence,
  onToggleConfidence
}: AIInsightsProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [showSettings, setShowSettings] = useState(false);
  const [newInsightId, setNewInsightId] = useState<string | null>(null);

  // Track new insights for animation
  useEffect(() => {
    if (insights.length > 0) {
      const latestInsight = insights[insights.length - 1];
      setNewInsightId(latestInsight.id);
      setTimeout(() => setNewInsightId(null), 3000);
    }
  }, [insights]);

  const filters = [
    { id: 'all', label: 'All', icon: Brain },
    { id: 'sentiment', label: 'Sentiment', icon: TrendingUp },
    { id: 'action_item', label: 'Action Items', icon: CheckCircle },
    { id: 'key_topic', label: 'Key Topics', icon: MessageSquare },
    { id: 'engagement', label: 'Engagement', icon: Users },
    { id: 'warning', label: 'Warnings', icon: AlertTriangle },
    { id: 'opportunity', label: 'Opportunities', icon: Zap }
  ];

  const filteredInsights = insights.filter(insight => 
    selectedFilter === 'all' || insight.type === selectedFilter
  );

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'sentiment':
        return <TrendingUp className="w-4 h-4" />;
      case 'action_item':
        return <CheckCircle className="w-4 h-4" />;
      case 'key_topic':
        return <MessageSquare className="w-4 h-4" />;
      case 'engagement':
        return <Users className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'opportunity':
        return <Zap className="w-4 h-4" />;
      default:
        return <Brain className="w-4 h-4" />;
    }
  };

  const getInsightColor = (type: string, priority: string) => {
    const baseColors = {
      sentiment: 'border-blue-500 bg-blue-500/10',
      action_item: 'border-green-500 bg-green-500/10',
      key_topic: 'border-purple-500 bg-purple-500/10',
      engagement: 'border-orange-500 bg-orange-500/10',
      warning: 'border-red-500 bg-red-500/10',
      opportunity: 'border-yellow-500 bg-yellow-500/10'
    };

    const priorityIntensity = {
      high: 'border-opacity-100 bg-opacity-20',
      medium: 'border-opacity-75 bg-opacity-15',
      low: 'border-opacity-50 bg-opacity-10'
    };

    return `${baseColors[type as keyof typeof baseColors] || baseColors.sentiment} ${priorityIntensity[priority as keyof typeof priorityIntensity]}`;
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-500 text-white',
      medium: 'bg-yellow-500 text-black',
      low: 'bg-gray-500 text-white'
    };
    return colors[priority as keyof typeof colors] || colors.low;
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-400';
    if (confidence >= 0.7) return 'text-yellow-400';
    return 'text-red-400';
  };

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getInsightStats = () => {
    const stats = {
      total: insights.length,
      highPriority: insights.filter(i => i.priority === 'high').length,
      actionItems: insights.filter(i => i.type === 'action_item').length,
      warnings: insights.filter(i => i.type === 'warning').length
    };
    return stats;
  };

  const stats = getInsightStats();

  return (
    <div className="bg-gray-800 h-full flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <motion.h3 
            className="text-white font-semibold flex items-center gap-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div 
              className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
              animate={{ 
                scale: [1, 1.3, 1],
                opacity: [1, 0.7, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            AI Insights
          </motion.h3>
          <motion.div 
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <motion.button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 hover:bg-gray-700 rounded transition-colors"
              title="Settings"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Settings className="w-4 h-4 text-gray-300" />
            </motion.button>
          </motion.div>
        </div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-4 gap-2 mb-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <motion.div 
            className="bg-gray-700 rounded p-2 text-center"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.div 
              className="text-white font-semibold text-sm"
              key={stats.total}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {stats.total}
            </motion.div>
            <div className="text-gray-400 text-xs">Total</div>
          </motion.div>
          <motion.div 
            className="bg-red-500/20 border border-red-500/30 rounded p-2 text-center"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.div 
              className="text-red-400 font-semibold text-sm"
              key={stats.highPriority}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {stats.highPriority}
            </motion.div>
            <div className="text-gray-400 text-xs">High Priority</div>
          </motion.div>
          <motion.div 
            className="bg-green-500/20 border border-green-500/30 rounded p-2 text-center"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.div 
              className="text-green-400 font-semibold text-sm"
              key={stats.actionItems}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {stats.actionItems}
            </motion.div>
            <div className="text-gray-400 text-xs">Action Items</div>
          </motion.div>
          <motion.div 
            className="bg-yellow-500/20 border border-yellow-500/30 rounded p-2 text-center"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.div 
              className="text-yellow-400 font-semibold text-sm"
              key={stats.warnings}
              initial={{ scale: 1.2 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              {stats.warnings}
            </motion.div>
            <div className="text-gray-400 text-xs">Warnings</div>
          </motion.div>
        </motion.div>

        {/* Filters */}
        <motion.div 
          className="flex items-center gap-2 overflow-x-auto pb-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          {filters.map((filter, index) => {
            const Icon = filter.icon;
            return (
              <motion.button
                key={filter.id}
                onClick={() => {
                  setSelectedFilter(filter.id);
                  onFilterChange(filter.id);
                }}
                className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs whitespace-nowrap transition-colors ${
                  selectedFilter === filter.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon className="w-3 h-3" />
                {filter.label}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Settings */}
        <AnimatePresence>
          {showSettings && (
            <motion.div 
              className="mt-3 p-3 bg-gray-700 rounded-lg"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              <motion.label 
                className="flex items-center gap-2 text-white text-sm"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                <input
                  type="checkbox"
                  checked={showConfidence}
                  onChange={onToggleConfidence}
                  className="rounded"
                />
                Show confidence levels
              </motion.label>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Insights List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredInsights.length === 0 ? (
          <motion.div 
            className="text-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="text-gray-400 text-sm">
              {selectedFilter === 'all' 
                ? 'AI insights will appear here as the call progresses...' 
                : `No ${selectedFilter} insights found.`
              }
            </div>
          </motion.div>
        ) : (
          <AnimatePresence>
            {filteredInsights.map((insight, index) => {
              const isNewInsight = newInsightId === insight.id;
              
              return (
                <motion.div
                  key={insight.id}
                  onClick={() => onInsightClick(insight)}
                  className={`p-3 rounded-lg border-l-4 cursor-pointer transition-all hover:bg-gray-700/50 ${getInsightColor(insight.type, insight.priority)} ${
                    isNewInsight ? 'ring-2 ring-green-500 ring-opacity-50' : ''
                  }`}
                  initial={{ 
                    opacity: 0, 
                    x: -20, 
                    scale: 0.95,
                    borderColor: isNewInsight ? 'rgb(34 197 94)' : undefined,
                  }}
                  animate={{ 
                    opacity: 1, 
                    x: 0, 
                    scale: 1,
                    borderColor: isNewInsight ? 'rgb(34 197 94)' : undefined,
                  }}
                  exit={{ opacity: 0, x: 20, scale: 0.95 }}
                  transition={{ 
                    duration: 0.5, 
                    delay: isNewInsight ? 0 : index * 0.05,
                    type: "spring",
                    stiffness: 100
                  }}
                  whileHover={{ scale: 1.02, y: -2 }}
                  layout
                >
                  <div className="flex items-start gap-3">
                    {/* Icon */}
                    <div className="flex-shrink-0 mt-1">
                      <motion.div
                        animate={isNewInsight ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                        transition={{ duration: 0.6 }}
                      >
                        {getInsightIcon(insight.type)}
                      </motion.div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-white font-semibold text-sm">{insight.title}</h4>
                        <motion.span 
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${getPriorityBadge(insight.priority)}`}
                          animate={isNewInsight ? { scale: [1, 1.1, 1] } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          {insight.priority}
                        </motion.span>
                        {showConfidence && (
                          <motion.span 
                            className={`text-xs ${getConfidenceColor(insight.confidence)}`}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                          >
                            {Math.round(insight.confidence * 100)}%
                          </motion.span>
                        )}
                      </div>
                      
                      <motion.p 
                        className="text-gray-300 text-sm mb-2"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                      >
                        {insight.description}
                      </motion.p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTimestamp(insight.timestamp)}
                        </span>
                        
                        {insight.participants && insight.participants.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {insight.participants.length} involved
                          </span>
                        )}
                      </div>

                      {/* Tags */}
                      {insight.tags && insight.tags.length > 0 && (
                        <motion.div 
                          className="flex items-center gap-1 mt-2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.2 }}
                        >
                          {insight.tags.map((tag, tagIndex) => (
                            <motion.span
                              key={tag}
                              className="px-2 py-0.5 bg-gray-600 text-gray-300 rounded text-xs"
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.3, delay: tagIndex * 0.1 }}
                            >
                              {tag}
                            </motion.span>
                          ))}
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Footer */}
      <motion.div 
        className="p-4 border-t border-gray-700"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <div className="flex items-center justify-between text-xs text-gray-400">
          <div>
            {filteredInsights.length} of {insights.length} insights
            {selectedFilter !== 'all' && ` (${selectedFilter})`}
          </div>
          <div className="flex items-center gap-2">
            <motion.div 
              className="w-2 h-2 bg-green-400 rounded-full"
              animate={{ 
                scale: [1, 1.2, 1],
                opacity: [1, 0.7, 1]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <span>AI Active</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
} 