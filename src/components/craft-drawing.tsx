/** Dekorativní výkres spoje — lokální SVG bez externích obrázků a požadavků. */
export function CraftDrawing() {
  return (
    <div className="craft-drawing" aria-hidden="true">
      <svg viewBox="0 0 520 220" fill="none">
        <defs>
          <pattern id="draft-grid" width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M26 0H0V26" stroke="currentColor" strokeOpacity=".07" />
          </pattern>
        </defs>
        <rect width="520" height="220" fill="url(#draft-grid)" />
        <path
          d="M62 169L277 45M252 206L465 83"
          stroke="currentColor"
          strokeOpacity=".3"
          strokeDasharray="3 6"
        />
        <path d="M151 107L255 47L396 128L292 188Z" fill="#283640" stroke="#809096" />
        <path d="M151 107V129L292 210V188Z" fill="#192731" stroke="#809096" />
        <path d="M292 188L396 128V150L292 210Z" fill="#101b24" stroke="#809096" />
        <path d="M100 69L140 46L330 155L290 178Z" fill="#f2dfc1" stroke="#f2dfc1" />
        <path d="M100 69V91L290 200V178Z" fill="#c9aa84" stroke="#f2dfc1" strokeOpacity=".65" />
        <path
          d="M290 178L330 155V177L290 200Z"
          fill="#967257"
          stroke="#f2dfc1"
          strokeOpacity=".65"
        />
        <path d="M205 17L245 40L157 91L117 68Z" fill="#f09464" stroke="#ffb58d" />
        <path d="M117 68V90L157 113V91Z" fill="#a84d2b" stroke="#f09464" />
        <path d="M157 91L245 40V62L157 113Z" fill="#d36d3e" stroke="#ffb58d" />
        <path
          d="M105 51L194 0M98 42L112 50M187 0L201 8M352 169L427 126M348 164L355 176M423 121L430 133"
          stroke="#e58e61"
          strokeOpacity=".7"
        />
        <circle cx="397" cy="47" r="23" stroke="#e58e61" strokeOpacity=".4" />
        <path d="M387 47H407M397 37V57" stroke="#e58e61" />
        <path d="M28 193H60M44 177V209" stroke="#819098" strokeOpacity=".5" />
      </svg>
      <div className="drawing-caption">
        <span>01 — OD NÁPADU K REALIZACI</span>
        <span>DETAILY DĚLAJÍ CELEK ↗</span>
      </div>
    </div>
  );
}
