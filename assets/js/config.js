/* The Nobody Club: the few settings the club changes by hand. Every page loads this before site.js.
   Leave a value empty and the site falls back to the safe, honest version described next to it. */
window.NC_CONFIG = {
  /* Where the site lives. Used for share links and the calendar file. Unconfirmed: the domain showed a parking page on 6 Dec 2026. */
  siteUrl: 'https://www.thenobodyclub.com',

  /* Contact. These two are confirmed (pack §2.1). */
  email: 'reachthenobodyclub@gmail.com',
  instagram: 'https://www.instagram.com/thenobodyclubhyd/',

  /* WhatsApp number in international form, digits only, for example 91XXXXXXXXXX.
     Empty: no WhatsApp link appears anywhere, and Wear says "Order on Instagram." */
  whatsapp: '',

  /* Where the forms send their answers (Formspree, Google Apps Script or similar; it must accept a JSON POST).
     Empty: each form opens an email to the address above with every answer filled in, and says so on the page. */
  formEndpoint: ''
};
