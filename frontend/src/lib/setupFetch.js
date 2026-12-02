const API = "http://localhost:5000";

if (!window.__fetchDipasang) {
  window.__fetchDipasang = true;
  const fetchAsli = window.fetch.bind(window);

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    if (!url.startsWith(API)) return fetchAsli(input, init);

    const token = localStorage.getItem("token");
    const headers = new Headers(init.headers || {});
    if (token) headers.set("Authorization", `Bearer ${token}`);

    const res = await fetchAsli(input, { ...init, headers });

    if (res.status === 401 && !url.includes("/api/auth/")) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }

    return res;
  };
}
