const BRAND_NAME = "DXHUB LLP"
const DEFAULT_DESCRIPTION =
  "DXHUB LLP — Technologies Make Easier. Custom Enterprise Software, Sentinel MDM, Smart Electronics & B2B Commerce from Delhi Head Office."

const getSiteUrl = () =>
  (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "")

export { BRAND_NAME, DEFAULT_DESCRIPTION, getSiteUrl }

