import { LoginForm } from '../components/auth/LoginForm';
import { Logo } from '../components/layout/Logo';

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <section className="flex flex-col justify-center px-5 py-10">
        <div className="mx-auto w-full max-w-sm">
          <Logo />
          <h1 className="mt-10 mb-2 text-3xl">Sign in</h1>
          <p className="mb-7 text-muted">Accounts are created by your administrator.</p>
          <LoginForm />
        </div>
      </section>
      <section className="hidden flex-col justify-end bg-ink p-14 text-white lg:flex">
        <p className="max-w-md font-display text-4xl leading-tight font-semibold">Nothing goes out until a person says yes.</p>
        <p className="mt-4 max-w-md text-lg text-white/80">Every approval is stored with the name, the time and the exact text.</p>
      </section>
    </main>
  );
}
