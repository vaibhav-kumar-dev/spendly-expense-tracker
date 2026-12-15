import { GithubIcon } from '../ui/GithubIcon';

export function Credit({ className = '' }: { className?: string }) {
  return (
    <a
      href="https://github.com/vaibhav-kumar-dev"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-zinc-500 transition hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 ${className}`}
    >
      <GithubIcon className="size-3.5" />
      Demo app by Vaibhav Kumar
    </a>
  );
}
