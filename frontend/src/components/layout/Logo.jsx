import { Link } from 'react-router';
import logo from '../../assets/images/logo.svg';
import { Image } from '../ui';

export function Logo({ light = false }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 font-display text-xl font-bold ${light ? 'text-white' : 'text-ink'}`}>
      <Image src={logo} alt="" className="size-8" />
      Redraft
    </Link>
  );
}
