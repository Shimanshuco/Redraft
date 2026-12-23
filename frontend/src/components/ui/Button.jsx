import { Link } from 'react-router';
import { Spinner } from './Spinner';

const VARIANTS = {
  primary: 'bg-action text-white hover:bg-action-dark',
  secondary: 'border border-line bg-white text-ink hover:border-ink',
  approve: 'bg-approve text-white hover:brightness-90',
  danger: 'border border-correct bg-white text-correct hover:bg-correct-soft',
  quiet: 'text-action hover:bg-pencil-soft',
};

const SIZES = { small: 'min-h-9 px-3 text-sm', normal: 'min-h-11 px-4' };

// Renders a link when "to" is given, otherwise a real button.
export function Button({ variant = 'primary', size = 'normal', icon: Icon, loading, to, className = '', children, ...props }) {
  const classes = `inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors
    disabled:cursor-not-allowed disabled:opacity-55 ${SIZES[size]} ${VARIANTS[variant]} ${className}`;
  const content = (
    <>
      {loading ? <Spinner size={18} /> : Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </>
  );

  if (to) return <Link to={to} className={classes} {...props}>{content}</Link>;
  return <button type="button" className={classes} {...props} disabled={loading || props.disabled}>{content}</button>;
}
