/**
 * Exact backend permission names for the Templates context. These MUST match the C#
 * TemplatesPermissions values (DevTracker.Application.Contracts). The view permission is the
 * resource ROOT with no `.Default` suffix (ABP convention).
 */
export const TemplatesPermissions = {
  Default: 'DevTracker.Templates',
  Create: 'DevTracker.Templates.Create',
  Update: 'DevTracker.Templates.Update',
  Delete: 'DevTracker.Templates.Delete',
  Instantiate: 'DevTracker.Templates.Instantiate',
} as const;
