export function readCspDarkTheme(storage: Pick<Storage, 'getItem'> = localStorage): boolean {
  return storage.getItem('csp_dark_mode') !== 'false';
}
