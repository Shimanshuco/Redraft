import emptyDesk from '../../assets/images/empty-desk.svg';
import { Image } from './Image';

export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center border border-line bg-white px-6 py-12 text-center">
      <Image src={emptyDesk} alt="" className="mb-4 h-24" />
      <h2 className="text-xl">{title}</h2>
      <p className="mt-1 mb-5 max-w-md text-muted">{message}</p>
      {action}
    </div>
  );
}
