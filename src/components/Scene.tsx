export function Scene() {
  return (
    <svg className="scene" aria-hidden="true" viewBox="0 0 440 96">
      <circle cx="170" cy="46" r="16" fill="var(--sun)" />
      <g fill="var(--far)">
        <path d="M18 68Q80 66 122 53T198 54T264 55T369 55L418 68Z" />
        <path d="M46 73H385L306 76H96Z M98 80H286L217 82Z M217 87H326L269 89Z" />
      </g>
      <path d="M12 69L62 62L107 58L134 60L171 68L238 65L292 51L337 52L411 69Z" fill="var(--mid)" />
      <path d="M0 69Q52 60 74 65L106 69ZM236 69L270 61L286 53L302 55L319 50L335 52L356 61L390 64L440 69Z" fill="var(--near)" />
      <g fill="var(--near)">
        <path d="M294 54L298 28H307L310 54Z M295 22L302.5 16L310 22Z M295 27H310V30H295Z" />
        <path d="M314 53V43L322 38L330 43V53Z" />
      </g>
      <path d="M298 22H307V27H298Z" fill="var(--sun)" stroke="var(--near)" strokeWidth="1.5" />
      <g stroke="var(--sun)" strokeWidth="2" strokeLinecap="round">
        <path d="M153 71H186M161 76H181M156 81H175M167 86H172" />
      </g>
      <path
        d="M93 32q5 -1 8 3q2 -5 8 -6m-1 13q4 -1 7 2q2 -4 6 -4m110 -8q4 -2 8 2q2 -4 7 -4"
        stroke="var(--near)"
        fill="none"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
      <path className="stars" fill="var(--sun)" d="M65 41l2 2 -2 2 -2 -2ZM213 13l2 2 -2 2 -2 -2ZM348 24l2 2 -2 2 -2 -2ZM260 40l1 1 -1 1 -1 -1Z" />
    </svg>
  );
}
