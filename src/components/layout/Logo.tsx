export function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2.5 rounded-xl" aria-label="Spendly home">
      <img src="./favicon.svg" alt="" className="size-9 rounded-xl shadow-md shadow-emerald-500/30" />
      <span className="text-lg font-extrabold tracking-tight">
        Spendly
      </span>
    </a>
  );
}
