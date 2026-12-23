import notFound from '../assets/images/not-found.svg';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Button, Image } from '../components/ui';

export default function NotFoundPage() {
  return (
    <>
      <PublicHeader />
      <main className="flex flex-col items-center px-5 py-16 text-center">
        <Image src={notFound} alt="" className="mb-6 h-36" />
        <h1 className="text-3xl">This page does not exist</h1>
        <p className="mt-2 mb-6 text-muted">The link may be old or typed incorrectly.</p>
        <Button to="/">Go to the home page</Button>
      </main>
    </>
  );
}
