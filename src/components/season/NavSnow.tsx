// Snow that has settled on the two top corners of a navbar. The bar must be `relative`.
export default function NavSnow() {
  return (
    <>
      <svg aria-hidden viewBox="0 0 64 14" className="pointer-events-none absolute -top-[5px] left-1 w-16 fill-[var(--snow)]">
        <path d="M1 13C3 7 8 4 15 5c5-5 15-5 20 0 6-1 12 0 17 2 6 0 10 1 11 2-8 0-10 1-13 1-2 4-6 4-7 0-9-1-18-1-24 0-1 3-5 3-6 0-5 0-8 1-12 3Z" />
      </svg>
      <svg aria-hidden viewBox="0 0 64 14" className="pointer-events-none absolute -top-[4px] right-2 w-11 -scale-x-100 fill-[var(--snow)]">
        <path d="M1 12C4 7 10 5 17 6c6-4 15-3 19 1 10-1 20 0 27 2-10 0-20 0-28 1-2 4-6 4-7 0-10 0-19 0-27 2Z" />
      </svg>
    </>
  );
}
