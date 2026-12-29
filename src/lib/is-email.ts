// The addresses an email provider accepts: plain letters, no doubled, leading or trailing dots. Used by
// the form and the server, so they never disagree.
export const isEmail = (v: string) =>
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]([a-z0-9-]*[a-z0-9])$/i.test(v) && v.split("@")[0].length <= 64;
