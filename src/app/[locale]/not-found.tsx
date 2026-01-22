import Link from 'next/link';
import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--cream)] px-4">
      <div className="text-center max-w-md">
        <div className="text-8xl font-bold text-[var(--stone)] mb-4">404</div>
        <h1 className="text-2xl font-bold text-[var(--ink)] mb-2">
          გვერდი ვერ მოიძებნა
        </h1>
        <p className="text-[var(--mist)] mb-6">
          სამწუხაროდ, თქვენ მიერ მოთხოვნილი გვერდი არ არსებობს ან წაშლილია.
        </p>
        <Link href="/">
          <Button>მთავარზე დაბრუნება</Button>
        </Link>
      </div>
    </div>
  );
}
