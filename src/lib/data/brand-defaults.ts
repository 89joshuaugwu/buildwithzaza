// Original placeholder uploads still exist on older profiles. Both the live
// site and the profile editor should show the bundled art in their place.
export function customBrandImage(url?: string) {
  if (!url || /\/linkedin-logo-400-(?:1795694085230|1795694119460)\.png\.png(?:[?#].*)?$/.test(url))
    return undefined;
  return url;
}
