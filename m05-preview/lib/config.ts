const configuredAppUrl = (
  process.env.APP_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  ""
).trim();

export const APP_URL = (configuredAppUrl || "http://localhost:3000").replace(
  /\/+$/,
  "",
);

export const IS_APP_URL_CONFIGURED = configuredAppUrl.length > 0;

export const SESSION_COOKIE = "tr_demo_session";

export const DEMO_BUSINESS_ID = "biz-kopi-senja";

export const DEMO_ADMIN_ID = "user-super-admin";

export const MAX_LABEL_LENGTH = 40;

export const MAX_COMMENT_LENGTH = 1000;
