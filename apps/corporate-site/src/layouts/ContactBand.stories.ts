import ContactBand from "./ContactBand.astro";
import { contactPageContent } from "../features/contact-info/content.js";
import { productsContactBandContent } from "../features/product-list/content.js";

const meta = {
  title: "Common/ContactBand",
  component: ContactBand,
};

export default meta;

export const Home = {
  args: {
    title: contactPageContent.title,
    lead: contactPageContent.lead,
    "data-testid": "site-home-band",
  },
};

export const Products = {
  args: {
    title: productsContactBandContent.title,
    lead: productsContactBandContent.lead,
    "data-testid": "product-list-band",
  },
};
