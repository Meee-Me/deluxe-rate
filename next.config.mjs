// Online-only for now: the home page is the shop. To bring the offline price board back, delete this redirect
// and restore the nav links in app/layout.tsx.
export default {
  async redirects() {
    return [{ source: "/", destination: "/shop", permanent: false }];
  },
};
