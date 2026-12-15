export function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2.5 rounded-xl" aria-label="Spendly home">
      <img src="./favicon.svg" alt="" className="size-9 rounded-[0.8rem] shadow-md shadow-forest-800/25" />
      <span className="font-display text-[1.45rem] leading-none font-extrabold tracking-[-0.045em]">Spendly</span>
    </a>
  );
}
