export default function ComingSoon({ title, icon: Icon, text }) {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight text-[#202B35]">{title}</h1>
      <div className="mt-8 rounded-2xl border border-dashed border-[#267F76]/40 bg-[#0D1B1C]/50 p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-navy-700 text-brand-400"><Icon size={24} aria-hidden /></span>
        <p className="mt-4 text-lg font-medium text-white">Coming in a later phase</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-[#586575]">{text}</p>
        <a href="#message" className="mt-5 inline-block rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-500">Scan a message instead</a>
      </div>
    </div>
  );
}
