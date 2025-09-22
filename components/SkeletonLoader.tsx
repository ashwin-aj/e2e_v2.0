'use client';

import { motion } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

interface SkeletonLoaderProps {
  type?: 'card' | 'table' | 'list' | 'chart' | 'form';
  count?: number;
  className?: string;
}

export function SkeletonLoader({ type = 'card', count = 3, className }: SkeletonLoaderProps) {
  const skeletonVariants = {
    initial: { opacity: 0.6 },
    animate: { opacity: 1 },
  };

  const renderCardSkeleton = () => (
    <motion.div
      variants={skeletonVariants}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
      className="space-y-3"
    >
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-full" />
      <Skeleton className="h-3 w-2/3" />
      <div className="flex space-x-2">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-6 w-20" />
      </div>
    </motion.div>
  );

  const renderTableSkeleton = () => (
    <motion.div
      variants={skeletonVariants}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
      className="space-y-2"
    >
      <div className="flex space-x-4">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-1/6" />
        <Skeleton className="h-4 w-1/8" />
        <Skeleton className="h-4 w-1/6" />
        <Skeleton className="h-4 w-1/4" />
      </div>
    </motion.div>
  );

  const renderListSkeleton = () => (
    <motion.div
      variants={skeletonVariants}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
      className="flex items-center space-x-3"
    >
      <Skeleton className="h-8 w-8 rounded-full" />
      <div className="space-y-1 flex-1">
        <Skeleton className="h-3 w-3/4" />
        <Skeleton className="h-2 w-1/2" />
      </div>
    </motion.div>
  );

  const renderChartSkeleton = () => (
    <motion.div
      variants={skeletonVariants}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
      className="space-y-4"
    >
      <div className="flex justify-between items-end h-32">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="w-8" style={{ height: `${20 + Math.random() * 80}%` }} />
        ))}
      </div>
      <div className="flex justify-between">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-8" />
        ))}
      </div>
    </motion.div>
  );

  const renderFormSkeleton = () => (
    <motion.div
      variants={skeletonVariants}
      initial="initial"
      animate="animate"
      transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
      className="space-y-4"
    >
      <div className="space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-9 w-full" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-20 w-full" />
      </div>
      <div className="flex space-x-2">
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-24" />
      </div>
    </motion.div>
  );

  const renderSkeleton = () => {
    switch (type) {
      case 'table':
        return renderTableSkeleton();
      case 'list':
        return renderListSkeleton();
      case 'chart':
        return renderChartSkeleton();
      case 'form':
        return renderFormSkeleton();
      default:
        return renderCardSkeleton();
    }
  };

  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="mb-4 last:mb-0">
          {renderSkeleton()}
        </div>
      ))}
    </div>
  );
}