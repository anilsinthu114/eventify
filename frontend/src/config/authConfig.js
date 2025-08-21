export const authConfig = {
  google: {
    clientId: process.env.REACT_APP_GOOGLE_CLIENT_ID,
    scope: 'profile email',
  },
  facebook: {
    appId: process.env.REACT_APP_FACEBOOK_APP_ID,
    version: 'v18.0',
    cookie: true,
    xfbml: true,
    scope: 'public_profile,email',
  },
};