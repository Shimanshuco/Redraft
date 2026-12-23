import { ProofPreview } from '../components/landing/ProofPreview';
import { WorkflowSteps } from '../components/landing/WorkflowSteps';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Button, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { user, checking } = useAuth();
  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <PublicHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-5">
        <section className="grid items-center gap-10 py-10 lg:grid-cols-[5fr_6fr] lg:py-20">
          <div>
            <h1 className="text-4xl leading-[1.05] font-bold sm:text-6xl">Good LinkedIn posts start with a second draft.</h1>
            <p className="mt-5 max-w-lg text-xl leading-relaxed text-muted">
              Collect posts you may use, let AI write an original version, and publish only what a person has approved.
            </p>
            <div className="mt-8 min-h-11">
              {checking
                ? <Spinner label="Loading" />
                : <Button to={user ? '/dashboard' : '/login'}>{user ? 'Go to your dashboard' : 'Sign in to start'}</Button>}
            </div>
          </div>
          <ProofPreview />
        </section>
        <section className="pb-16">
          <h2 className="mb-5 text-2xl">From source to published post</h2>
          <WorkflowSteps />
        </section>
      </main>
      <footer className="border-t border-line px-5 py-5 text-center text-muted">
        Redraft uses the official LinkedIn API and does not scrape LinkedIn. It is not affiliated with LinkedIn.
      </footer>
    </div>
  );
}
