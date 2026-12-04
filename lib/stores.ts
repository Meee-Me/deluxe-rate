// Stores we trust enough to send people to. We link to each store's own search; we never scrape or resell their prices.
export const STORES = [
  { name: "Amazon.in", about: "Wide range, easy returns", url: (q: string) => `https://www.amazon.in/s?k=${q}` },
  { name: "Flipkart", about: "Wide range, easy returns", url: (q: string) => `https://www.flipkart.com/search?q=${q}` },
  { name: "BigBasket", about: "Groceries and fresh produce", url: (q: string) => `https://www.bigbasket.com/ps/?q=${q}` },
  { name: "Blinkit", about: "Groceries in minutes", url: (q: string) => `https://blinkit.com/s/?q=${q}` },
  { name: "Zepto", about: "Groceries in minutes", url: (q: string) => `https://www.zeptonow.com/search?query=${q}` },
  { name: "JioMart", about: "Groceries and household", url: (q: string) => `https://www.jiomart.com/search/${q}` },
];
