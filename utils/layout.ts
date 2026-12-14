// The home story has two layouts. "desk" is the wide one (laptops, desktops and
// tablets held sideways). Everything else (phones, tablets held upright) is "compact".
// This text must match @custom-variant desk in app/globals.css.
export const DESK_QUERY =
  "(min-width: 1024px) and (min-height: 560px), (min-width: 768px) and (min-height: 560px) and (orientation: landscape)";
