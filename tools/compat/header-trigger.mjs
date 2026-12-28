/**
 * The trigger of the user menu in the prerendered `lc-header` with an avatar: the look-alike
 * that stands there until the menu is loaded, named, with `aria-haspopup` and
 * `aria-expanded="false"`, and with the avatar as its first element.
 *
 * Between the parts only comments of Angular's server may stand. Each is matched up to its own
 * end (`<!--[^>]*-->`): with `<!--[^]*?-->` a match can run on over real content, and in a row
 * that broke it tries every way through the page before it gives up.
 */
export const avatarTrigger =
  /<div[^>]*\sclass="lc-header__user-menu"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-header__user-menu-box"[^>]*>(?:<!--[^>]*-->|\s)*<span[^>]*\sclass="lc-header__user-menu-trigger"[^>]*>(?:<!--[^>]*-->|\s)*<button(?=[^>]*\sclass="lc-header__profile-trigger lc-header__profile-trigger--avatar")(?=[^>]*\saria-haspopup="menu")(?=[^>]*\saria-expanded="false")(?=[^>]*\saria-label="Menü für Johanna Apfelbaum, JA")[^>]*>(?:<!--[^>]*-->|\s)*<lc-avatar/;
