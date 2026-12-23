const paths = {
  orbit: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M5 10C-7 22 7 19 14 15S29 3 17 7",
  wallet: "M20 8H5a2 2 0 0 1 0-4h13v4M3 6v12a2 2 0 0 0 2 2h15V8m0 4h-5v4h5",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  focus: "M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  close: "M6 6l12 12M6 18 18 6",
  pause: "M8 5v14M16 5v14",
  play: "M6 4v16l13-8z",
  arrow: "M3 12h17m-6-6 6 6-6 6",
  menu: "M3 6h18M3 12h18M3 18h18",
};
export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
