// The home story and the line-up have two layouts. "desk" is the wide one
// (laptops, desktops and tablets held sideways). Everything else (phones and
// tablets held upright) is "compact".
// This text must match @custom-variant desk in app/globals.css.
export const DESK_QUERY =
  "(min-width: 768px) and (min-height: 560px) and (orientation: landscape)";
