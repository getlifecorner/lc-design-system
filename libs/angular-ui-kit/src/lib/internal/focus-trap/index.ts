/**
 * Public API of the secondary entry `@lifecorner/angular-ui-kit/internal/focus-trap`.
 *
 * Internal: shared by other entries of the kit, not re-exported by the primary
 * entry and without a semver guarantee. An entry of its own, because it reads
 * `@angular/cdk/a11y`: in `internal/a11y` it brought the CDK to every entry that
 * reads a helper there, `lc-header` among them.
 */
export * from './late-focus-trap';
