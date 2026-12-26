/**
 * Settings for the whole site.
 *
 * launched: false  Gaps show with a dashed outline, unreleased works show with a note,
 *                  and search engines are told to stay away.
 * launched: true   Unreleased works disappear. If any gap is left, the build stops
 *                  and names it, so a placeholder can never reach visitors.
 */
export const site = {
  launched: false,

  // Mete's domain, needed at launch for shared links and search engines
  url: 'https://mete-akasha.example',

  // Full web addresses. Leave empty until they are known.
  links: {
    bandcamp: '',
    spotify: '',
    appleMusic: '',
    youtube: '',
    instagram: '',
  },

  // Turned on when the enquiry form and the email list are connected
  formsConnected: false,
};
