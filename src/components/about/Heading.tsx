export default function Heading({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="mb-4 text-[1.5rem] font-medium leading-none tracking-[-0.03em] text-text-primary md:mb-6 md:text-[2.25rem]">
      {children}
    </h2>
  );
}
