import { Link } from 'react-router';
import { REWRITE_STATUS } from '../../utils/labels';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const time = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
const longDate = new Intl.DateTimeFormat('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

export function MonthGrid({ month, posts }) {
  const year = month.getFullYear();
  const index = month.getMonth();
  const daysInMonth = new Date(year, index + 1, 0).getDate();
  const emptyBefore = (month.getDay() + 6) % 7; // the week starts on Monday
  const today = new Date().toDateString();

  return (
    <div className="border border-line bg-white">
      <div className="hidden grid-cols-7 border-b border-line md:grid" aria-hidden="true">
        {DAYS.map((day) => <p key={day} className="px-3 py-2 text-sm font-semibold text-muted">{day}</p>)}
      </div>
      <ol className="md:grid md:grid-cols-7">
        {emptyBefore > 0 && (
          <li aria-hidden="true" style={{ gridColumn: `span ${emptyBefore}` }} className="hidden border-r border-b border-line md:block" />
        )}
        {Array.from({ length: daysInMonth }, (_, offset) => {
          const date = new Date(year, index, offset + 1);
          const dayPosts = posts.filter((post) => new Date(post.scheduledAt).toDateString() === date.toDateString());
          return (
            <li
              key={date.getTime()}
              // On a phone only the days that have posts are listed
              className={`min-w-0 border-b border-line p-3 md:block md:min-h-28 md:border-r md:p-2 ${dayPosts.length ? '' : 'hidden'}`}
            >
              <p className="md:hidden">{longDate.format(date)}</p>
              <p className={`hidden size-7 items-center justify-center rounded-full text-sm md:flex ${date.toDateString() === today ? 'bg-ink font-semibold text-white' : 'text-muted'}`}>
                {offset + 1}
              </p>
              {dayPosts.map((post) => (
                <Link key={post.id} to={`/review/${post.id}`} className="mt-1 block rounded-sm bg-pencil-soft px-2 py-1 text-sm hover:bg-pencil">
                  <span className="font-semibold">{time.format(new Date(post.scheduledAt))}</span>{' '}
                  <span className="line-clamp-2">{post.headline}</span>
                  <span className="text-muted">{REWRITE_STATUS[post.status].label}</span>
                </Link>
              ))}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
