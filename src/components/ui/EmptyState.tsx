import React from 'react';
import { Card } from './Card';

export interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <Card padding="lg" className="text-center py-12 space-y-3">
    <div className="w-11 h-11 rounded-full bg-subtle border border-line flex items-center justify-center mx-auto text-fg-tertiary">
      {icon}
    </div>
    <div className="space-y-1 max-w-md mx-auto">
      <h2 className="text-h3 text-fg">{title}</h2>
      <p className="text-body-md text-fg-secondary">{description}</p>
    </div>
    {action && <div className="pt-2">{action}</div>}
  </Card>
);
