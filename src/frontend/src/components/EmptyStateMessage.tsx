import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface EmptyStateMessageProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export default function EmptyStateMessage({ title, description, actionText, onAction }: EmptyStateMessageProps) {
  return (
    <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
      <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
      <AlertTitle className="text-blue-900 dark:text-blue-100">{title}</AlertTitle>
      <AlertDescription className="text-blue-800 dark:text-blue-200">
        {description}
        {actionText && onAction && (
          <button
            onClick={onAction}
            className="ml-2 font-medium underline hover:no-underline"
          >
            {actionText}
          </button>
        )}
      </AlertDescription>
    </Alert>
  );
}
