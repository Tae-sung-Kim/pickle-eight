import Link from 'next/link';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  className?: string;
  /** 같은 페이지에 본문 h1이 따로 있으면 'p'로 낮춘다 */
  headingAs?: 'h1' | 'p';
}

export function PageHeaderComponent({
  title,
  description,
  breadcrumbs = [],
  className,
  headingAs: Heading = 'h1',
}: PageHeaderProps) {
  return (
    <div className={cn('w-full border-b border-border', className)}>
      <div className="mx-auto w-full max-w-6xl px-6 py-8 md:px-8">
        {breadcrumbs.length > 0 && (
          <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="transition-colors hover:text-foreground">
              홈
            </Link>
            {breadcrumbs.map((item) => (
              <span key={item.label} className="flex items-center gap-2">
                <span aria-hidden="true">/</span>
                {item.href ? (
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <Heading className="text-3xl font-extrabold md:text-4xl">
          {title}
        </Heading>
        {description && (
          <p className="mt-3 max-w-3xl text-sm md:text-base leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
