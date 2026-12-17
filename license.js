/* MathFacile — Licence par élève (vérification hors-ligne)
   La clé est liée au NOM de l'élève : copier l'app ne sert à rien sans clé valide. */
const LICENSE = (() => {
  /* stockage sécurisé : si localStorage est bloqué (fichier local, navigation privée),
     on bascule sur une mémoire temporaire au lieu de planter */
  const store = (() => {
    try {
      const t = "__mf_test";
      window.localStorage.setItem(t, "1");
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) {
      const mem = {};
      return {
        getItem: (k) => (k in mem ? mem[k] : null),
        setItem: (k, v) => { mem[k] = String(v); },
        removeItem: (k) => { delete mem[k]; }
      };
    }
  })();

  // grain de sel obfusqué — modifie-le à TON installation (identique dans license-gen.html)
  const S = ["7f", "Ka", "2m", "Px", "9t", "Bz"].reverse().join("M4").split("").reverse().join("");

  function h(str) {
    let h1 = 0x9e3779b9, h2 = 0x85ebca6b;
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h1 = (h1 << 13) | (h1 >>> 19);
      h2 = Math.imul(h2 ^ c, 1597334677) ^ h1;
    }
    return (Math.abs(h1 ^ h2) >>> 0).toString(36).toUpperCase();
  }

  function keyFor(name) {
    const base = h(name.trim().toUpperCase() + S);
    const base2 = h(S + name.trim().toLowerCase() + "LP");
    const fmt = (s) => (s + "0000000").slice(0, 4).match(/.{1,2}/g).join("") ;
    return "MATH-" + fmt(base) + "-" + fmt(base2);
  }

  function verify(name, key) {
    if (!name || !name.trim()) return false;
    return key.replace(/\s/g, "").toUpperCase() === keyFor(name);
  }

  function activate(name, key) {
    if (!verify(name, key)) return false;
    store.setItem("mf_licence", JSON.stringify({ name: name.trim(), key, at: Date.now() }));
    return true;
  }

  function current() {
    try { return JSON.parse(store.getItem("mf_licence")); } catch (e) { return null; }
  }

  function deactivate() { store.removeItem("mf_licence"); }

  return { verify, keyFor, activate, current, deactivate };
})();
