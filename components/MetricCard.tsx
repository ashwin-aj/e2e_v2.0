'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { DivideIcon as LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: {
    value: number;
    period: string;
  };
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'yellow' | 'purple' | 'red';
  loading?: boolean;
}

const colorClasses = {
  blue: 'from-blue-600 to-blue-500',
  green: 'from-green-600 to-green-500',
  yellow: 'from-yellow-600 to-yellow-500',
  purple: 'from-purple-600 to-purple-500',
  red: 'from-red-600 to-red-500',
};

export function MetricCard({
  title,
  value,
  change,
  icon: Icon,
  color = 'blue',
  loading = false,
}: MetricCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden bg-gradient-to-br from-card to-card/50 border-border/50 hover:shadow-lg transition-all duration-300">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {loading ? (
                  <div className="h-8 w-16 bg-muted animate-pulse rounded" />
                ) : (
                  <p className="text-2xl font-bold">{value}</p>
                )}
              </motion.div>
              {change && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className={`flex items-center text-xs ${
                    change.value >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  <span className="font-medium">
                    {change.value >= 0 ? '+' : ''}{change.value}%
                  </span>
                  <span className="ml-1 text-muted-foreground">{change.period}</span>
                </motion.div>
              )}
            </div>
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
              className={`h-12 w-12 rounded-lg bg-gradient-to-r ${colorClasses[color]} flex items-center justify-center shadow-lg`}
            >
              <Icon className="h-6 w-6 text-white" />
            </motion.div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}