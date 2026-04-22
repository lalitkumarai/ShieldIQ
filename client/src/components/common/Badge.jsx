import clsx from 'clsx';

const badgeVariants = {
  legit: 'badge-legit',
  suspicious: 'badge-suspicious',
  fraud: 'badge-fraud',
  info: 'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
  default: 'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-100 text-surface-600 dark:bg-surface-800 dark:text-surface-400',
};

export default function Badge({ variant = 'default', children, className, dot = false }) {
  return (
    <span className={clsx(badgeVariants[variant] || badgeVariants.default, className)}>
      {dot && (
        <span className={clsx('w-1.5 h-1.5 rounded-full mr-1.5', {
          'bg-accent-500': variant === 'legit',
          'bg-warning-500': variant === 'suspicious',
          'bg-danger-500': variant === 'fraud',
          'bg-primary-500': variant === 'info',
          'bg-surface-400': variant === 'default',
        })} />
      )}
      {children}
    </span>
  );
}
